import {
  cidrContainsCidr,
  cidrOverlapsCidr,
  intToIpv4,
  ipInCidr,
  isValidAzureSubnetPrefix,
  parseCidr
} from "./cidr.js";
import type {
  ActivityEvent,
  EventLevel,
  MutationResult,
  NicResource,
  NsgAccess,
  NsgDirection,
  NsgProtocol,
  NsgResource,
  NsgRule,
  SimulatedResource,
  SimulationState,
  SubnetResource,
  VmResource,
  VNetResource
} from "./types.js";

const DEFAULT_SUBSCRIPTION_ID = "00000000-sf01-4000-8000-000000az1040";

function nowIso(): string {
  return new Date().toISOString();
}

function nextId(state: SimulationState, prefix: string): { id: string; sequence: number } {
  const sequence = state.sequence + 1;
  return { id: `${prefix}-${sequence}`, sequence };
}

function pushEvent(
  events: ActivityEvent[],
  sequence: number,
  level: EventLevel,
  operation: string,
  message: string,
  resourceId?: string
): ActivityEvent[] {
  const evt: ActivityEvent = {
    id: `evt-${sequence}`,
    timestamp: nowIso(),
    level,
    operation,
    message,
    resourceId
  };
  return [evt, ...events].slice(0, 100);
}

export function createInitialState(): SimulationState {
  return {
    schemaVersion: 1,
    subscriptionId: DEFAULT_SUBSCRIPTION_ID,
    resourceGroups: {},
    resources: {},
    events: [],
    cliHistory: [],
    sequence: 0
  };
}

export function isValidResourceName(name: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,62}$/.test(name.trim());
}

export function createResourceGroup(
  state: SimulationState,
  input: { name: string; location?: string }
): MutationResult {
  const name = input.name.trim();
  const location = (input.location ?? "centralindia").trim().toLowerCase();
  if (!isValidResourceName(name)) {
    return {
      ok: false,
      state,
      error: `Invalid resource group name "${name}". Use alphanumeric characters, dashes, or underscores.`
    };
  }
  const existingKey = Object.keys(state.resourceGroups).find(
    (k) => k.toLowerCase() === name.toLowerCase()
  );
  if (existingKey) {
    return { ok: false, state, error: `Resource group "${name}" already exists.` };
  }

  const { id, sequence } = nextId(state, "rg");
  const nextState: SimulationState = {
    ...state,
    sequence,
    resourceGroups: {
      ...state.resourceGroups,
      [name]: {
        id,
        name,
        location,
        createdAt: nowIso()
      }
    },
    events: pushEvent(
      state.events,
      sequence,
      "success",
      "CreateResourceGroup",
      `Created resource group "${name}" in ${location}.`,
      id
    )
  };
  return { ok: true, state: nextState };
}

export function getVNets(state: SimulationState): VNetResource[] {
  return Object.values(state.resources).filter(
    (r): r is VNetResource => r.type === "Microsoft.Network/virtualNetworks"
  );
}

export function getSubnets(state: SimulationState, vnetId?: string): SubnetResource[] {
  return Object.values(state.resources).filter(
    (r): r is SubnetResource =>
      r.type === "Microsoft.Network/virtualNetworks/subnets" &&
      (vnetId ? r.properties.vnetId === vnetId : true)
  );
}

export function getNsgs(state: SimulationState): NsgResource[] {
  return Object.values(state.resources).filter(
    (r): r is NsgResource => r.type === "Microsoft.Network/networkSecurityGroups"
  );
}

export function getNics(state: SimulationState): NicResource[] {
  return Object.values(state.resources).filter(
    (r): r is NicResource => r.type === "Microsoft.Network/networkInterfaces"
  );
}

export function getVms(state: SimulationState): VmResource[] {
  return Object.values(state.resources).filter(
    (r): r is VmResource => r.type === "Microsoft.Compute/virtualMachines"
  );
}

