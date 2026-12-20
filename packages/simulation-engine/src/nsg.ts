import { ipInCidr, ipv4ToInt } from "./cidr.js";
import type { NsgRule, TrafficEvaluationInput, TrafficEvaluationResult } from "./types.js";

function isPrivateIp(ip: string): boolean {
  return (
    ipInCidr(ip, "10.0.0.0/8") ||
    ipInCidr(ip, "172.16.0.0/12") ||
    ipInCidr(ip, "192.168.0.0/16")
  );
}

function matchesAddressPrefix(prefix: string, ip: string): boolean {
  const normalized = prefix.trim().toLowerCase();
  if (normalized === "*" || normalized === "any") return true;
  if (normalized === "virtualnetwork") return isPrivateIp(ip);
  if (normalized === "internet") return !isPrivateIp(ip) && ipv4ToInt(ip) !== null;
  if (!prefix.includes("/")) {
    const prefixInt = ipv4ToInt(prefix);
    const ipInt = ipv4ToInt(ip);
    return prefixInt !== null && ipInt !== null && prefixInt === ipInt;
  }
  return ipInCidr(ip, prefix);
}

function matchesPortRange(range: string, port: number): boolean {
  const cleaned = range.trim();
  if (!cleaned) return false;
  if (cleaned === "*" || cleaned.toLowerCase() === "any") return true;
  const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      if (!/^\d+$/.test(startStr) || !/^\d+$/.test(endStr)) continue;
      const start = Number(startStr);
      const end = Number(endStr);
      if (start <= end && port >= start && port <= end) {
        return true;
      }
    } else if (/^\d+$/.test(part)) {
      const single = Number(part);
      if (port === single) return true;
    }
  }
  return false;
}

export function evaluateNsgTraffic(
  rules: NsgRule[],
  input: TrafficEvaluationInput
): TrafficEvaluationResult {
  const sorted = rules
    .filter((r) => r.direction === input.direction)
    .slice()
    .sort((a, b) => a.priority - b.priority);

  for (const rule of sorted) {
    const protocolMatch =
      rule.protocol === "*" || rule.protocol.toUpperCase() === input.protocol.toUpperCase();
    const srcMatch = matchesAddressPrefix(rule.sourceAddressPrefix, input.sourceIp);
    const dstMatch = matchesAddressPrefix(rule.destinationAddressPrefix, input.destinationIp);
    const portMatch = matchesPortRange(rule.destinationPortRange, input.destinationPort);

    if (protocolMatch && srcMatch && dstMatch && portMatch) {
      const allowed = rule.access === "Allow";
      return {
        allowed,
        matchedRule: rule.name,
        matchedPriority: rule.priority,
        reason: `Matched ${rule.direction} rule "${rule.name}" (priority ${rule.priority}) → ${rule.access}.`
      };
    }
  }

  // Default Azure baseline rules
  if (input.direction === "Inbound") {
    if (isPrivateIp(input.sourceIp) && isPrivateIp(input.destinationIp)) {
      return {
        allowed: true,
        matchedRule: "AllowVnetInBound (default)",
        matchedPriority: 65000,
        reason: "No custom rule matched. Default AllowVnetInBound permitted internal RFC 1918 traffic."
      };
    }
    return {
      allowed: false,
      matchedRule: "DenyAllInBound (default)",
      matchedPriority: 65500,
      reason: "No custom Allow rule matched. Default DenyAllInBound dropped the packet."
    };
  }

  return {
    allowed: true,
    matchedRule: "AllowInternetOutBound (default)",
    matchedPriority: 65001,
    reason: "No custom Deny rule matched. Default outbound baseline permitted the packet."
  };
}
