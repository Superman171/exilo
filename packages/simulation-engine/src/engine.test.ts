import { describe, expect, it } from "vitest";
import { LABS } from "@exilo/shared";
import {
  addNsgRule,
  associateNsgWithSubnet,
  buildPresetState,
  calculateVNetUtilization,
  cidrContainsCidr,
  cidrOverlapsCidr,
  createInitialState,
  createNsg,
  createResourceGroup,
  createSubnet,
  createVm,
  createVNet,
  deleteNsgRule,
  deleteResource,
  disassociateNsgFromSubnet,
  evaluateLab,
  evaluateNsgTraffic,
  executeCliCommand,
  getNsgs,
  getSubnets,
  getVNets,
  parseCidr
} from "./index.js";

describe("CIDR math & validation", () => {
  it("parses valid CIDR and calculates Azure usable IPs", () => {
    const res = parseCidr("10.0.1.0/24");
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.networkAddress).toBe("10.0.1.0");
    expect(res.value.broadcastAddress).toBe("10.0.1.255");
    expect(res.value.totalAddresses).toBe(256);
    expect(res.value.usableAzureAddresses).toBe(251);
  });

  it("canonicalizes host IP inputs to network address", () => {
    const res = parseCidr("10.0.1.42/24");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.canonical).toBe("10.0.1.0/24");
    }
  });

  it("rejects invalid octets, missing slash, and out-of-range prefixes", () => {
    expect(parseCidr("999.0.0.0/24").ok).toBe(false);
    expect(parseCidr("10.0.0.0").ok).toBe(false);
    expect(parseCidr("10.0.0.0/33").ok).toBe(false);
    expect(parseCidr("10.01.0.0/24").ok).toBe(false);
  });

  it("detects containment and overlap accurately", () => {
    const parent = parseCidr("10.0.0.0/16");
    const web = parseCidr("10.0.1.0/24");
    const overlapping = parseCidr("10.0.1.128/25");
    const db = parseCidr("10.0.2.0/24");
    const outside = parseCidr("192.168.1.0/24");
    if (!parent.ok || !web.ok || !overlapping.ok || !db.ok || !outside.ok) {
      throw new Error("Fixture parse failed");
    }

    expect(cidrContainsCidr(parent.value, web.value)).toBe(true);
    expect(cidrContainsCidr(parent.value, outside.value)).toBe(false);
    expect(cidrOverlapsCidr(web.value, overlapping.value)).toBe(true);
    expect(cidrOverlapsCidr(web.value, db.value)).toBe(false);
  });

  it("computes VNet utilization percentage", () => {
    const util = calculateVNetUtilization("10.0.0.0/16", ["10.0.1.0/24", "10.0.2.0/24"]);
    expect(util.totalAddresses).toBe(65536);
    expect(util.allocatedAddresses).toBe(512);
    expect(util.freeAddresses).toBe(65024);
    expect(util.utilizationPercent).toBe(0.78);
  });
});

describe("Networking resource lifecycle", () => {
  it("creates VNet, valid subnets, rejects overlapping & out-of-range subnets", () => {
    let state = createInitialState();
    const rg = createResourceGroup(state, { name: "prod-net-rg", location: "centralindia" });
    expect(rg.ok).toBe(true);
    state = rg.state;

    const vnet = createVNet(state, {
      name: "production-vnet",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.0.0.0/16"
    });
    expect(vnet.ok).toBe(true);
    state = vnet.state;

    const web = createSubnet(state, {
      vnetName: "production-vnet",
      name: "web-subnet",
      addressPrefix: "10.0.1.0/24"
    });
    expect(web.ok).toBe(true);
    state = web.state;

    const db = createSubnet(state, {
      vnetName: "production-vnet",
      name: "db-subnet",
      addressPrefix: "10.0.2.0/24"
    });
    expect(db.ok).toBe(true);
    state = db.state;

    const overlap = createSubnet(state, {
      vnetName: "production-vnet",
      name: "bad-overlap",
      addressPrefix: "10.0.1.128/25"
    });
    expect(overlap.ok).toBe(false);
    expect(overlap.error).toMatch(/overlaps/i);

    const outside = createSubnet(state, {
      vnetName: "production-vnet",
      name: "bad-outside",
      addressPrefix: "172.16.1.0/24"
    });
    expect(outside.ok).toBe(false);
    expect(outside.error).toMatch(/not contained/i);

    // Deleting VNet with subnets must fail
    const vnetId = getVNets(state)[0].id;
    const delVnet = deleteResource(state, vnetId);
    expect(delVnet.ok).toBe(false);
    expect(delVnet.error).toMatch(/contains 2 subnet/i);
  });

  it("allocates VM private IP skipping Azure reserved .0-.3", () => {
    let state = buildPresetState("production-vnet-start");
    const vnet = createVNet(state, {
      name: "vnet-a",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.1.0.0/16"
    });
    state = vnet.state;
    const sub = createSubnet(state, {
      vnetName: "vnet-a",
      name: "app-sub",
      addressPrefix: "10.1.1.0/24"
    });
    state = sub.state;
    const subnetId = getSubnets(state)[0].id;

    const vm = createVm(state, { name: "app-vm-1", subnetId });
    expect(vm.ok).toBe(true);
    expect(vm.state.events[0].message).toContain("10.1.1.4");
  });
});

