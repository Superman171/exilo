import { EXTRA_AZ104_LESSONS } from "./az104-extra-lessons.js";
import { PDF_LESSONS } from "./pdf-lessons.js";
import { EXTRA_PDF_LABS, EXTRA_PDF_MODULES } from "./pdf-modules-labs.js";
import type {
  CourseDefinition,
  GlossaryTerm,
  LabDefinition,
  LessonDefinition
} from "./types.js";

export const AZ104_COURSE: CourseDefinition = {
  id: "az-104",
  slug: "az-104",
  title: "Microsoft Azure Administrator",
  code: "AZ-104",
  provider: "Microsoft Azure (Simulated)",
  description:
    "Master cloud administration through visual explanations, deterministic browser-based simulations, practical labs, and Break & Fix engineering scenarios. Aligned to the official AZ-104 study guide.",
  estimatedHours: 32,
  officialReferenceUrl:
    "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104",
  modules: [
    {
      id: "identity-governance",
      slug: "identity-governance",
      number: "01",
      title: "Identity and Governance",
      domain: "Manage Azure identities and governance",
      weight: "20–25%",
      description:
        "Understand Microsoft Entra ID, users and groups, Azure RBAC, role assignments, resource groups, Azure Policy, locks, tags, and subscription boundaries.",
      status: "implemented",
      topics: [
        {
          id: "entra-id",
          title: "Microsoft Entra ID Concepts",
          summary: "Tenants, directories, identity types, and hybrid identity fundamentals.",
          lessonId: "azure-rbac-and-governance",
          status: "implemented"
        },
        {
          id: "users-groups",
          title: "Users, Groups, Conditional Access, MFA & PIM",
          summary: "Dynamic groups, phishing-resistant MFA, Conditional Access, PIM JIT, and Managed Identities.",
          lessonId: "entra-conditional-access-pim",
          status: "implemented"
        },
        {
          id: "rbac",
          title: "Azure RBAC & Role Assignments",
          summary: "Least-privilege permissions across management groups, subscriptions, and resource groups.",
          lessonId: "azure-rbac-and-governance",
          status: "implemented"
        },
        {
          id: "policy-locks",
          title: "Azure Policy, Resource Locks & Tags",
          summary: "Enforcing compliance guardrails, cost tracking, and preventing accidental deletions.",
          lessonId: "azure-rbac-and-governance",
          status: "implemented"
        }
      ]
    },
    {
      id: "storage",
      slug: "storage",
      number: "02",
      title: "Storage",
      domain: "Implement and manage storage",
      weight: "15–20%",
      description:
        "Design and secure Azure Storage accounts, redundancy options (LRS, ZRS, GRS), Blob containers, Azure Files, Shared Access Signatures, and lifecycle policies.",
      status: "implemented",
      topics: [
        {
          id: "storage-accounts",
          title: "Storage Accounts & Redundancy",
          summary: "Choosing performance tiers and replication strategies for durability.",
          lessonId: "azure-storage-accounts",
          status: "implemented"
        },
        {
          id: "blob-files",
          title: "Blob Storage & Azure Files",
          summary: "Object tiers (Hot, Cool, Cold, Archive), containers, and managed SMB file shares.",
          lessonId: "azure-storage-accounts",
          status: "implemented"
        },
        {
          id: "sas-security",
          title: "SAS Tokens & Storage Security",
          summary: "Delegated time-bounded access, firewalls, and encryption at rest.",
          lessonId: "azure-storage-accounts",
          status: "implemented"
        }
      ]
    },
    {
      id: "compute",
      slug: "compute",
      number: "03",
      title: "Compute",
      domain: "Deploy and manage Azure compute resources",
      weight: "20–25%",
      description:
        "Provision and operate virtual machines, sizing, managed disks, availability sets/zones, scale sets, App Service plans, and container workloads.",
      status: "implemented",
      topics: [
        {
          id: "virtual-machines",
          title: "Virtual Machines & Sizing",
          summary: "VM series, vCPU/RAM tradeoffs, OS/data disks, and boot diagnostics.",
          lessonId: "azure-virtual-machines",
          status: "implemented"
        },
        {
          id: "availability-vmss",
          title: "Availability & VM Scale Sets",
          summary: "Fault domains, update domains, zones, and automated horizontal scaling.",
          lessonId: "azure-virtual-machines",
          status: "implemented"
        },
        {
          id: "app-service-containers",
          title: "VM Patching, Update Manager & Cost Options",
          summary: "Maintenance waves, Stopped vs Deallocated, Reserved/Savings/Spot/Hybrid Benefit.",
          lessonId: "azure-update-manager-patching",
          status: "implemented"
        }
      ]
    },
    {
      id: "virtual-networking",
      slug: "virtual-networking",
      number: "04",
      title: "Virtual Networking",
      domain: "Implement and manage virtual networking",
      weight: "15–20%",
      description:
        "Build isolated cloud networks with VNets, CIDR subnetting, Network Security Groups, NICs, route tables, VNet peering, DNS resolution, and systematic troubleshooting.",
      status: "implemented",
      topics: [
        {
          id: "vnets-cidr-subnets",
          title: "Virtual Networks, Address Spaces & Subnets",
          summary: "Interactive animated guide to CIDR blocks, subnet boundaries, and Azure reserved IPs.",
          lessonId: "azure-virtual-networks",
          labId: "production-vnet",
          status: "implemented"
        },
        {
          id: "nsg-filtering",
          title: "Network Security Groups & Rule Precedence",
          summary: "Priority-based Allow/Deny evaluation for inbound and outbound traffic flows.",
          lessonId: "azure-virtual-networks",
          labId: "fix-broken-network",
          status: "implemented"
        },
        {
          id: "nics-vms",
          title: "Network Interfaces & VM Connectivity",
          summary: "Attaching NICs to subnets, assigning private IPs, and associating NSGs.",
          labId: "production-vnet",
          status: "implemented"
        },
        {
          id: "peering-routing-dns",
          title: "VNet Peering, Hub-Spoke, UDRs, Private Link & DNS",
          summary: "Non-transitive peering, gateway transit, Private vs Service Endpoints, and L4/L7 load balancing.",
          lessonId: "azure-hub-spoke-endpoints",
          labId: "hub-spoke-network",
          status: "implemented"
        }
      ]
    },
    {
      id: "monitoring-maintenance",
      slug: "monitoring-maintenance",
      number: "05",
      title: "Monitoring and Maintenance",
      domain: "Monitor and maintain Azure resources",
      weight: "10–15%",
      description:
        "Instrument infrastructure with Azure Monitor metrics, Log Analytics queries, alerts, diagnostic settings, backup vaults, recovery services, and resource health.",
      status: "implemented",
      topics: [
        {
          id: "azure-monitor",
          title: "Azure Monitor, Metrics & Logs",
          summary: "Observability signals, KQL queries, and action groups.",
          lessonId: "azure-monitor-and-backup",
          status: "implemented"
        },
        {
          id: "alerts-diagnostics",
          title: "Log Analytics, KQL, AMA/DCR & Alert Processing",
          summary: "Production KQL queries, DCR filtering, Service vs Resource Health, and maintenance suppression.",
          lessonId: "azure-kql-and-monitoring",
          status: "implemented"
        },
        {
          id: "backup-recovery",
          title: "Backup & Recovery Services",
          summary: "RPO/RTO targets, recovery vaults, and point-in-time restoration.",
          lessonId: "azure-monitor-and-backup",
          status: "implemented"
        }
      ]
    },
    ...EXTRA_PDF_MODULES
  ]
};