export function createVNet(
  state: SimulationState,
  input: {
    name: string;
    resourceGroup: string;
    addressPrefix: string;
    location?: string;
    dnsServers?: string[];
  }
): MutationResult {
  const name = input.name.trim();
  const rgName = input.resourceGroup.trim();
  if (!isValidResourceName(name)) {
    return { ok: false, state, error: `Invalid VNet name "${name}".` };
  }
  const rg = state.resourceGroups[rgName];
  if (!rg) {
    return {
      ok: false,
      state,
      error: `Resource group "${rgName}" does not exist. Create it first.`
    };
  }
  const parsed = parseCidr(input.addressPrefix);
  if (!parsed.ok) {
    return { ok: false, state, error: parsed.error };
  }
  if (parsed.value.prefix < 8 || parsed.value.prefix > 29) {
    return {
      ok: false,
      state,
      error: `VNet address prefix /${parsed.value.prefix} must be between /8 and /29.`
    };
  }

  const existingVNets = getVNets(state);
  if (existingVNets.some((v) => v.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, state, error: `Virtual network "${name}" already exists.` };
  }

  for (const existing of existingVNets) {
    const existingCidr = parseCidr(existing.properties.addressPrefix);
    if (existingCidr.ok && cidrOverlapsCidr(existingCidr.value, parsed.value)) {
      return {
        ok: false,
        state,
        error: `Address space ${parsed.value.canonical} overlaps existing VNet "${existing.name}" (${existing.properties.addressPrefix}).`
      };
    }
  }

  const { id, sequence } = nextId(state, "vnet");
  const timestamp = nowIso();
  const vnet: VNetResource = {
    id,
    type: "Microsoft.Network/virtualNetworks",
    name,
    resourceGroup: rgName,
    location: (input.location ?? rg.location).toLowerCase(),
    state: "Succeeded",
    properties: {
      addressPrefix: parsed.value.canonical,
      subnetIds: [],
      dnsServers: input.dnsServers
    },
    dependsOn: [rg.id],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  return {
    ok: true,
    resource: vnet,
    state: {
      ...state,
      sequence,
      resources: {
        ...state.resources,
        [id]: vnet
      },
      events: pushEvent(
        state.events,
        sequence,
        "success",
        "CreateVNet",
        `Created virtual network "${name}" (${parsed.value.canonical}) in ${rgName}.`,
        id
      )
    }
  };
}

export function createSubnet(
  state: SimulationState,
  input: {
    vnetId?: string;
    vnetName?: string;
    name: string;
    addressPrefix: string;
    nsgId?: string;
  }
): MutationResult {
  const name = input.name.trim();
  if (!isValidResourceName(name)) {
    return { ok: false, state, error: `Invalid subnet name "${name}".` };
  }

  const vnet = getVNets(state).find((v) =>
    input.vnetId ? v.id === input.vnetId : v.name.toLowerCase() === (input.vnetName ?? "").toLowerCase()
  );
  if (!vnet) {
    return {
      ok: false,
      state,
      error: `Parent virtual network "${input.vnetName ?? input.vnetId ?? ""}" was not found.`
    };
  }

  const parentParsed = parseCidr(vnet.properties.addressPrefix);
  if (!parentParsed.ok) {
    return { ok: false, state, error: parentParsed.error };
  }

  const subnetParsed = parseCidr(input.addressPrefix);
  if (!subnetParsed.ok) {
    return { ok: false, state, error: subnetParsed.error };
  }

  const prefixCheck = isValidAzureSubnetPrefix(subnetParsed.value);
  if (!prefixCheck.ok) {
    return { ok: false, state, error: prefixCheck.error };
  }

  if (!cidrContainsCidr(parentParsed.value, subnetParsed.value)) {
    return {
      ok: false,
      state,
      error: `Subnet ${subnetParsed.value.canonical} is not contained within parent VNet "${vnet.name}" (${vnet.properties.addressPrefix}).`
    };
  }

  const siblings = getSubnets(state, vnet.id);
  if (siblings.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    return {
      ok: false,
      state,
      error: `Subnet "${name}" already exists in VNet "${vnet.name}".`
    };
  }

  for (const sib of siblings) {
    const sibParsed = parseCidr(sib.properties.addressPrefix);
    if (sibParsed.ok && cidrOverlapsCidr(sibParsed.value, subnetParsed.value)) {
      return {
        ok: false,
        state,
        error: `Subnet range ${subnetParsed.value.canonical} overlaps existing subnet "${sib.name}" (${sib.properties.addressPrefix}).`
      };
    }
  }

  if (input.nsgId) {
    const nsg = state.resources[input.nsgId];
    if (!nsg || nsg.type !== "Microsoft.Network/networkSecurityGroups") {
      return {
        ok: false,
        state,
        error: `NSG "${input.nsgId}" was not found.`
      };
    }
  }

  const { id, sequence } = nextId(state, "subnet");
  const timestamp = nowIso();
  const subnet: SubnetResource = {
    id,
    type: "Microsoft.Network/virtualNetworks/subnets",
    name,
    resourceGroup: vnet.resourceGroup,
    location: vnet.location,
    state: "Succeeded",
    properties: {
      vnetId: vnet.id,
      vnetName: vnet.name,
      addressPrefix: subnetParsed.value.canonical,
      nsgId: input.nsgId,
      nicIds: []
    },
    dependsOn: [vnet.id],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  const updatedVNet: VNetResource = {
    ...vnet,
    updatedAt: timestamp,
    properties: {
      ...vnet.properties,
      subnetIds: [...vnet.properties.subnetIds, id]
    }
  };

  const resources: Record<string, SimulatedResource> = {
    ...state.resources,
    [id]: subnet,
    [vnet.id]: updatedVNet
  };

  if (input.nsgId && resources[input.nsgId]?.type === "Microsoft.Network/networkSecurityGroups") {
    const nsg = resources[input.nsgId] as NsgResource;
    resources[nsg.id] = {
      ...nsg,
      updatedAt: timestamp,
      properties: {
        ...nsg.properties,
        associatedSubnetIds: Array.from(new Set([...nsg.properties.associatedSubnetIds, id]))
      }
    };
  }

  return {
    ok: true,
    resource: subnet,
    state: {
      ...state,
      sequence,
      resources,
      events: pushEvent(
        state.events,
        sequence,
        "success",
        "CreateSubnet",
        `Created subnet "${name}" (${subnetParsed.value.canonical}, ${subnetParsed.value.usableAzureAddresses} usable IPs) in "${vnet.name}".`,
        id
      )
    }
  };
}

export function createNsg(
  state: SimulationState,
  input: { name: string; resourceGroup: string; location?: string }
): MutationResult {
  const name = input.name.trim();
  const rgName = input.resourceGroup.trim();
  if (!isValidResourceName(name)) {
    return { ok: false, state, error: `Invalid NSG name "${name}".` };
  }
  const rg = state.resourceGroups[rgName];
  if (!rg) {
    return { ok: false, state, error: `Resource group "${rgName}" does not exist.` };
  }
  if (getNsgs(state).some((n) => n.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, state, error: `NSG "${name}" already exists.` };
  }

  const { id, sequence } = nextId(state, "nsg");
  const timestamp = nowIso();
  const nsg: NsgResource = {
    id,
    type: "Microsoft.Network/networkSecurityGroups",
    name,
    resourceGroup: rgName,
    location: (input.location ?? rg.location).toLowerCase(),
    state: "Succeeded",
    properties: {
      rules: [],
      associatedSubnetIds: [],
      associatedNicIds: []
    },
    dependsOn: [rg.id],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  return {
    ok: true,
    resource: nsg,
    state: {
      ...state,
      sequence,
      resources: {
        ...state.resources,
        [id]: nsg
      },
      events: pushEvent(
        state.events,
        sequence,
        "success",
        "CreateNSG",
        `Created Network Security Group "${name}" in ${rgName}.`,
        id
      )
    }
  };
}

export function addNsgRule(
  state: SimulationState,
  input: {
    nsgId?: string;
    nsgName?: string;
    name: string;
    priority: number;
    direction: NsgDirection;
    access: NsgAccess;
    protocol: NsgProtocol;
    sourceAddressPrefix?: string;
    destinationAddressPrefix?: string;
    destinationPortRange: string;
  }
): MutationResult {
  const nsg = getNsgs(state).find((n) =>
    input.nsgId ? n.id === input.nsgId : n.name.toLowerCase() === (input.nsgName ?? "").toLowerCase()
  );
  if (!nsg) {
    return { ok: false, state, error: `NSG "${input.nsgName ?? input.nsgId ?? ""}" not found.` };
  }
  const ruleName = input.name.trim();
  if (!isValidResourceName(ruleName)) {
    return { ok: false, state, error: `Invalid rule name "${ruleName}".` };
  }
  if (input.direction !== "Inbound" && input.direction !== "Outbound") {
    return {
      ok: false,
      state,
      error: `Invalid rule direction "${String(input.direction)}". Must be Inbound or Outbound.`
    };
  }
  if (input.access !== "Allow" && input.access !== "Deny") {
    return {
      ok: false,
      state,
      error: `Invalid rule access "${String(input.access)}". Must be Allow or Deny.`
    };
  }
  if (!["TCP", "UDP", "ICMP", "*"].includes(input.protocol)) {
    return {
      ok: false,
      state,
      error: `Invalid rule protocol "${String(input.protocol)}". Must be TCP, UDP, ICMP, or *.`
    };
  }
  if (!Number.isInteger(input.priority) || input.priority < 100 || input.priority > 4096) {
    return {
      ok: false,
      state,
      error: `Rule priority must be an integer between 100 and 4096.`
    };
  }
  if (
    nsg.properties.rules.some(
      (r) => r.direction === input.direction && r.priority === input.priority
    )
  ) {
    return {
      ok: false,
      state,
      error: `Priority ${input.priority} is already used by another ${input.direction} rule in "${nsg.name}".`
    };
  }
  if (nsg.properties.rules.some((r) => r.name.toLowerCase() === ruleName.toLowerCase())) {
    return {
      ok: false,
      state,
      error: `A rule named "${ruleName}" already exists in "${nsg.name}".`
    };
  }

  const { id, sequence } = nextId(state, "rule");
  const rule: NsgRule = {
    id,
    name: ruleName,
    priority: input.priority,
    direction: input.direction,
    access: input.access,
    protocol: input.protocol,
    sourceAddressPrefix: (input.sourceAddressPrefix ?? "*").trim() || "*",
    destinationAddressPrefix: (input.destinationAddressPrefix ?? "*").trim() || "*",
    destinationPortRange: input.destinationPortRange.trim() || "*"
  };

  const updatedNsg: NsgResource = {
    ...nsg,
    updatedAt: nowIso(),
    properties: {
      ...nsg.properties,
      rules: [...nsg.properties.rules, rule].sort((a, b) => a.priority - b.priority)
    }
  };

  return {
    ok: true,
    resource: updatedNsg,
    state: {
      ...state,
      sequence,
      resources: {
        ...state.resources,
        [nsg.id]: updatedNsg
      },
      events: pushEvent(
        state.events,
        sequence,
        "info",
        "AddNSGRule",
        `Added ${rule.direction} ${rule.access} rule "${rule.name}" (P${rule.priority}, ${rule.protocol}/${rule.destinationPortRange}) to "${nsg.name}".`,
        nsg.id
      )
    }
  };
}

export function updateNsgRule(
  state: SimulationState,
  input: {
    nsgId?: string;
    nsgName?: string;
    ruleId: string;
    name?: string;
    priority?: number;
    direction?: NsgDirection;
    access?: NsgAccess;
    protocol?: NsgProtocol;
    sourceAddressPrefix?: string;
    destinationAddressPrefix?: string;
    destinationPortRange?: string;
  }
): MutationResult {
  const nsg = getNsgs(state).find((n) =>
    input.nsgId ? n.id === input.nsgId : n.name.toLowerCase() === (input.nsgName ?? "").toLowerCase()
  );
  if (!nsg) {
    return { ok: false, state, error: `NSG "${input.nsgName ?? input.nsgId ?? ""}" not found.` };
  }
  const existing = nsg.properties.rules.find((r) => r.id === input.ruleId);
  if (!existing) {
    return { ok: false, state, error: "NSG rule not found." };
  }

  const ruleName = (input.name ?? existing.name).trim();
  const priority = input.priority ?? existing.priority;
  const direction = input.direction ?? existing.direction;
  const access = input.access ?? existing.access;
  const protocol = input.protocol ?? existing.protocol;
  const sourceAddressPrefix =
    (input.sourceAddressPrefix ?? existing.sourceAddressPrefix).trim() || "*";
  const destinationAddressPrefix =
    (input.destinationAddressPrefix ?? existing.destinationAddressPrefix).trim() || "*";
  const destinationPortRange =
    (input.destinationPortRange ?? existing.destinationPortRange).trim() || "*";

  if (!isValidResourceName(ruleName)) {
    return { ok: false, state, error: `Invalid rule name "${ruleName}".` };
  }
  if (direction !== "Inbound" && direction !== "Outbound") {
    return { ok: false, state, error: `Invalid rule direction "${String(direction)}".` };
  }
  if (access !== "Allow" && access !== "Deny") {
    return { ok: false, state, error: `Invalid rule access "${String(access)}".` };
  }
  if (!["TCP", "UDP", "ICMP", "*"].includes(protocol)) {
    return { ok: false, state, error: `Invalid rule protocol "${String(protocol)}".` };
  }
  if (!Number.isInteger(priority) || priority < 100 || priority > 4096) {
    return { ok: false, state, error: "Rule priority must be an integer between 100 and 4096." };
  }
  if (
    nsg.properties.rules.some(
      (r) => r.id !== existing.id && r.direction === direction && r.priority === priority
    )
  ) {
    return {
      ok: false,
      state,
      error: `Priority ${priority} is already used by another ${direction} rule in "${nsg.name}".`
    };
  }
  if (
    nsg.properties.rules.some(
      (r) => r.id !== existing.id && r.name.toLowerCase() === ruleName.toLowerCase()
    )
  ) {
    return {
      ok: false,
      state,
      error: `A rule named "${ruleName}" already exists in "${nsg.name}".`
    };
  }

  const updatedRule: NsgRule = {
    ...existing,
    name: ruleName,
    priority,
    direction,
    access,
    protocol,
    sourceAddressPrefix,
    destinationAddressPrefix,
    destinationPortRange
  };

  const sequence = state.sequence + 1;
  const updatedNsg: NsgResource = {
    ...nsg,
    updatedAt: nowIso(),
    properties: {
      ...nsg.properties,
      rules: nsg.properties.rules
        .map((r) => (r.id === existing.id ? updatedRule : r))
        .sort((a, b) => a.priority - b.priority)
    }
  };

  return {
    ok: true,
    resource: updatedNsg,
    state: {
      ...state,
      sequence,
      resources: {
        ...state.resources,
        [nsg.id]: updatedNsg
      },
      events: pushEvent(
        state.events,
        sequence,
        "info",
        "UpdateNSGRule",
        `Updated ${updatedRule.direction} ${updatedRule.access} rule "${updatedRule.name}" (P${updatedRule.priority}, ${updatedRule.protocol}/${updatedRule.destinationPortRange}) on "${nsg.name}".`,
        nsg.id
      )
    }
  };
}

export function deleteNsgRule(
  state: SimulationState,
  input: { nsgId: string; ruleId: string }
): MutationResult {
  const res = state.resources[input.nsgId];
  if (!res || res.type !== "Microsoft.Network/networkSecurityGroups") {
    return { ok: false, state, error: "NSG not found." };
  }
  const rule = res.properties.rules.find((r) => r.id === input.ruleId);
  if (!rule) {
    return { ok: false, state, error: "NSG rule not found." };
  }
  const sequence = state.sequence + 1;
  const updated: NsgResource = {
    ...res,
    updatedAt: nowIso(),
    properties: {
      ...res.properties,
      rules: res.properties.rules.filter((r) => r.id !== input.ruleId)
    }
  };
  return {
    ok: true,
    resource: updated,
    state: {
      ...state,
      sequence,
      resources: { ...state.resources, [res.id]: updated },
      events: pushEvent(
        state.events,
        sequence,
        "warning",
        "DeleteNSGRule",
        `Removed rule "${rule.name}" (P${rule.priority}) from "${res.name}".`,
        res.id
      )
    }
  };
}

export function associateNsgWithSubnet(
  state: SimulationState,
  input: { subnetId: string; nsgId: string }
): MutationResult {
  const subnet = state.resources[input.subnetId];
  const nsg = state.resources[input.nsgId];
  if (!subnet || subnet.type !== "Microsoft.Network/virtualNetworks/subnets") {
    return { ok: false, state, error: "Subnet not found." };
  }
  if (!nsg || nsg.type !== "Microsoft.Network/networkSecurityGroups") {
    return { ok: false, state, error: "NSG not found." };
  }
  const sequence = state.sequence + 1;
  const timestamp = nowIso();
  const updatedResources: Record<string, SimulatedResource> = { ...state.resources };

  // Detach from previous NSG if any
  if (subnet.properties.nsgId && updatedResources[subnet.properties.nsgId]?.type === "Microsoft.Network/networkSecurityGroups") {
    const prev = updatedResources[subnet.properties.nsgId] as NsgResource;
    updatedResources[prev.id] = {
      ...prev,
      updatedAt: timestamp,
      properties: {
        ...prev.properties,
        associatedSubnetIds: prev.properties.associatedSubnetIds.filter((s) => s !== subnet.id)
      }
    };
  }

  updatedResources[subnet.id] = {
    ...subnet,
    updatedAt: timestamp,
    properties: { ...subnet.properties, nsgId: nsg.id }
  };

  updatedResources[nsg.id] = {
    ...nsg,
    updatedAt: timestamp,
    properties: {
      ...nsg.properties,
      associatedSubnetIds: Array.from(new Set([...nsg.properties.associatedSubnetIds, subnet.id]))
    }
  };

  return {
    ok: true,
    resource: updatedResources[subnet.id],
    state: {
      ...state,
      sequence,
      resources: updatedResources,
      events: pushEvent(
        state.events,
        sequence,
        "info",
        "AssociateNSG",
        `Associated NSG "${nsg.name}" with subnet "${subnet.name}".`,
        subnet.id
      )
    }
  };
}

export function disassociateNsgFromSubnet(
  state: SimulationState,
  input: { subnetId: string }
): MutationResult {
  const subnet = state.resources[input.subnetId];
  if (!subnet || subnet.type !== "Microsoft.Network/virtualNetworks/subnets") {
    return { ok: false, state, error: "Subnet not found." };
  }
  const currentNsgId = subnet.properties.nsgId;
  if (!currentNsgId) {
    return { ok: true, resource: subnet, state };
  }

  const sequence = state.sequence + 1;
  const timestamp = nowIso();
  const updatedResources: Record<string, SimulatedResource> = { ...state.resources };

  const currentNsg = updatedResources[currentNsgId];
  let nsgName = currentNsgId;
  if (currentNsg && currentNsg.type === "Microsoft.Network/networkSecurityGroups") {
    nsgName = currentNsg.name;
    updatedResources[currentNsg.id] = {
      ...currentNsg,
      updatedAt: timestamp,
      properties: {
        ...currentNsg.properties,
        associatedSubnetIds: currentNsg.properties.associatedSubnetIds.filter((s) => s !== subnet.id)
      }
    };
  }

  updatedResources[subnet.id] = {
    ...subnet,
    updatedAt: timestamp,
    properties: { ...subnet.properties, nsgId: undefined }
  };

  return {
    ok: true,
    resource: updatedResources[subnet.id],
    state: {
      ...state,
      sequence,
      resources: updatedResources,
      events: pushEvent(
        state.events,
        sequence,
        "info",
        "DisassociateNSG",
        `Detached NSG "${nsgName}" from subnet "${subnet.name}".`,
        subnet.id
      )
    }
  };
}

function allocateNextPrivateIp(state: SimulationState, subnet: SubnetResource): string | null {
  const parsed = parseCidr(subnet.properties.addressPrefix);
  if (!parsed.ok) return null;
  const used = new Set(
    getNics(state)
      .filter((n) => n.properties.subnetId === subnet.id)
      .map((n) => n.properties.privateIpAddress)
  );
  // Azure reserves .0, .1, .2, .3 and broadcast
  for (let ip = parsed.value.networkInt + 4; ip < parsed.value.broadcastInt; ip++) {
    const candidate = intToIpv4(ip);
    if (!used.has(candidate)) return candidate;
  }
  return null;
}

export function createNic(
  state: SimulationState,
  input: { name: string; subnetId: string; privateIpAddress?: string; nsgId?: string }
): MutationResult {
  const name = input.name.trim();
  if (!isValidResourceName(name)) {
    return { ok: false, state, error: `Invalid NIC name "${name}".` };
  }
  const subnet = state.resources[input.subnetId];
  if (!subnet || subnet.type !== "Microsoft.Network/virtualNetworks/subnets") {
    return { ok: false, state, error: "Target subnet not found." };
  }
  if (getNics(state).some((n) => n.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, state, error: `NIC "${name}" already exists.` };
  }

  let privateIp = input.privateIpAddress?.trim();
  if (privateIp) {
    if (!ipInCidr(privateIp, subnet.properties.addressPrefix)) {
      return {
        ok: false,
        state,
        error: `Private IP ${privateIp} is outside subnet "${subnet.name}" (${subnet.properties.addressPrefix}).`
      };
    }
    const taken = getNics(state).some(
      (n) => n.properties.subnetId === subnet.id && n.properties.privateIpAddress === privateIp
    );
    if (taken) {
      return { ok: false, state, error: `Private IP ${privateIp} is already assigned.` };
    }
  } else {
    privateIp = allocateNextPrivateIp(state, subnet) ?? undefined;
    if (!privateIp) {
      return { ok: false, state, error: `No free IP addresses remain in subnet "${subnet.name}".` };
    }
  }

  const { id, sequence } = nextId(state, "nic");
  const timestamp = nowIso();
  const nic: NicResource = {
    id,
    type: "Microsoft.Network/networkInterfaces",
    name,
    resourceGroup: subnet.resourceGroup,
    location: subnet.location,
    state: "Succeeded",
    properties: {
      subnetId: subnet.id,
      vnetId: subnet.properties.vnetId,
      privateIpAddress: privateIp,
      nsgId: input.nsgId
    },
    dependsOn: [subnet.id],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  const resources: Record<string, SimulatedResource> = {
    ...state.resources,
    [id]: nic,
    [subnet.id]: {
      ...subnet,
      updatedAt: timestamp,
      properties: { ...subnet.properties, nicIds: [...subnet.properties.nicIds, id] }
    }
  };

  return {
    ok: true,
    resource: nic,
    state: {
      ...state,
      sequence,
      resources,
      events: pushEvent(
        state.events,
        sequence,
        "success",
        "CreateNIC",
        `Created NIC "${name}" (${privateIp}) attached to subnet "${subnet.name}".`,
        id
      )
    }
  };
}

export function createVm(
  state: SimulationState,
  input: {
    name: string;
    subnetId: string;
    vmSize?: string;
    osType?: "Linux" | "Windows";
  }
): MutationResult {
  const name = input.name.trim();
  if (!isValidResourceName(name)) {
    return { ok: false, state, error: `Invalid VM name "${name}".` };
  }
  if (getVms(state).some((v) => v.name.toLowerCase() === name.toLowerCase())) {
    return { ok: false, state, error: `Virtual machine "${name}" already exists.` };
  }

  const nicRes = createNic(state, {
    name: `${name}-nic`,
    subnetId: input.subnetId
  });
  if (!nicRes.ok || !nicRes.resource) {
    return nicRes;
  }

  const midState = nicRes.state;
  const nic = nicRes.resource as NicResource;
  const { id, sequence } = nextId(midState, "vm");
  const timestamp = nowIso();
  const vm: VmResource = {
    id,
    type: "Microsoft.Compute/virtualMachines",
    name,
    resourceGroup: nic.resourceGroup,
    location: nic.location,
    state: "Succeeded",
    properties: {
      vmSize: input.vmSize ?? "Standard_B2s",
      osType: input.osType ?? "Linux",
      nicId: nic.id,
      powerState: "Running"
    },
    dependsOn: [nic.id],
    createdAt: timestamp,
    updatedAt: timestamp
  };

  return {
    ok: true,
    resource: vm,
    state: {
      ...midState,
      sequence,
      resources: {
        ...midState.resources,
        [id]: vm,
        [nic.id]: {
          ...nic,
          updatedAt: timestamp,
          properties: { ...nic.properties, vmId: id }
        }
      },
      events: pushEvent(
        midState.events,
        sequence,
        "success",
        "CreateVM",
        `Provisioned VM "${name}" (${vm.properties.vmSize}, ${nic.properties.privateIpAddress}).`,
        id
      )
    }
  };
}

export function deleteResource(state: SimulationState, resourceId: string): MutationResult {
  const target = state.resources[resourceId];
  if (!target) {
    return { ok: false, state, error: `Resource "${resourceId}" not found.` };
  }

  const resources: Record<string, SimulatedResource> = { ...state.resources };
  const removedNames: string[] = [target.name];

  if (target.type === "Microsoft.Network/virtualNetworks") {
    const subnets = getSubnets(state, target.id);
    if (subnets.length > 0) {
      return {
        ok: false,
        state,
        error: `Cannot delete VNet "${target.name}" while it contains ${subnets.length} subnet(s). Delete subnets first.`
      };
    }
  }

  if (target.type === "Microsoft.Network/virtualNetworks/subnets") {
    const vnet = resources[target.properties.vnetId] as VNetResource | undefined;
    if (vnet) {
      resources[vnet.id] = {
        ...vnet,
        updatedAt: nowIso(),
        properties: {
          ...vnet.properties,
          subnetIds: vnet.properties.subnetIds.filter((s) => s !== target.id)
        }
      };
    }
    if (target.properties.nsgId && resources[target.properties.nsgId]?.type === "Microsoft.Network/networkSecurityGroups") {
      const nsg = resources[target.properties.nsgId] as NsgResource;
      resources[nsg.id] = {
        ...nsg,
        properties: {
          ...nsg.properties,
          associatedSubnetIds: nsg.properties.associatedSubnetIds.filter((s) => s !== target.id)
        }
      };
    }
    // Clean up attached NICs & VMs
    for (const nicId of target.properties.nicIds) {
      const nic = resources[nicId] as NicResource | undefined;
      if (nic?.properties.vmId) {
        delete resources[nic.properties.vmId];
      }
      delete resources[nicId];
    }
  }

  if (target.type === "Microsoft.Network/networkSecurityGroups") {
    for (const subId of target.properties.associatedSubnetIds) {
      const sub = resources[subId] as SubnetResource | undefined;
      if (sub) {
        resources[sub.id] = {
          ...sub,
          properties: { ...sub.properties, nsgId: undefined }
        };
      }
    }
    for (const nicId of target.properties.associatedNicIds) {
      const nic = resources[nicId] as NicResource | undefined;
      if (nic) {
        resources[nic.id] = {
          ...nic,
          properties: { ...nic.properties, nsgId: undefined }
        };
      }
    }
  }

  if (target.type === "Microsoft.Network/networkInterfaces") {
    if (target.properties.vmId && resources[target.properties.vmId]) {
      const vm = resources[target.properties.vmId] as VmResource;
      return {
        ok: false,
        state,
        error: `Cannot delete NIC "${target.name}" while it is attached to VM "${vm.name}". Delete the VM first.`
      };
    }
    const sub = resources[target.properties.subnetId] as SubnetResource | undefined;
    if (sub) {
      resources[sub.id] = {
        ...sub,
        properties: {
          ...sub.properties,
          nicIds: sub.properties.nicIds.filter((n) => n !== target.id)
        }
      };
    }
    if (target.properties.nsgId && resources[target.properties.nsgId]?.type === "Microsoft.Network/networkSecurityGroups") {
      const nsg = resources[target.properties.nsgId] as NsgResource;
      resources[nsg.id] = {
        ...nsg,
        properties: {
          ...nsg.properties,
          associatedNicIds: nsg.properties.associatedNicIds.filter((n) => n !== target.id)
        }
      };
    }
  }

  if (target.type === "Microsoft.Compute/virtualMachines") {
    const nic = resources[target.properties.nicId] as NicResource | undefined;
    if (nic) {
      const sub = resources[nic.properties.subnetId] as SubnetResource | undefined;
      if (sub) {
        resources[sub.id] = {
          ...sub,
          properties: {
            ...sub.properties,
            nicIds: sub.properties.nicIds.filter((n) => n !== nic.id)
          }
        };
      }
      delete resources[nic.id];
    }
  }

  delete resources[resourceId];
  const sequence = state.sequence + 1;
  return {
    ok: true,
    state: {
      ...state,
      sequence,
      resources,
      events: pushEvent(
        state.events,
        sequence,
        "warning",
        "DeleteResource",
        `Deleted resource "${removedNames.join(", ")}".`,
        resourceId
      )
    }
  };
}