describe("NSG rule precedence & traffic evaluation", () => {
  it("evaluates lower priority number first and applies default deny for internet inbound", () => {
    const rules = [
      {
        id: "r1",
        name: "deny-https",
        priority: 100,
        direction: "Inbound" as const,
        access: "Deny" as const,
        protocol: "TCP" as const,
        sourceAddressPrefix: "*",
        destinationAddressPrefix: "*",
        destinationPortRange: "443"
      },
      {
        id: "r2",
        name: "allow-https",
        priority: 200,
        direction: "Inbound" as const,
        access: "Allow" as const,
        protocol: "TCP" as const,
        sourceAddressPrefix: "*",
        destinationAddressPrefix: "*",
        destinationPortRange: "443"
      }
    ];

    const blocked = evaluateNsgTraffic(rules, {
      direction: "Inbound",
      protocol: "TCP",
      sourceIp: "203.0.113.5",
      destinationIp: "10.0.1.4",
      destinationPort: 443
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.matchedPriority).toBe(100);

    const defaultDenied = evaluateNsgTraffic(rules, {
      direction: "Inbound",
      protocol: "TCP",
      sourceIp: "203.0.113.5",
      destinationIp: "10.0.1.4",
      destinationPort: 22
    });
    expect(defaultDenied.allowed).toBe(false);
    expect(defaultDenied.matchedRule).toContain("DenyAllInBound");
  });

  it("rejects duplicate priority in the same direction", () => {
    let state = buildPresetState("production-vnet-start");
    const nsg = createNsg(state, { name: "web-nsg", resourceGroup: "prod-net-rg" });
    state = nsg.state;
    const r1 = addNsgRule(state, {
      nsgName: "web-nsg",
      name: "rule-a",
      priority: 100,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      destinationPortRange: "443"
    });
    expect(r1.ok).toBe(true);
    const r2 = addNsgRule(r1.state, {
      nsgName: "web-nsg",
      name: "rule-b",
      priority: 100,
      direction: "Inbound",
      access: "Deny",
      protocol: "TCP",
      destinationPortRange: "22"
    });
    expect(r2.ok).toBe(false);
    expect(r2.error).toMatch(/already used/i);
  });
});

describe("Simulated Azure CLI", () => {
  it("shares state with simulation engine and rejects unsafe/unsupported commands", () => {
    let state = buildPresetState("production-vnet-start");

    const bad = executeCliCommand(state, "rm -rf /");
    expect(bad.entry.isError).toBe(true);
    expect(bad.entry.output).toMatch(/Unsupported command/i);

    const vnetCmd = executeCliCommand(
      state,
      "az network vnet create --resource-group prod-net-rg --name cli-vnet --address-prefix 10.2.0.0/16"
    );
    expect(vnetCmd.entry.isError).toBe(false);
    state = vnetCmd.state;
    expect(getVNets(state).map((v) => v.name)).toContain("cli-vnet");

    const subCmd = executeCliCommand(
      state,
      "az network vnet subnet create --resource-group prod-net-rg --vnet-name cli-vnet --name s1 --address-prefix 10.2.1.0/24"
    );
    expect(subCmd.entry.isError).toBe(false);
    state = subCmd.state;
    expect(getSubnets(state).length).toBe(1);
  });
});

describe("Deterministic Lab Evaluator", () => {
  it("scores production-vnet lab accurately and verifies Break & Fix repair", () => {
    const prodLab = LABS.find((l) => l.id === "production-vnet")!;
    let state = buildPresetState("production-vnet-start");

    // Initially failing
    const initialEval = evaluateLab(state, prodLab);
    expect(initialEval.passed).toBe(false);
    expect(initialEval.score).toBe(0);

    // Build correct environment
    state = createVNet(state, {
      name: "production-vnet",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.0.0.0/16"
    }).state;
    state = createSubnet(state, {
      vnetName: "production-vnet",
      name: "web-subnet",
      addressPrefix: "10.0.1.0/24"
    }).state;
    state = createSubnet(state, {
      vnetName: "production-vnet",
      name: "db-subnet",
      addressPrefix: "10.0.2.0/24"
    }).state;
    state = createNsg(state, {
      name: "web-nsg",
      resourceGroup: "prod-net-rg"
    }).state;
    state = addNsgRule(state, {
      nsgName: "web-nsg",
      name: "allow-https",
      priority: 100,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      destinationPortRange: "443"
    }).state;

    const finalEval = evaluateLab(state, prodLab);
    expect(finalEval.passed).toBe(true);
    expect(finalEval.percentage).toBe(100);

    // Break & Fix starts broken and passes after removing conflicting rules
    const bfLab = LABS.find((l) => l.id === "fix-broken-network")!;
    let bfState = buildPresetState("broken-web-db");
    const bfBefore = evaluateLab(bfState, bfLab);
    expect(bfBefore.passed).toBe(false);

    const nsg = Object.values(bfState.resources).find(
      (r) => r.type === "Microsoft.Network/networkSecurityGroups"
    )!;
    if (nsg.type === "Microsoft.Network/networkSecurityGroups") {
      const deny443 = nsg.properties.rules.find((r) => r.name === "emergency-block-443")!;
      const allow22 = nsg.properties.rules.find((r) => r.name === "temp-allow-ssh")!;
      bfState = deleteNsgRule(bfState, { nsgId: nsg.id, ruleId: deny443.id }).state;
      bfState = deleteNsgRule(bfState, { nsgId: nsg.id, ruleId: allow22.id }).state;
    }

    const bfAfter = evaluateLab(bfState, bfLab);
    expect(bfAfter.passed).toBe(true);
    expect(bfAfter.percentage).toBe(100);
  });
});

describe("Regression tests for review findings", () => {
  it("matches bare IPv4 address prefixes and ignores empty port ranges", () => {
    const bareMatch = evaluateNsgTraffic(
      [
        {
          id: "r1",
          name: "allow-single-host",
          priority: 100,
          direction: "Inbound",
          access: "Allow",
          protocol: "TCP",
          sourceAddressPrefix: "203.0.113.10",
          destinationAddressPrefix: "*",
          destinationPortRange: "443"
        }
      ],
      {
        direction: "Inbound",
        protocol: "TCP",
        sourceIp: "203.0.113.10",
        destinationIp: "10.0.1.4",
        destinationPort: 443
      }
    );
    expect(bareMatch.allowed).toBe(true);
    expect(bareMatch.matchedRule).toBe("allow-single-host");

    const emptyPort = evaluateNsgTraffic(
      [
        {
          id: "r2",
          name: "empty-port",
          priority: 100,
          direction: "Inbound",
          access: "Allow",
          protocol: "TCP",
          sourceAddressPrefix: "*",
          destinationAddressPrefix: "*",
          destinationPortRange: ""
        }
      ],
      {
        direction: "Inbound",
        protocol: "TCP",
        sourceIp: "203.0.113.10",
        destinationIp: "10.0.1.4",
        destinationPort: 0
      }
    );
    expect(emptyPort.allowed).toBe(false);
  });

  it("rejects invalid NSG rule enums via CLI and normalizes valid casing", () => {
    let state = buildPresetState("production-vnet-start");
    state = executeCliCommand(state, "az network nsg create -g prod-net-rg -n web-nsg").state;

    const badDir = executeCliCommand(
      state,
      "az network nsg rule create --nsg-name web-nsg --name r1 --priority 100 --direction BOGUS --access Allow --protocol TCP --destination-port-ranges 443"
    );
    expect(badDir.entry.isError).toBe(true);

    const badAccess = executeCliCommand(
      state,
      "az network nsg rule create --nsg-name web-nsg --name r2 --priority 110 --direction Inbound --access MAYBE --protocol TCP --destination-port-ranges 443"
    );
    expect(badAccess.entry.isError).toBe(true);

    const badProto = executeCliCommand(
      state,
      "az network nsg rule create --nsg-name web-nsg --name r3 --priority 120 --direction Inbound --access Allow --protocol SCTP --destination-port-ranges 443"
    );
    expect(badProto.entry.isError).toBe(true);

    const validLower = executeCliCommand(
      state,
      "az network nsg rule create --nsg-name web-nsg --name r4 --priority 130 --direction inbound --access allow --protocol tcp --destination-port-ranges 443"
    );
    expect(validLower.entry.isError).toBe(false);
  });

  it("rejects nonexistent nsgId on subnet create and guards attached NIC deletion", () => {
    let state = buildPresetState("production-vnet-start");
    state = createVNet(state, {
      name: "v1",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.0.0.0/16"
    }).state;

    const badSub = createSubnet(state, {
      vnetName: "v1",
      name: "s-bad",
      addressPrefix: "10.0.1.0/24",
      nsgId: "nsg-does-not-exist"
    });
    expect(badSub.ok).toBe(false);

    const goodSub = createSubnet(state, {
      vnetName: "v1",
      name: "s1",
      addressPrefix: "10.0.1.0/24"
    });
    expect(goodSub.ok).toBe(true);
    state = goodSub.state;

    const vmRes = createVm(state, { name: "vm1", subnetId: goodSub.resource!.id });
    expect(vmRes.ok).toBe(true);
    state = vmRes.state;
    const nicId = vmRes.resource!.type === "Microsoft.Compute/virtualMachines" ? vmRes.resource!.properties.nicId : "";

    // Deleting NIC while VM is attached must fail
    const delAttachedNic = deleteResource(state, nicId);
    expect(delAttachedNic.ok).toBe(false);
    expect(delAttachedNic.error).toMatch(/attached to VM/i);

    // Deleting VM cleans up both VM and NIC
    const delVm = deleteResource(state, vmRes.resource!.id);
    expect(delVm.ok).toBe(true);
    expect(delVm.state.resources[nicId]).toBeUndefined();
    const updatedSub = delVm.state.resources[goodSub.resource!.id];
    expect(
      updatedSub?.type === "Microsoft.Network/virtualNetworks/subnets" &&
        updatedSub.properties.nicIds.length
    ).toBe(0);
  });

  it("associates and disassociates an NSG cleanly from a subnet", () => {
    let state = buildPresetState("production-vnet-start");
    const vnet = createVNet(state, {
      name: "v1",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.0.0.0/16"
    });
    state = vnet.state;
    const sub = createSubnet(state, {
      vnetName: "v1",
      name: "web-subnet",
      addressPrefix: "10.0.1.0/24"
    });
    state = sub.state;
    const nsg = createNsg(state, { name: "web-nsg", resourceGroup: "prod-net-rg" });
    state = nsg.state;

    const attached = associateNsgWithSubnet(state, {
      subnetId: sub.resource!.id,
      nsgId: nsg.resource!.id
    });
    expect(attached.ok).toBe(true);
    expect(getSubnets(attached.state)[0]?.properties.nsgId).toBe(nsg.resource!.id);
    expect(getNsgs(attached.state)[0]?.properties.associatedSubnetIds).toContain(sub.resource!.id);

    const detached = disassociateNsgFromSubnet(attached.state, {
      subnetId: sub.resource!.id
    });
    expect(detached.ok).toBe(true);
    expect(getSubnets(detached.state)[0]?.properties.nsgId).toBeUndefined();
    expect(getNsgs(detached.state)[0]?.properties.associatedSubnetIds).not.toContain(sub.resource!.id);
  });
});