export const LESSONS: LessonDefinition[] = [
  {
    id: "azure-virtual-networks",
    slug: "azure-virtual-networks",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Azure Virtual Networks & CIDR Subnetting",
    subtitle:
      "Learn how cloud networks isolate workloads, carve address spaces into non-overlapping subnets, and enforce traffic rules with Network Security Groups.",
    estimatedMinutes: 14,
    difficulty: "Beginner",
    whyItMatters:
      "Every virtual machine, private endpoint, load balancer, and database tier depends on correct IP address planning. Poor CIDR design causes overlapping ranges that block VNet peering and require painful downtime to rebuild.",
    realWorldScenario:
      "A SaaS startup deploys its web frontend and PostgreSQL database into the same subnet with broad allow-all rules. When a web dependency is compromised, attackers gain direct lateral access to port 5432. Segmenting the VNet into separate web and database subnets guarded by least-privilege NSG rules contains the blast radius.",
    commonMistakes: [
      "Choosing a tiny address space like /28 for a VNet and running out of IPs when adding tiers.",
      "Creating overlapping subnet CIDRs (for example, 10.0.1.0/24 and 10.0.1.128/25 inside the same VNet).",
      "Forgetting that Azure reserves 5 IP addresses in every subnet (.0, .1, .2, .3, and the broadcast address).",
      "Setting a broad Deny rule at priority 100 that shadows a specific Allow rule at priority 200."
    ],
    relatedGlossaryIds: ["vnet", "cidr", "subnet", "nsg", "nic", "private-ip"],
    labId: "production-vnet",
    steps: [
      {
        id: 1,
        title: "Start with an isolated boundary",
        subtitle: "Step 1 of 7 · Virtual Network concept",
        explanation:
          "A Virtual Network (VNet) is your logically isolated private network inside Azure. Before creating any virtual machines or load balancers, you define a regional boundary that keeps your traffic separate from every other customer.",
        keyTakeaway: "Nothing communicates privately until you define a VNet boundary inside a subscription and region.",
        highlight: "Region: centralindia · Resource Group: prod-net-rg",
        diagramState: {
          showVnet: false,
          showWebSubnet: false,
          showDbSubnet: false,
          showCidrBreakdown: false,
          showNsg: false,
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 2,
        title: "Assign a private address space",
        subtitle: "Step 2 of 7 · VNet CIDR block",
        explanation:
          "You give the VNet an RFC 1918 private IP range using CIDR notation. Choosing 10.0.0.0/16 locks the first 16 bits (10.0) and gives you 65,536 total private IP addresses to divide cleanly across workloads.",
        keyTakeaway: "Plan a non-overlapping /16 or /20 address space so future peering and hybrid VPN connections work smoothly.",
        highlight: "production-vnet · 10.0.0.0/16 (65,536 addresses)",
        cidrNote: "10.0.0.0 → 10.0.255.255 (/16 fixes 16 network bits, leaves 16 host bits)",
        cliExample:
          "az network vnet create --resource-group prod-net-rg --name production-vnet --address-prefix 10.0.0.0/16",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: false,
          showDbSubnet: false,
          showCidrBreakdown: false,
          showNsg: false,
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 3,
        title: "Carve out the Web subnet",
        subtitle: "Step 3 of 7 · First workload tier",
        explanation:
          "Subnets segment a VNet into smaller contiguous blocks. Here we carve 10.0.1.0/24 for public-facing web servers. A /24 contains 256 total IP addresses, leaving 251 usable IPs after Azure reserves 5 addresses.",
        keyTakeaway: "Every subnet must sit strictly inside its parent VNet range and cannot overlap any sibling subnet.",
        highlight: "web-subnet · 10.0.1.0/24 (251 usable IPs)",
        cidrNote: "Reserved in 10.0.1.0/24: .0 (network), .1 (gateway), .2-.3 (DNS), .255 (broadcast)",
        cliExample:
          "az network vnet subnet create --resource-group prod-net-rg --vnet-name production-vnet --name web-subnet --address-prefix 10.0.1.0/24",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: true,
          webCidr: "10.0.1.0/24",
          showDbSubnet: false,
          showCidrBreakdown: false,
          showNsg: false,
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 4,
        title: "Add an isolated Database subnet",
        subtitle: "Step 4 of 7 · Non-overlapping tier separation",
        explanation:
          "Next we add db-subnet at 10.0.2.0/24. Because 10.0.2.0–10.0.2.255 never intersects 10.0.1.0–10.0.1.255, both subnets coexist cleanly inside 10.0.0.0/16 and leave 65,024 addresses free for future tiers.",
        keyTakeaway: "Separate tiers into dedicated subnets so you can apply distinct security rules and route tables to each tier.",
        highlight: "db-subnet · 10.0.2.0/24 (251 usable IPs)",
        cliExample:
          "az network vnet subnet create --resource-group prod-net-rg --vnet-name production-vnet --name db-subnet --address-prefix 10.0.2.0/24",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: true,
          webCidr: "10.0.1.0/24",
          showDbSubnet: true,
          dbCidr: "10.0.2.0/24",
          showCidrBreakdown: false,
          showNsg: false,
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 5,
        title: "Understand CIDR sizing math",
        subtitle: "Step 5 of 7 · Bit boundaries & utilization",
        explanation:
          "Each increment in the prefix length cuts the address block in half. A /24 holds 256 IPs, a /25 holds 128 IPs, and a /26 holds 64 IPs. Right-sizing subnets avoids wasting IP space while keeping room to scale.",
        keyTakeaway: "Total IPs = 2^(32 - prefix). Usable Azure IPs = Total - 5.",
        highlight: "10.0.0.0/16 → 256 possible /24 subnets (2 currently allocated, 0.78% used)",
        cidrNote: "/16 = 65,536 · /24 = 256 (251 usable) · /25 = 128 (123 usable) · /26 = 64 (59 usable)",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: true,
          webCidr: "10.0.1.0/24",
          showDbSubnet: true,
          dbCidr: "10.0.2.0/24",
          showCidrBreakdown: true,
          showNsg: false,
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 6,
        title: "Filter packets with an NSG",
        subtitle: "Step 6 of 7 · Priority-ordered firewall rules",
        explanation:
          "A Network Security Group (NSG) acts as a stateful Layer 4 filter attached to a subnet or network interface. Rules are evaluated in ascending priority order (100 beats 200). The first matching rule wins immediately.",
        keyTakeaway: "Lower priority number = higher precedence. Always place specific Allow rules before broad Deny rules.",
        highlight: "Priority 100: Allow TCP 443 → Web · Priority 110: Allow TCP 5432 from Web → DB",
        cliExample:
          "az network nsg rule create --resource-group prod-net-rg --nsg-name web-nsg --name allow-https --priority 100 --direction Inbound --access Allow --protocol TCP --destination-port-ranges 443",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: true,
          webCidr: "10.0.1.0/24",
          showDbSubnet: true,
          dbCidr: "10.0.2.0/24",
          showCidrBreakdown: false,
          showNsg: true,
          nsgRuleLabel: "P100 Allow TCP/443 · P200 Deny TCP/22",
          showTrafficAllowed: false,
          showTrafficDenied: false
        }
      },
      {
        id: 7,
        title: "Verify allowed and blocked traffic",
        subtitle: "Step 7 of 7 · Deterministic packet evaluation",
        explanation:
          "When HTTPS traffic arrives on TCP port 443, it matches Priority 100 (Allow) and passes through to the web workload. When an unsolicited SSH probe targets TCP port 22, it matches Priority 200 (Deny) and is dropped immediately.",
        keyTakeaway: "Always validate both positive connectivity (what should work) and negative isolation (what must be blocked).",
        highlight: "TCP 443 → ALLOWED (P100) · TCP 22 → DENIED (P200)",
        diagramState: {
          showVnet: true,
          vnetCidr: "10.0.0.0/16",
          showWebSubnet: true,
          webCidr: "10.0.1.0/24",
          showDbSubnet: true,
          dbCidr: "10.0.2.0/24",
          showCidrBreakdown: false,
          showNsg: true,
          nsgRuleLabel: "P100 Allow TCP/443 · P200 Deny TCP/22",
          showTrafficAllowed: true,
          showTrafficDenied: true
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "q1",
        question: "How many usable IPv4 addresses are available inside a 10.0.1.0/24 Azure subnet?",
        options: ["256", "254", "251", "250"],
        correctIndex: 2,
        explanation: "A /24 block contains 256 addresses, and Azure reserves 5 addresses per subnet (first 4 and the last address), leaving 251 usable."
      },
      {
        id: "q2",
        question:
          "An NSG has Rule A (priority 120, Deny TCP 443) and Rule B (priority 200, Allow TCP 443). What happens to incoming HTTPS traffic?",
        options: [
          "Allowed, because Allow overrides Deny",
          "Denied, because priority 120 is evaluated before 200",
          "Allowed, because both rules match the same port",
          "Dropped by the VNet default route"
        ],
        correctIndex: 1,
        explanation: "NSG rules are evaluated strictly in ascending priority order. The first matching rule wins — here priority 120 Deny executes first."
      }
    ]
  },
  ...EXTRA_AZ104_LESSONS,
  ...PDF_LESSONS
];

export const LABS: LabDefinition[] = [
  {
    id: "production-vnet",
    slug: "production-vnet",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Build a Production-Ready Virtual Network",
    subtitle:
      "Design a segmented Azure virtual network with non-overlapping web and database subnets guarded by a Network Security Group.",
    difficulty: "Beginner",
    estimatedMinutes: 20,
    defaultMode: "guided",
    availableModes: ["guided", "challenge"],
    presetId: "production-vnet-start",
    objectives: [
      "Create a virtual network named production-vnet with address space 10.0.0.0/16.",
      "Create web-subnet (10.0.1.0/24) and db-subnet (10.0.2.0/24) inside production-vnet.",
      "Ensure zero overlapping subnet ranges exist.",
      "Create a Network Security Group named web-nsg.",
      "Allow inbound HTTPS traffic (TCP 443) in web-nsg.",
      "Verify inbound TCP 443 is allowed and TCP 22 is denied."
    ],
    scenario:
      "Your engineering team is launching a two-tier web application in centralindia. Before deploying virtual machines, you must provision an isolated VNet, carve out dedicated web and database subnets, and enforce baseline ingress security rules.",
    prerequisites: ["Completed or reviewed Azure Virtual Networks & CIDR Subnetting lesson."],
    solutionSummary:
      "Create production-vnet (10.0.0.0/16) in prod-net-rg, add web-subnet (10.0.1.0/24) and db-subnet (10.0.2.0/24), create web-nsg, add an Inbound Allow rule for TCP 443 at priority 100, and add an Inbound Deny rule for TCP 22 at priority 200.",
    skills: ["VNet Architecture", "CIDR Subnetting", "NSG Filtering", "Traffic Validation"],
    tasks: [
      {
        id: "t-vnet",
        title: "Create production-vnet (10.0.0.0/16)",
        description: "Provision a virtual network named production-vnet with the CIDR prefix 10.0.0.0/16.",
        hint: "Use the Create Resource form on the left, or run: az network vnet create --resource-group prod-net-rg --name production-vnet --address-prefix 10.0.0.0/16",
        points: 20,
        ruleType: "vnet-exists",
        params: { name: "production-vnet", addressPrefix: "10.0.0.0/16" }
      },
      {
        id: "t-web-subnet",
        title: "Create web-subnet (10.0.1.0/24)",
        description: "Add a subnet named web-subnet inside production-vnet with prefix 10.0.1.0/24.",
        hint: "Select Subnet in the Create Resource panel, pick production-vnet, name it web-subnet, and enter 10.0.1.0/24.",
        points: 20,
        ruleType: "subnet-exists",
        params: { vnetName: "production-vnet", name: "web-subnet", addressPrefix: "10.0.1.0/24" }
      },
      {
        id: "t-db-subnet",
        title: "Create db-subnet (10.0.2.0/24)",
        description: "Add a non-overlapping subnet named db-subnet inside production-vnet with prefix 10.0.2.0/24.",
        hint: "Use 10.0.2.0/24 so it sits cleanly inside 10.0.0.0/16 without overlapping 10.0.1.0/24.",
        points: 20,
        ruleType: "subnet-exists",
        params: { vnetName: "production-vnet", name: "db-subnet", addressPrefix: "10.0.2.0/24" }
      },
      {
        id: "t-nsg",
        title: "Create web-nsg",
        description: "Provision a Network Security Group named web-nsg to filter inbound traffic.",
        hint: "Create an NSG resource named web-nsg in prod-net-rg.",
        points: 15,
        ruleType: "nsg-exists",
        params: { name: "web-nsg" }
      },
      {
        id: "t-allow-https",
        title: "Allow inbound HTTPS (TCP 443)",
        description: "Add an Inbound Allow rule on web-nsg permitting destination port 443 over TCP.",
        hint: "Select web-nsg on the canvas or explorer, then add rule: Inbound · Allow · TCP · Port 443 · Priority 100.",
        points: 15,
        ruleType: "traffic-allowed",
        params: { nsgName: "web-nsg", direction: "Inbound", protocol: "TCP", port: 443 }
      },
      {
        id: "t-deny-ssh",
        title: "Block inbound SSH (TCP 22)",
        description: "Verify that inbound SSH (TCP 22) is denied by web-nsg.",
        hint: "Add an Inbound Deny rule on web-nsg for TCP port 22 at priority 200 (or leave no allow rule for port 22).",
        points: 10,
        ruleType: "traffic-denied",
        params: { nsgName: "web-nsg", direction: "Inbound", protocol: "TCP", port: 22 }
      }
    ]
  },
  {
    id: "fix-broken-network",
    slug: "fix-broken-network",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Break & Fix: Restore Blocked Production HTTPS",
    subtitle:
      "Users cannot reach the production web tier over HTTPS (TCP 443) and SSH (TCP 22) is exposed. Diagnose the NSG rule precedence bug and repair it.",
    difficulty: "Intermediate",
    estimatedMinutes: 15,
    defaultMode: "break-fix",
    availableModes: ["break-fix", "challenge"],
    presetId: "broken-web-db",
    objectives: [
      "Inspect web-nsg rules and identify why HTTPS (TCP 443) is dropped.",
      "Ensure inbound TCP 443 is ALLOWED by rule precedence.",
      "Ensure inbound TCP 22 is DENIED so SSH is not exposed to the internet."
    ],
    scenario:
      "An urgent outage ticket reports 100% packet loss to the web tier on port 443 immediately after a firewall change. Worse, a security scan flagged SSH port 22 as reachable. Inspect the live topology and NSG rule table, fix the precedence conflict, and run validation.",
    prerequisites: ["Understanding of NSG rule priority evaluation (lower number wins)."],
    solutionSummary:
      "In web-nsg, a Deny rule at priority 100 blocks TCP 443 ahead of the Allow rule at priority 250, while an Allow rule at priority 110 exposes TCP 22. Remove the conflicting rules or replace them with Allow 443 at priority 100 and Deny 22 at priority 200.",
    skills: ["Troubleshooting", "NSG Precedence", "Security Hardening"],
    tasks: [
      {
        id: "bf-https",
        title: "Restore inbound HTTPS (TCP 443)",
        description: "Fix rule precedence so inbound TCP 443 evaluates to Allow on web-nsg.",
        hint: "Look closely at priority numbers in web-nsg. Remember: priority 100 executes before priority 250.",
        points: 50,
        ruleType: "traffic-allowed",
        params: { nsgName: "web-nsg", direction: "Inbound", protocol: "TCP", port: 443 }
      },
      {
        id: "bf-ssh",
        title: "Close exposed SSH (TCP 22)",
        description: "Ensure inbound TCP 22 evaluates to Deny on web-nsg.",
        hint: "Check for any Inbound Allow rule targeting port 22 and delete it or override it with a higher-priority Deny rule.",
        points: 50,
        ruleType: "traffic-denied",
        params: { nsgName: "web-nsg", direction: "Inbound", protocol: "TCP", port: 22 }
      }
    ]
  },
  ...EXTRA_PDF_LABS
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: "vnet",
    term: "Virtual Network",
    acronym: "VNet",
    category: "Networking",
    definition:
      "The fundamental building block for private networking in Azure, enabling resources like VMs to communicate securely with each other, the internet, and on-premises networks.",
    example: "production-vnet (10.0.0.0/16) in centralindia",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "cidr",
    term: "Classless Inter-Domain Routing",
    acronym: "CIDR",
    category: "Networking",
    definition:
      "Compact notation combining an IPv4 address with a prefix length (/n) that specifies how many leading bits identify the network portion.",
    example: "10.0.1.0/24 provides 256 total IPv4 addresses (10.0.1.0 – 10.0.1.255).",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "subnet",
    term: "Subnet",
    category: "Networking",
    definition:
      "A contiguous sub-range of a VNet's address space used to segment and isolate workloads. Azure reserves 5 IP addresses in every subnet.",
    example: "web-subnet (10.0.1.0/24) has 251 usable host addresses.",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "nsg",
    term: "Network Security Group",
    acronym: "NSG",
    category: "Networking",
    definition:
      "A stateful Layer 4 packet filter containing ordered security rules (priority 100–4096) that allow or deny inbound and outbound network traffic.",
    example: "Priority 100 Allow TCP 443 beats Priority 200 Deny *.",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "nic",
    term: "Network Interface",
    acronym: "NIC",
    category: "Networking",
    definition:
      "The virtual network card interconnecting an Azure Virtual Machine to a subnet, carrying its private IP address and optional NSG association.",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "private-ip",
    term: "Private IP Address",
    category: "Networking",
    definition:
      "An RFC 1918 address (10.0.0.0/8, 172.16.0.0/12, or 192.168.0.0/16) used for internal communication inside a VNet or connected private network.",
    relatedModuleSlug: "virtual-networking"
  },
  {
    id: "rbac",
    term: "Role-Based Access Control",
    acronym: "RBAC",
    category: "Identity",
    definition:
      "Azure's authorization system that assigns scoped roles (Owner, Contributor, Reader) to security principals using least privilege.",
    relatedModuleSlug: "identity-governance"
  },
  {
    id: "sas",
    term: "Shared Access Signature",
    acronym: "SAS",
    category: "Storage",
    definition:
      "A signed URI granting time-bounded, granular delegated access to Azure Storage resources without exposing account keys.",
    relatedModuleSlug: "storage"
  }
];
