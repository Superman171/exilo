import {
  addNsgRule,
  associateNsgWithSubnet,
  createInitialState,
  createNsg,
  createResourceGroup,
  createSubnet,
  createVm,
  createVNet
} from "./networking.js";
import type { SimulationState } from "./types.js";

export type PresetId =
  | "empty"
  | "production-vnet-start"
  | "broken-web-db"
  | "broken-shadowed-rdp"
  | "broken-exposed-db";

export function buildPresetState(presetId: PresetId): SimulationState {
  let state = createInitialState();

  const rg = createResourceGroup(state, { name: "prod-net-rg", location: "centralindia" });
  if (rg.ok) state = rg.state;

  if (presetId === "empty") {
    return state;
  }

  if (presetId === "production-vnet-start") {
    return state;
  }

  if (presetId === "broken-web-db") {
    const vnet = createVNet(state, {
      name: "production-vnet",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.0.0.0/16",
      location: "centralindia"
    });
    if (!vnet.ok || !vnet.resource) return state;
    state = vnet.state;

    const webSub = createSubnet(state, {
      vnetId: vnet.resource.id,
      name: "web-subnet",
      addressPrefix: "10.0.1.0/24"
    });
    if (!webSub.ok || !webSub.resource) return state;
    state = webSub.state;

    const dbSub = createSubnet(state, {
      vnetId: vnet.resource.id,
      name: "db-subnet",
      addressPrefix: "10.0.2.0/24"
    });
    if (dbSub.ok) state = dbSub.state;

    const nsg = createNsg(state, {
      name: "web-nsg",
      resourceGroup: "prod-net-rg",
      location: "centralindia"
    });
    if (!nsg.ok || !nsg.resource) return state;
    state = nsg.state;

    const assoc = associateNsgWithSubnet(state, {
      subnetId: webSub.resource.id,
      nsgId: nsg.resource.id
    });
    if (assoc.ok) state = assoc.state;

    // Intentionally broken precedence: P100 blocks HTTPS ahead of P250 Allow, and P110 exposes SSH
    let r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "emergency-block-443",
      priority: 100,
      direction: "Inbound",
      access: "Deny",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "443"
    });
    if (r.ok) state = r.state;

    r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "temp-allow-ssh",
      priority: 110,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "22"
    });
    if (r.ok) state = r.state;

    r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "allow-https",
      priority: 250,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "443"
    });
    if (r.ok) state = r.state;

    const webVm = createVm(state, {
      name: "web-vm-01",
      subnetId: webSub.resource.id,
      vmSize: "Standard_B2s",
      osType: "Linux"
    });
    if (webVm.ok) state = webVm.state;

    return state;
  }

  if (presetId === "broken-shadowed-rdp") {
    const vnet = createVNet(state, {
      name: "corp-app-vnet",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.30.0.0/16",
      location: "centralindia"
    });
    if (!vnet.ok || !vnet.resource) return state;
    state = vnet.state;

    const appSub = createSubnet(state, {
      vnetId: vnet.resource.id,
      name: "app-subnet",
      addressPrefix: "10.30.1.0/24"
    });
    if (!appSub.ok || !appSub.resource) return state;
    state = appSub.state;

    const nsg = createNsg(state, {
      name: "app-nsg",
      resourceGroup: "prod-net-rg",
      location: "centralindia"
    });
    if (!nsg.ok || !nsg.resource) return state;
    state = nsg.state;

    const assoc = associateNsgWithSubnet(state, {
      subnetId: appSub.resource.id,
      nsgId: nsg.resource.id
    });
    if (assoc.ok) state = assoc.state;

    let r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "temp-rdp-any",
      priority: 100,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "3389"
    });
    if (r.ok) state = r.state;

    r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "legacy-deny-https",
      priority: 120,
      direction: "Inbound",
      access: "Deny",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "443"
    });
    if (r.ok) state = r.state;

    r = addNsgRule(state, {
      nsgId: nsg.resource.id,
      name: "allow-https",
      priority: 300,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "443"
    });
    if (r.ok) state = r.state;

    const vm = createVm(state, {
      name: "payroll-app-01",
      subnetId: appSub.resource.id,
      vmSize: "Standard_D2s_v5",
      osType: "Windows"
    });
    if (vm.ok) state = vm.state;

    return state;
  }

  if (presetId === "broken-exposed-db") {
    const vnet = createVNet(state, {
      name: "data-vnet",
      resourceGroup: "prod-net-rg",
      addressPrefix: "10.40.0.0/16",
      location: "centralindia"
    });
    if (!vnet.ok || !vnet.resource) return state;
    state = vnet.state;

    const webSub = createSubnet(state, {
      vnetId: vnet.resource.id,
      name: "web-subnet",
      addressPrefix: "10.40.1.0/24"
    });
    if (!webSub.ok || !webSub.resource) return state;
    state = webSub.state;

    const dbSub = createSubnet(state, {
      vnetId: vnet.resource.id,
      name: "db-subnet",
      addressPrefix: "10.40.2.0/24"
    });
    if (!dbSub.ok || !dbSub.resource) return state;
    state = dbSub.state;

    const dbNsg = createNsg(state, {
      name: "db-nsg",
      resourceGroup: "prod-net-rg",
      location: "centralindia"
    });
    if (!dbNsg.ok || !dbNsg.resource) return state;
    state = dbNsg.state;

    const assoc = associateNsgWithSubnet(state, {
      subnetId: dbSub.resource.id,
      nsgId: dbNsg.resource.id
    });
    if (assoc.ok) state = assoc.state;

    let r = addNsgRule(state, {
      nsgId: dbNsg.resource.id,
      name: "exposed-sql-1433",
      priority: 100,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "1433"
    });
    if (r.ok) state = r.state;

    r = addNsgRule(state, {
      nsgId: dbNsg.resource.id,
      name: "exposed-ssh-22",
      priority: 110,
      direction: "Inbound",
      access: "Allow",
      protocol: "TCP",
      sourceAddressPrefix: "*",
      destinationAddressPrefix: "*",
      destinationPortRange: "22"
    });
    if (r.ok) state = r.state;

    const dbVm = createVm(state, {
      name: "sql-vm-01",
      subnetId: dbSub.resource.id,
      vmSize: "Standard_E4s_v5",
      osType: "Linux"
    });
    if (dbVm.ok) state = dbVm.state;

    return state;
  }

  return state;
}
