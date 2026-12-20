# SkillForge — Simulation Engine Specification

## 1. Core Design

The simulation engine (`@skillforge/simulation-engine`) is a pure, deterministic state machine representing cloud infrastructure.

```text
SimulationEngine
  ├── cidr.ts          # IPv4 parsing, CIDR validation, containment, overlap, utilization
  ├── types.ts         # Resource lifecycle, VNet, Subnet, NSG, NIC, VM, Event, Result types
  ├── networking.ts    # Pure state transitions (create/update/delete + validation)
  ├── nsg.ts           # Deterministic NSG rule precedence & traffic evaluation
  ├── cli.ts           # Safe simulated Azure CLI parser & executor
  ├── evaluator.ts     # Deterministic lab & challenge scoring engine
  └── presets.ts       # Initial environments (empty, guided lab, break & fix)
```

## 2. Resource Lifecycle

Every simulated resource contains:
- `id`: unique deterministic or prefixed identifier
- `type`: `Microsoft.Network/virtualNetworks` | `subnets` | `networkSecurityGroups` | `networkInterfaces` | `Microsoft.Compute/virtualMachines` | `routeTables` | `virtualNetworkPeerings`
- `name`: user-defined resource name
- `resourceGroup`: parent resource group name
- `location`: Azure region slug (e.g. `centralindia`, `eastus`)
- `state`: `Creating` | `Succeeded` | `Updating` | `Deleting` | `Failed`
- `properties`: strongly typed configuration object
- `dependsOn`: array of resource IDs
- `createdAt`, `updatedAt`: ISO timestamps

## 3. CIDR & Subnet Rules

1. Valid IPv4 CIDR strictly checks octets (`0–255`), prefix length (`0–32`), and canonical format.
2. Parent VNet address spaces cannot overlap other VNets within the same simulation (warning/error enforced by rule).
3. Subnets must:
   - Have a valid CIDR prefix (typically `/8` to `/29` for Azure VNets; engine enforces `/8`–`/29`).
   - Be strictly contained within the parent VNet address space.
   - Not overlap any existing sibling subnet in the same VNet.
4. Usable IP calculation accounts for Azure's 5 reserved addresses per subnet (`totalAddresses - 5` for prefixes `<= 29`).

## 4. NSG Rule Precedence Evaluation

1. Rules are filtered by `direction` (`Inbound` | `Outbound`).
2. Rules are sorted ascending by `priority` (lower number = higher precedence, `100–4096`).
3. Matching evaluates: protocol (`TCP` | `UDP` | `ICMP` | `*`), source CIDR/tag, destination CIDR/tag, destination port or range.
4. First matching rule wins (`Allow` or `Deny`).
5. If no custom rule matches, default baseline applies: `AllowVNetInBound` / `AllowVNetOutBound` for same-VNet traffic, otherwise `DenyAllInBound`.

## 5. Simulated Azure CLI

Safe token-based command parser sharing the exact same state mutations as the GUI:
- `az group list`
- `az group create --name <n> --location <loc>`
- `az network vnet list [--resource-group <rg>]`
- `az network vnet create --resource-group <rg> --name <n> --address-prefix <cidr> [--location <loc>]`
- `az network vnet delete --resource-group <rg> --name <n>`
- `az network vnet subnet list --resource-group <rg> --vnet-name <vnet>`
- `az network vnet subnet create --resource-group <rg> --vnet-name <vnet> --name <n> --address-prefix <cidr>`
- `az network vnet subnet delete --resource-group <rg> --vnet-name <vnet> --name <n>`
- `az network nsg list [--resource-group <rg>]`
- `az network nsg create --resource-group <rg> --name <n> [--location <loc>]`
- `az network nsg rule create --resource-group <rg> --nsg-name <nsg> --name <n> --priority <p> --direction <Inbound|Outbound> --access <Allow|Deny> --protocol <TCP|UDP|ICMP|*> --destination-port-ranges <port> [--source-address-prefixes <cidr>] [--destination-address-prefixes <cidr>]`
- `help` / `clear`

Unsupported commands return clear guidance explaining they are not simulated yet.
