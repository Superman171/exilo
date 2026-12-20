import {
  addNsgRule,
  createNsg,
  createResourceGroup,
  createSubnet,
  createVNet,
  deleteResource,
  getNsgs,
  getSubnets,
  getVNets
} from "./networking.js";
import type { CliHistoryEntry, NsgAccess, NsgDirection, NsgProtocol, SimulationState } from "./types.js";

function tokenize(command: string): string[] {
  const tokens: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(command)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
  }
  return tokens;
}

function parseFlags(tokens: string[]): Record<string, string> {
  const flags: Record<string, string> = {};
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = tokens[i + 1];
      if (val !== undefined && !val.startsWith("--")) {
        flags[key] = val;
        i++;
      } else {
        flags[key] = "true";
      }
    } else if (token === "-g" && tokens[i + 1]) {
      flags["resource-group"] = tokens[++i];
    } else if (token === "-n" && tokens[i + 1]) {
      flags["name"] = tokens[++i];
    } else if (token === "-l" && tokens[i + 1]) {
      flags["location"] = tokens[++i];
    }
  }
  return flags;
}

const HELP_TEXT = `SkillForge Simulated Azure CLI (supported commands):
  az group list
  az group create --name <rg> --location <loc>
  az network vnet list [--resource-group <rg>]
  az network vnet create --resource-group <rg> --name <vnet> --address-prefix <cidr>
  az network vnet delete --resource-group <rg> --name <vnet>
  az network vnet subnet list --resource-group <rg> --vnet-name <vnet>
  az network vnet subnet create --resource-group <rg> --vnet-name <vnet> --name <subname> --address-prefix <cidr>
  az network vnet subnet delete --resource-group <rg> --vnet-name <vnet> --name <subname>
  az network nsg list
  az network nsg create --resource-group <rg> --name <nsg>
  az network nsg rule create --resource-group <rg> --nsg-name <nsg> --name <rule> --priority <100-4096> --direction <Inbound|Outbound> --access <Allow|Deny> --protocol <TCP|UDP|ICMP|*> --destination-port-ranges <port>
  help | clear`;

