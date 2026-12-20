import type { LabDefinition, LabTaskSpec } from "@skillforge/shared";
import { cidrOverlapsCidr, parseCidr } from "./cidr.js";
import { getNsgs, getSubnets, getVNets, getVms } from "./networking.js";
import { evaluateNsgTraffic } from "./nsg.js";
import type { LabEvaluationResult, NsgDirection, NsgProtocol, SimulationState, TaskValidationResult } from "./types.js";

function checkTask(state: SimulationState, task: LabTaskSpec): TaskValidationResult {
  const vnets = getVNets(state);
  const subnets = getSubnets(state);
  const nsgs = getNsgs(state);
  const vms = getVms(state);

  let passed = false;
  let explanation = "";

  switch (task.ruleType) {
    case "vnet-exists": {
      const targetName = String(task.params.name ?? "").toLowerCase();
      const targetPrefix = String(task.params.addressPrefix ?? "");
      const vnet = vnets.find((v) => v.name.toLowerCase() === targetName);
      if (!vnet) {
        explanation = `Virtual network "${task.params.name}" was not found.`;
      } else if (targetPrefix && vnet.properties.addressPrefix !== targetPrefix) {
        explanation = `Found VNet "${vnet.name}", but its address space is ${vnet.properties.addressPrefix} instead of ${targetPrefix}.`;
      } else {
        passed = true;
        explanation = `Verified VNet "${vnet.name}" with address space ${vnet.properties.addressPrefix}.`;
      }
      break;
    }

    case "subnet-exists": {
      const vnetName = String(task.params.vnetName ?? "").toLowerCase();
      const subnetName = String(task.params.name ?? "").toLowerCase();
      const targetPrefix = String(task.params.addressPrefix ?? "");
      const subnet = subnets.find(
        (s) =>
          s.name.toLowerCase() === subnetName &&
          (!vnetName || s.properties.vnetName.toLowerCase() === vnetName)
      );
      if (!subnet) {
        explanation = `Subnet "${task.params.name}" was not found inside "${task.params.vnetName}".`;
      } else if (targetPrefix && subnet.properties.addressPrefix !== targetPrefix) {
        explanation = `Found subnet "${subnet.name}", but its CIDR is ${subnet.properties.addressPrefix} instead of ${targetPrefix}.`;
      } else {
        passed = true;
        explanation = `Verified subnet "${subnet.name}" (${subnet.properties.addressPrefix}) in "${subnet.properties.vnetName}".`;
      }
      break;
    }

    case "no-subnet-overlap": {
      let overlapFound = false;
      for (const vnet of vnets) {
        const list = getSubnets(state, vnet.id);
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = parseCidr(list[i].properties.addressPrefix);
            const b = parseCidr(list[j].properties.addressPrefix);
            if (a.ok && b.ok && cidrOverlapsCidr(a.value, b.value)) {
              overlapFound = true;
              explanation = `Overlap detected between "${list[i].name}" and "${list[j].name}".`;
            }
          }
        }
      }
      if (!overlapFound) {
        passed = true;
        explanation = "No overlapping subnet ranges detected.";
      }
      break;
    }

    case "nsg-exists": {
      const nsgName = String(task.params.name ?? "").toLowerCase();
      const nsg = nsgs.find((n) => n.name.toLowerCase() === nsgName);
      if (!nsg) {
        explanation = `NSG "${task.params.name}" was not found.`;
      } else {
        passed = true;
        explanation = `Verified NSG "${nsg.name}" exists (${nsg.properties.rules.length} custom rule(s)).`;
      }
      break;
    }

    case "traffic-allowed":
    case "traffic-denied": {
      const nsgName = String(task.params.nsgName ?? "").toLowerCase();
      const direction = (task.params.direction as NsgDirection) ?? "Inbound";
      const protocol = (task.params.protocol as Exclude<NsgProtocol, "*">) ?? "TCP";
      const port = Number(task.params.port ?? 443);
      const nsg = nsgs.find((n) => n.name.toLowerCase() === nsgName);
      if (!nsg) {
        explanation = `NSG "${task.params.nsgName}" does not exist yet.`;
        break;
      }
      const evalRes = evaluateNsgTraffic(nsg.properties.rules, {
        direction,
        protocol,
        sourceIp: String(task.params.sourceIp ?? "203.0.113.10"),
        destinationIp: String(task.params.destinationIp ?? "10.0.1.4"),
        destinationPort: port
      });
      const expectAllow = task.ruleType === "traffic-allowed";
      passed = evalRes.allowed === expectAllow;
      explanation = passed
        ? `Confirmed ${protocol}/${port} is ${expectAllow ? "ALLOWED" : "DENIED"} (${evalRes.matchedRule}).`
        : `Expected ${protocol}/${port} to be ${expectAllow ? "ALLOWED" : "DENIED"}, but evaluation returned ${evalRes.allowed ? "ALLOWED" : "DENIED"} — ${evalRes.reason}`;
      break;
    }

    case "vm-connected": {
      if (vms.length > 0) {
        passed = true;
        explanation = `Verified ${vms.length} virtual machine(s) connected.`;
      } else {
        explanation = "No virtual machines deployed yet.";
      }
      break;
    }

    default:
      explanation = `Unsupported validation rule: ${String(task.ruleType)}`;
  }

  return {
    taskId: task.id,
    title: task.title,
    passed,
    points: task.points,
    earnedPoints: passed ? task.points : 0,
    explanation
  };
}

export function evaluateLab(state: SimulationState, lab: LabDefinition): LabEvaluationResult {
  const tasks = lab.tasks.map((task) => checkTask(state, task));
  const maxScore = tasks.reduce((acc, t) => acc + t.points, 0);
  const score = tasks.reduce((acc, t) => acc + t.earnedPoints, 0);
  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const passed = tasks.every((t) => t.passed);

  return {
    labId: lab.id,
    passed,
    score,
    maxScore,
    percentage,
    tasks,
    evaluatedAt: new Date().toISOString()
  };
}
