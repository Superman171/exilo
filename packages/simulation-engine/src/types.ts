export type ResourceState = "Creating" | "Succeeded" | "Updating" | "Deleting" | "Failed";

export type ResourceType =
  | "Microsoft.Network/virtualNetworks"
  | "Microsoft.Network/virtualNetworks/subnets"
  | "Microsoft.Network/networkSecurityGroups"
  | "Microsoft.Network/networkInterfaces"
  | "Microsoft.Compute/virtualMachines";

export type NsgDirection = "Inbound" | "Outbound";
export type NsgAccess = "Allow" | "Deny";
export type NsgProtocol = "TCP" | "UDP" | "ICMP" | "*";

export interface NsgRule {
  id: string;
  name: string;
  priority: number; // 100 - 4096
  direction: NsgDirection;
  access: NsgAccess;
  protocol: NsgProtocol;
  sourceAddressPrefix: string; // "*" | "Internet" | "VirtualNetwork" | CIDR
  destinationAddressPrefix: string;
  destinationPortRange: string; // "*" | "443" | "80-90"
}

export interface VNetProperties {
  addressPrefix: string;
  subnetIds: string[];
  dnsServers?: string[];
}

export interface SubnetProperties {
  vnetId: string;
  vnetName: string;
  addressPrefix: string;
  nsgId?: string;
  nicIds: string[];
}

export interface NsgProperties {
  rules: NsgRule[];
  associatedSubnetIds: string[];
  associatedNicIds: string[];
}

export interface NicProperties {
  subnetId: string;
  vnetId: string;
  privateIpAddress: string;
  nsgId?: string;
  vmId?: string;
}

export interface VmProperties {
  vmSize: string;
  osType: "Linux" | "Windows";
  nicId: string;
  powerState: "Running" | "Stopped";
}

export interface BaseResource<TType extends ResourceType, TProps> {
  id: string;
  type: TType;
  name: string;
  resourceGroup: string;
  location: string;
  state: ResourceState;
  properties: TProps;
  dependsOn: string[];
  createdAt: string;
  updatedAt: string;
}

export type VNetResource = BaseResource<"Microsoft.Network/virtualNetworks", VNetProperties>;
export type SubnetResource = BaseResource<"Microsoft.Network/virtualNetworks/subnets", SubnetProperties>;
export type NsgResource = BaseResource<"Microsoft.Network/networkSecurityGroups", NsgProperties>;
export type NicResource = BaseResource<"Microsoft.Network/networkInterfaces", NicProperties>;
export type VmResource = BaseResource<"Microsoft.Compute/virtualMachines", VmProperties>;

export type SimulatedResource =
  | VNetResource
  | SubnetResource
  | NsgResource
  | NicResource
  | VmResource;

export interface ResourceGroup {
  id: string;
  name: string;
  location: string;
  createdAt: string;
}

export type EventLevel = "info" | "success" | "warning" | "error";

export interface ActivityEvent {
  id: string;
  timestamp: string;
  level: EventLevel;
  operation: string;
  message: string;
  resourceId?: string;
}

export interface CliHistoryEntry {
  id: string;
  timestamp: string;
  command: string;
  output: string;
  isError: boolean;
}

export interface SimulationState {
  schemaVersion: number;
  subscriptionId: string;
  resourceGroups: Record<string, ResourceGroup>;
  resources: Record<string, SimulatedResource>;
  events: ActivityEvent[];
  cliHistory: CliHistoryEntry[];
  sequence: number;
}

export interface MutationResult {
  ok: boolean;
  state: SimulationState;
  resource?: SimulatedResource;
  error?: string;
}

export interface TrafficEvaluationInput {
  direction: NsgDirection;
  protocol: Exclude<NsgProtocol, "*">;
  sourceIp: string;
  destinationIp: string;
  destinationPort: number;
}

export interface TrafficEvaluationResult {
  allowed: boolean;
  matchedRule: string;
  matchedPriority: number | null;
  reason: string;
}

export interface TaskValidationResult {
  taskId: string;
  title: string;
  passed: boolean;
  points: number;
  earnedPoints: number;
  explanation: string;
}

export interface LabEvaluationResult {
  labId: string;
  passed: boolean;
  score: number;
  maxScore: number;
  percentage: number;
  tasks: TaskValidationResult[];
  evaluatedAt: string;
}