export function executeCliCommand(
  state: SimulationState,
  rawCommand: string
): { state: SimulationState; entry: CliHistoryEntry } {
  const command = rawCommand.trim();
  const timestamp = new Date().toISOString();

  const record = (nextState: SimulationState, output: string, isError: boolean) => {
    const entry: CliHistoryEntry = {
      id: `cli-${nextState.sequence + 1}`,
      timestamp,
      command,
      output,
      isError
    };
    return {
      entry,
      state: {
        ...nextState,
        sequence: nextState.sequence + 1,
        cliHistory: [...nextState.cliHistory, entry].slice(-50)
      }
    };
  };

  if (!command) {
    return record(state, "", false);
  }

  if (command.toLowerCase() === "clear") {
    const cleared: SimulationState = { ...state, cliHistory: [] };
    return {
      state: cleared,
      entry: { id: `cli-${state.sequence}`, timestamp, command, output: "", isError: false }
    };
  }

  if (command.toLowerCase() === "help" || command === "az --help") {
    return record(state, HELP_TEXT, false);
  }

  const tokens = tokenize(command);
  if (tokens[0] !== "az") {
    return record(
      state,
      `Unsupported command "${tokens[0]}". SkillForge only simulates safe "az" networking commands. Type "help" for supported commands.`,
      true
    );
  }

  const flags = parseFlags(tokens);

  // az group list / create
  if (tokens[1] === "group" && tokens[2] === "list") {
    const list = Object.values(state.resourceGroups).map((rg) => ({
      name: rg.name,
      location: rg.location
    }));
    return record(state, JSON.stringify(list, null, 2), false);
  }

  if (tokens[1] === "group" && tokens[2] === "create") {
    if (!flags.name) {
      return record(state, "Missing required argument: --name", true);
    }
    const res = createResourceGroup(state, { name: flags.name, location: flags.location });
    return res.ok
      ? record(res.state, JSON.stringify({ name: flags.name, location: flags.location ?? "centralindia", provisioningState: "Succeeded" }, null, 2), false)
      : record(state, `Error: ${res.error}`, true);
  }

  // az network vnet ...
  if (tokens[1] === "network" && tokens[2] === "vnet") {
    if (tokens[3] === "list") {
      const rgFilter = flags["resource-group"]?.toLowerCase();
      const vnets = getVNets(state)
        .filter((v) => !rgFilter || v.resourceGroup.toLowerCase() === rgFilter)
        .map((v) => ({
          name: v.name,
          resourceGroup: v.resourceGroup,
          location: v.location,
          addressPrefixes: [v.properties.addressPrefix],
          subnets: v.properties.subnetIds.length
        }));
      return record(state, JSON.stringify(vnets, null, 2), false);
    }

    if (tokens[3] === "create") {
      const rg = flags["resource-group"];
      const name = flags["name"];
      const prefix = flags["address-prefix"] ?? flags["address-prefixes"];
      if (!rg || !name || !prefix) {
        return record(
          state,
          "Missing required arguments. Usage: az network vnet create --resource-group <rg> --name <vnet> --address-prefix <cidr>",
          true
        );
      }
      const res = createVNet(state, { resourceGroup: rg, name, addressPrefix: prefix, location: flags.location });
      return res.ok
        ? record(res.state, JSON.stringify(res.resource, null, 2), false)
        : record(state, `Error: ${res.error}`, true);
    }

    if (tokens[3] === "delete") {
      const name = flags["name"];
      const target = getVNets(state).find((v) => v.name.toLowerCase() === (name ?? "").toLowerCase());
      if (!target) return record(state, `Error: VNet "${name ?? ""}" not found.`, true);
      const res = deleteResource(state, target.id);
      return res.ok
        ? record(res.state, `Deleted virtual network "${target.name}".`, false)
        : record(state, `Error: ${res.error}`, true);
    }

    // az network vnet subnet ...
    if (tokens[3] === "subnet") {
      if (tokens[4] === "list") {
        const vnetName = flags["vnet-name"];
        const vnet = getVNets(state).find((v) => v.name.toLowerCase() === (vnetName ?? "").toLowerCase());
        if (!vnet) {
          return record(state, `Error: VNet "${vnetName ?? ""}" not found.`, true);
        }
        const subs = getSubnets(state, vnet.id).map((s) => ({
          name: s.name,
          addressPrefix: s.properties.addressPrefix,
          nsgId: s.properties.nsgId ?? null
        }));
        return record(state, JSON.stringify(subs, null, 2), false);
      }

      if (tokens[4] === "create") {
        const vnetName = flags["vnet-name"];
        const name = flags["name"];
        const prefix = flags["address-prefix"] ?? flags["address-prefixes"];
        if (!vnetName || !name || !prefix) {
          return record(
            state,
            "Missing required arguments. Usage: az network vnet subnet create --resource-group <rg> --vnet-name <vnet> --name <subnet> --address-prefix <cidr>",
            true
          );
        }
        const res = createSubnet(state, { vnetName, name, addressPrefix: prefix });
        return res.ok
          ? record(res.state, JSON.stringify(res.resource, null, 2), false)
          : record(state, `Error: ${res.error}`, true);
      }

      if (tokens[4] === "delete") {
        const vnetName = flags["vnet-name"];
        const name = flags["name"];
        const target = getSubnets(state).find(
          (s) =>
            s.name.toLowerCase() === (name ?? "").toLowerCase() &&
            (!vnetName || s.properties.vnetName.toLowerCase() === vnetName.toLowerCase())
        );
        if (!target) return record(state, `Error: Subnet "${name ?? ""}" not found.`, true);
        const res = deleteResource(state, target.id);
        return res.ok
          ? record(res.state, `Deleted subnet "${target.name}".`, false)
          : record(state, `Error: ${res.error}`, true);
      }
    }
  }

  // az network nsg ...
  if (tokens[1] === "network" && tokens[2] === "nsg") {
    if (tokens[3] === "list") {
      const list = getNsgs(state).map((n) => ({
        name: n.name,
        resourceGroup: n.resourceGroup,
        rules: n.properties.rules.length
      }));
      return record(state, JSON.stringify(list, null, 2), false);
    }

    if (tokens[3] === "create") {
      const rg = flags["resource-group"];
      const name = flags["name"];
      if (!rg || !name) {
        return record(
          state,
          "Missing required arguments. Usage: az network nsg create --resource-group <rg> --name <nsg>",
          true
        );
      }
      const res = createNsg(state, { resourceGroup: rg, name, location: flags.location });
      return res.ok
        ? record(res.state, JSON.stringify(res.resource, null, 2), false)
        : record(state, `Error: ${res.error}`, true);
    }

    if (tokens[3] === "rule" && tokens[4] === "create") {
      const nsgName = flags["nsg-name"];
      const name = flags["name"];
      const priority = Number(flags["priority"]);
      const rawDirection = (flags["direction"] ?? "Inbound").toLowerCase();
      const rawAccess = (flags["access"] ?? "Allow").toLowerCase();
      const direction =
        rawDirection === "inbound" ? "Inbound" : rawDirection === "outbound" ? "Outbound" : null;
      const access = rawAccess === "allow" ? "Allow" : rawAccess === "deny" ? "Deny" : null;
      const protocol = (flags["protocol"] ?? "TCP").toUpperCase() as NsgProtocol;
      const port = flags["destination-port-ranges"] ?? flags["destination-port-range"] ?? "*";
      if (!nsgName || !name || !Number.isInteger(priority)) {
        return record(
          state,
          "Missing required arguments: --nsg-name, --name, --priority.",
          true
        );
      }
      if (!direction) {
        return record(
          state,
          `Error: Invalid --direction "${flags["direction"]}". Must be Inbound or Outbound.`,
          true
        );
      }
      if (!access) {
        return record(
          state,
          `Error: Invalid --access "${flags["access"]}". Must be Allow or Deny.`,
          true
        );
      }
      const res = addNsgRule(state, {
        nsgName,
        name,
        priority,
        direction: direction as NsgDirection,
        access: access as NsgAccess,
        protocol,
        sourceAddressPrefix: flags["source-address-prefixes"] ?? flags["source-address-prefix"] ?? "*",
        destinationAddressPrefix: flags["destination-address-prefixes"] ?? flags["destination-address-prefix"] ?? "*",
        destinationPortRange: port
      });
      return res.ok
        ? record(res.state, `Added rule "${name}" (priority ${priority}) to "${nsgName}".`, false)
        : record(state, `Error: ${res.error}`, true);
    }
  }

  return record(
    state,
    `Command not yet simulated: "${command}". Type "help" to view supported Azure CLI commands.`,
    true
  );
}
