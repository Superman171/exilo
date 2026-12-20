export interface ParsedCidr {
  raw: string;
  networkInt: number;
  broadcastInt: number;
  prefix: number;
  totalAddresses: number;
  usableAzureAddresses: number;
  networkAddress: string;
  broadcastAddress: string;
  canonical: string;
}

export function ipv4ToInt(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    value = (value << 8) + octet;
  }
  return value >>> 0;
}

export function intToIpv4(num: number): string {
  const u = num >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255
  ].join(".");
}

export function parseCidr(input: string): { ok: true; value: ParsedCidr } | { ok: false; error: string } {
  const trimmed = input.trim();
  const slashParts = trimmed.split("/");
  if (slashParts.length !== 2) {
    return { ok: false, error: `Invalid CIDR "${input}". Expected format a.b.c.d/prefix (e.g. 10.0.0.0/16).` };
  }

  const [ipStr, prefixStr] = slashParts;
  if (!/^\d+$/.test(prefixStr)) {
    return { ok: false, error: `Invalid CIDR prefix "/${prefixStr}". Must be an integer between 0 and 32.` };
  }

  const prefix = Number(prefixStr);
  if (prefix < 0 || prefix > 32) {
    return { ok: false, error: `CIDR prefix /${prefix} is out of range. Must be between 0 and 32.` };
  }

  const ipInt = ipv4ToInt(ipStr);
  if (ipInt === null) {
    return { ok: false, error: `Invalid IPv4 address "${ipStr}".` };
  }

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const networkInt = (ipInt & mask) >>> 0;
  const hostMask = (~mask) >>> 0;
  const broadcastInt = (networkInt | hostMask) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableAzureAddresses = Math.max(0, totalAddresses - 5);
  const networkAddress = intToIpv4(networkInt);
  const broadcastAddress = intToIpv4(broadcastInt);

  return {
    ok: true,
    value: {
      raw: trimmed,
      networkInt,
      broadcastInt,
      prefix,
      totalAddresses,
      usableAzureAddresses,
      networkAddress,
      broadcastAddress,
      canonical: `${networkAddress}/${prefix}`
    }
  };
}

export function cidrContainsCidr(parent: ParsedCidr, child: ParsedCidr): boolean {
  return child.networkInt >= parent.networkInt && child.broadcastInt <= parent.broadcastInt;
}

export function cidrOverlapsCidr(a: ParsedCidr, b: ParsedCidr): boolean {
  return a.networkInt <= b.broadcastInt && b.networkInt <= a.broadcastInt;
}

export function ipInCidr(ip: string, cidr: string): boolean {
  const ipInt = ipv4ToInt(ip);
  const parsed = parseCidr(cidr);
  if (ipInt === null || !parsed.ok) return false;
  return ipInt >= parsed.value.networkInt && ipInt <= parsed.value.broadcastInt;
}

export function isValidAzureSubnetPrefix(cidr: ParsedCidr): { ok: true } | { ok: false; error: string } {
  if (cidr.prefix < 8 || cidr.prefix > 29) {
    return {
      ok: false,
      error: `Azure subnet prefix /${cidr.prefix} is not supported. Use a prefix between /8 and /29.`
    };
  }
  return { ok: true };
}

export function calculateVNetUtilization(vnetCidr: string, subnetCidrs: string[]): {
  totalAddresses: number;
  allocatedAddresses: number;
  freeAddresses: number;
  utilizationPercent: number;
} {
  const vnet = parseCidr(vnetCidr);
  if (!vnet.ok) {
    return { totalAddresses: 0, allocatedAddresses: 0, freeAddresses: 0, utilizationPercent: 0 };
  }
  const allocated = subnetCidrs.reduce((sum, s) => {
    const parsed = parseCidr(s);
    return parsed.ok ? sum + parsed.value.totalAddresses : sum;
  }, 0);
  const free = Math.max(0, vnet.value.totalAddresses - allocated);
  const utilizationPercent =
    vnet.value.totalAddresses > 0
      ? Number(((allocated / vnet.value.totalAddresses) * 100).toFixed(2))
      : 0;
  return {
    totalAddresses: vnet.value.totalAddresses,
    allocatedAddresses: allocated,
    freeAddresses: free,
    utilizationPercent
  };
}
