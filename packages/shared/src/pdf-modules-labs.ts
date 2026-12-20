import type { CurriculumModule, LabDefinition } from "./types.js";

export const EXTRA_PDF_MODULES: CurriculumModule[] = [
  {
    id: "azure-fundamentals",
    slug: "azure-fundamentals",
    number: "06",
    title: "Azure Fundamentals & Core Architecture",
    domain: "Describe cloud concepts & ARM architecture",
    weight: "Core",
    description:
      "IaaS/PaaS/SaaS, deployment models, shared responsibility, region pairs, availability zones, resource hierarchy, ARM control vs data plane, SLAs, RPO/RTO, and CapEx vs OpEx.",
    status: "implemented",
    topics: [
      {
        id: "cloud-service-models",
        title: "IaaS, PaaS, SaaS & 6 Rs Migration",
        summary: "NIST characteristics, serverless, containers, and choosing the right model.",
        lessonId: "azure-fundamentals-core",
        status: "implemented"
      },
      {
        id: "shared-responsibility-arm",
        title: "Shared Responsibility & ARM Control vs Data Plane",
        summary: "Why Contributor cannot read blobs and how ARM enforces RBAC + Policy.",
        lessonId: "azure-fundamentals-core",
        status: "implemented"
      },
      {
        id: "regions-slas-pricing",
        title: "Regions, Pairs, Composite SLAs & RPO/RTO",
        summary: "99.9% vs 99.95% vs 99.99%, Pricing/TCO calculators, and Cost Management.",
        lessonId: "azure-fundamentals-core",
        status: "implemented"
      }
    ]
  },
  {
    id: "backup-dr",
    slug: "backup-dr",
    number: "07",
    title: "Backup & Disaster Recovery",
    domain: "Protect workloads with Backup & ASR",
    weight: "10–15%",
    description:
      "Backup vs DR, 3-2-1-1-0 rule, Recovery Services Vault vs Backup Vault, Azure Backup policies, immutable vaults & MUA, Azure Site Recovery failover lifecycle, and DR patterns.",
    status: "implemented",
    topics: [
      {
        id: "backup-vaults-mua",
        title: "3-2-1-1-0, Recovery Services vs Backup Vault & MUA",
        summary: "Choosing the right vault, soft delete, immutability, and Resource Guard.",
        lessonId: "azure-backup-and-asr",
        status: "implemented"
      },
      {
        id: "asr-failover",
        title: "Azure Site Recovery (ASR) & DR Plans",
        summary: "Test failover, Commit, Re-protect, Failback, and Pilot Light vs Active-Active.",
        lessonId: "azure-backup-and-asr",
        status: "implemented"
      }
    ]
  },
  {
    id: "security-governance-cost",
    slug: "security-governance-cost",
    number: "08",
    title: "Security, Governance & Cost (FinOps)",
    domain: "Enforce Defender, Policy, Locks, Key Vault & FinOps",
    weight: "Core",
    description:
      "Defender for Cloud (CSPM/CWP), Azure Policy effects & initiatives, RBAC vs Policy vs Locks, lock gotchas, tag inheritance, Key Vault RBAC & purge protection, and FinOps cycle.",
    status: "implemented",
    topics: [
      {
        id: "policy-effects-locks",
        title: "Azure Policy Effects, Locks & Key Vault",
        summary: "Deny/Audit/Modify/DeployIfNotExists, ReadOnly lock gotchas, Soft Delete & Purge Protection.",
        lessonId: "azure-defender-keyvault-finops",
        status: "implemented"
      },
      {
        id: "defender-finops",
        title: "Defender for Cloud & FinOps Optimization",
        summary: "Secure Score, Sentinel difference, orphaned resource cleanup, and budgets.",
        lessonId: "azure-defender-keyvault-finops",
        status: "implemented"
      }
    ]
  },
  {
    id: "automation-iac",
    slug: "automation-iac",
    number: "09",
    title: "Automation & Infrastructure as Code",
    domain: "Automate with PowerShell, CLI, Bicep, Terraform & Runbooks",
    weight: "Core",
    description:
      "Az PowerShell, Azure CLI JMESPath queries, Cloud Shell, ARM Incremental vs Complete mode, Bicep modules & what-if, Terraform remote state locking, and Automation Runbooks.",
    status: "implemented",
    topics: [
      {
        id: "arm-bicep-terraform",
        title: "ARM vs Bicep vs Terraform",
        summary: "Previewing changes safely, remote state locking, and avoiding Complete mode traps.",
        lessonId: "azure-iac-bicep-terraform",
        status: "implemented"
      },
      {
        id: "ps-cli-runbooks",
        title: "PowerShell, CLI JMESPath & Hybrid Runbook Workers",
        summary: "Scripted ops with Managed Identity instead of deprecated Run As accounts.",
        lessonId: "azure-iac-bicep-terraform",
        status: "implemented"
      }
    ]
  },
  {
    id: "app-platforms",
    slug: "app-platforms",
    number: "10",
    title: "App Platforms (App Service, Functions & AKS)",
    domain: "Deploy PaaS web apps, serverless & Kubernetes",
    weight: "Core",
    description:
      "App Service plans & tiers, zero-downtime staging slots, VNet Integration vs Private Endpoint, Kudu troubleshooting, WebJobs, Azure Functions Flex Consumption, and AKS pod debugging.",
    status: "implemented",
    topics: [
      {
        id: "app-service-slots-net",
        title: "App Service Plans, Slots & VNet Integration",
        summary: "Slot-sticky settings, outbound vs inbound paths, and Kudu diagnostics.",
        lessonId: "azure-app-service-functions-aks",
        status: "implemented"
      },
      {
        id: "functions-aks",
        title: "Azure Functions & AKS Troubleshooting",
        summary: "HPA vs Cluster Autoscaler, Pending, ImagePullBackOff, and CrashLoopBackOff.",
        lessonId: "azure-app-service-functions-aks",
        status: "implemented"
      }
    ]
  },
  {
    id: "databases-data",
    slug: "databases-data",
    number: "11",
    title: "Databases & Data Services",
    domain: "Operate Azure SQL & Azure Data Factory",
    weight: "Core",
    description:
      "SQL DB vs Managed Instance vs SQL on VM, DTU/vCore/Serverless/Hyperscale, PITR/LTR/Failover Groups, TDE vs Always Encrypted, SQL error codes (40615/18456/40613), and ADF.",
    status: "implemented",
    topics: [
      {
        id: "sql-options-ha",
        title: "Azure SQL Options, PITR & Failover Groups",
        summary: "Choosing SQL DB vs MI vs VM and maintaining a stable failover listener endpoint.",
        lessonId: "azure-sql-and-adf",
        status: "implemented"
      },
      {
        id: "sql-errors-adf",
        title: "Connectivity Errors & ADF Self-Hosted IR",
        summary: "Troubleshooting 40615/18456/40613, Linked Services vs Datasets, and HA IR nodes.",
        lessonId: "azure-sql-and-adf",
        status: "implemented"
      }
    ]
  },
  {
    id: "operations-tools",
    slug: "operations-tools",
    number: "12",
    title: "Operations, ITSM & Interview Readiness",
    domain: "Incident, Problem, Change, RCA, Git & STAR",
    weight: "Career",
    description:
      "ITIL practices, SLA/SLO/SLI, P1–P4 priority matrix, blameless 5 Whys RCA, Change Management & rollback plans, ITSM tools, Git hygiene, M365 offboarding, and STAR interview prep.",
    status: "implemented",
    topics: [
      {
        id: "itil-rca-change",
        title: "ITIL Incident, Problem, Change & 5 Whys RCA",
        summary: "Restore first, build timelines, eliminate root causes, and plan rollbacks.",
        lessonId: "azure-operations-itil-star",
        status: "implemented"
      },
      {
        id: "git-offboard-star",
        title: "Git Essentials, M365 Offboarding & STAR Stories",
        summary: "PR workflows, secure offboarding checklists, and top 10 interview scenarios.",
        lessonId: "azure-operations-itil-star",
        status: "implemented"
      }
    ]
  }
];

export const EXTRA_PDF_LABS: LabDefinition[] = [
  {
    id: "hub-spoke-network",
    slug: "hub-spoke-network",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Build a Hub-and-Spoke Segmented Network",
    subtitle:
      "Provision non-overlapping Hub (10.10.0.0/16) and Spoke (10.20.0.0/16) VNets with GatewaySubnet, app/private-endpoint subnets, and baseline ingress filtering.",
    difficulty: "Intermediate",
    estimatedMinutes: 25,
    defaultMode: "guided",
    availableModes: ["guided", "challenge"],
    presetId: "production-vnet-start",
    objectives: [
      "Create hub-vnet with address space 10.10.0.0/16.",
      "Create exact special subnet GatewaySubnet (10.10.0.0/27) inside hub-vnet.",
      "Create prod-spoke-vnet with address space 10.20.0.0/16.",
      "Create snet-app (10.20.1.0/24) and snet-pe (10.20.2.0/24) inside prod-spoke-vnet.",
      "Create spoke-nsg allowing inbound HTTPS (TCP 443) and denying SSH (TCP 22)."
    ],
    scenario:
      "Your enterprise landing zone needs a dedicated Hub VNet (hosting the VPN/ExpressRoute gateway) and a separate Production Spoke VNet with dedicated subnets for apps and private endpoints.",
    prerequisites: ["Reviewed Module 04: Hub-Spoke, Peering, UDRs, Private Link & Load Balancing."],
    solutionSummary:
      "Provision hub-vnet (10.10.0.0/16) with GatewaySubnet (10.10.0.0/27), prod-spoke-vnet (10.20.0.0/16) with snet-app (10.20.1.0/24) and snet-pe (10.20.2.0/24), and spoke-nsg allowing TCP 443 while denying TCP 22.",
    skills: ["Hub-Spoke Design", "Special Subnets", "Non-Overlapping CIDR", "NSG Baseline"],
    tasks: [
      {
        id: "hs-hub",
        title: "Create hub-vnet (10.10.0.0/16)",
        description: "Provision the central hub virtual network using 10.10.0.0/16.",
        hint: "Use Create Resource → VNet → Name: hub-vnet, CIDR: 10.10.0.0/16.",
        points: 20,
        ruleType: "vnet-exists",
        params: { name: "hub-vnet", addressPrefix: "10.10.0.0/16" }
      },
      {
        id: "hs-gw-subnet",
        title: "Create GatewaySubnet (10.10.0.0/27)",
        description: "Special subnet names must be exact: create GatewaySubnet inside hub-vnet.",
        hint: "Select Subnet, parent hub-vnet, exact name GatewaySubnet, CIDR 10.10.0.0/27.",
        points: 20,
        ruleType: "subnet-exists",
        params: { vnetName: "hub-vnet", name: "GatewaySubnet", addressPrefix: "10.10.0.0/27" }
      },
      {
        id: "hs-spoke",
        title: "Create prod-spoke-vnet (10.20.0.0/16)",
        description: "Provision a non-overlapping spoke VNet using 10.20.0.0/16.",
        hint: "Create VNet named prod-spoke-vnet with CIDR 10.20.0.0/16.",
        points: 20,
        ruleType: "vnet-exists",
        params: { name: "prod-spoke-vnet", addressPrefix: "10.20.0.0/16" }
      },
      {
        id: "hs-app-sub",
        title: "Create snet-app (10.20.1.0/24)",
        description: "Add the application tier subnet inside prod-spoke-vnet.",
        hint: "Parent prod-spoke-vnet, name snet-app, CIDR 10.20.1.0/24.",
        points: 15,
        ruleType: "subnet-exists",
        params: { vnetName: "prod-spoke-vnet", name: "snet-app", addressPrefix: "10.20.1.0/24" }
      },
      {
        id: "hs-pe-sub",
        title: "Create snet-pe (10.20.2.0/24)",
        description: "Add the Private Endpoints subnet inside prod-spoke-vnet.",
        hint: "Parent prod-spoke-vnet, name snet-pe, CIDR 10.20.2.0/24.",
        points: 15,
        ruleType: "subnet-exists",
        params: { vnetName: "prod-spoke-vnet", name: "snet-pe", addressPrefix: "10.20.2.0/24" }
      },
      {
        id: "hs-nsg",
        title: "Allow HTTPS (443) on spoke-nsg",
        description: "Create spoke-nsg and allow inbound TCP 443.",
        hint: "Create NSG spoke-nsg, then add Inbound Allow TCP 443 at priority 100.",
        points: 10,
        ruleType: "traffic-allowed",
        params: { nsgName: "spoke-nsg", direction: "Inbound", protocol: "TCP", port: 443 }
      }
    ]
  },
  {
    id: "zero-trust-bastion",
    slug: "zero-trust-bastion",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Zero-Trust Bastion & App Tier",
    subtitle:
      "Provision AzureBastionSubnet (/26) alongside your application subnet and lock down direct public RDP (3389) and SSH (22).",
    difficulty: "Intermediate",
    estimatedMinutes: 20,
    defaultMode: "guided",
    availableModes: ["guided", "challenge"],
    presetId: "production-vnet-start",
    objectives: [
      "Create zero-trust-vnet (10.50.0.0/16).",
      "Create AzureBastionSubnet (10.50.254.0/26) — exact name and minimum /26 size.",
      "Create web-subnet (10.50.1.0/24).",
      "Create bastion-nsg denying inbound RDP (3389) and SSH (22) while allowing HTTPS (443)."
    ],
    scenario:
      "Security policy forbids public IPs and open RDP/SSH on VMs. Prepare the VNet with the mandatory AzureBastionSubnet (/26) and enforce least-privilege ingress on bastion-nsg.",
    prerequisites: ["Reviewed Module 04: Special subnets and Azure Bastion."],
    solutionSummary:
      "Create zero-trust-vnet (10.50.0.0/16), AzureBastionSubnet (10.50.254.0/26), web-subnet (10.50.1.0/24), and bastion-nsg allowing TCP 443 and denying TCP 22 and 3389.",
    skills: ["Azure Bastion", "Zero Trust", "NSG Hardening"],
    tasks: [
      {
        id: "zt-vnet",
        title: "Create zero-trust-vnet (10.50.0.0/16)",
        description: "Provision zero-trust-vnet with address space 10.50.0.0/16.",
        hint: "Create VNet named zero-trust-vnet with CIDR 10.50.0.0/16.",
        points: 20,
        ruleType: "vnet-exists",
        params: { name: "zero-trust-vnet", addressPrefix: "10.50.0.0/16" }
      },
      {
        id: "zt-bastion",
        title: "Create AzureBastionSubnet (10.50.254.0/26)",
        description: "Azure Bastion requires the exact name AzureBastionSubnet and at least a /26 CIDR.",
        hint: "Parent zero-trust-vnet, name AzureBastionSubnet, CIDR 10.50.254.0/26.",
        points: 25,
        ruleType: "subnet-exists",
        params: { vnetName: "zero-trust-vnet", name: "AzureBastionSubnet", addressPrefix: "10.50.254.0/26" }
      },
      {
        id: "zt-web",
        title: "Create web-subnet (10.50.1.0/24)",
        description: "Add web-subnet inside zero-trust-vnet.",
        hint: "Parent zero-trust-vnet, name web-subnet, CIDR 10.50.1.0/24.",
        points: 15,
        ruleType: "subnet-exists",
        params: { vnetName: "zero-trust-vnet", name: "web-subnet", addressPrefix: "10.50.1.0/24" }
      },
      {
        id: "zt-https",
        title: "Allow inbound HTTPS (443) on bastion-nsg",
        description: "Ensure inbound TCP 443 evaluates to Allow on bastion-nsg.",
        hint: "Create bastion-nsg and add Inbound Allow TCP 443 at priority 100.",
        points: 20,
        ruleType: "traffic-allowed",
        params: { nsgName: "bastion-nsg", direction: "Inbound", protocol: "TCP", port: 443 }
      },
      {
        id: "zt-rdp",
        title: "Deny inbound RDP (3389) on bastion-nsg",
        description: "Ensure inbound TCP 3389 evaluates to Deny on bastion-nsg.",
        hint: "Add an Inbound Deny rule for TCP 3389 at priority 200.",
        points: 20,
        ruleType: "traffic-denied",
        params: { nsgName: "bastion-nsg", direction: "Inbound", protocol: "TCP", port: 3389 }
      }
    ]
  },
  {
    id: "fix-shadowed-rdp",
    slug: "fix-shadowed-rdp",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Break & Fix: Shadowed HTTPS & Open RDP (3389)",
    subtitle:
      "A Windows payroll app VM is unreachable over HTTPS 443 while RDP 3389 is dangerously exposed to the Internet. Diagnose and fix app-nsg.",
    difficulty: "Intermediate",
    estimatedMinutes: 15,
    defaultMode: "break-fix",
    availableModes: ["break-fix"],
    presetId: "broken-shadowed-rdp",
    objectives: [
      "Inspect app-nsg inbound rules and locate why TCP 443 is blocked.",
      "Ensure inbound HTTPS (TCP 443) evaluates to Allow.",
      "Close the exposed RDP rule so inbound TCP 3389 evaluates to Deny."
    ],
    scenario:
      "After an emergency ticket, users can no longer reach payroll-app-01 on HTTPS 443, and Defender for Cloud flagged an active security alert for RDP port 3389 open to '*'. Repair app-nsg without deleting the VM.",
    prerequisites: ["Reviewed NSG priority precedence and Module 08 Defender for Cloud."],
    solutionSummary:
      "Delete or override legacy-deny-https (priority 120) so allow-https (TCP 443) wins, and delete temp-rdp-any (priority 100) so TCP 3389 is denied by default.",
    skills: ["NSG Precedence", "RDP Hardening", "Incident Troubleshooting"],
    tasks: [
      {
        id: "sr-https",
        title: "Restore inbound HTTPS (TCP 443)",
        description: "Ensure inbound TCP 443 evaluates to Allow on app-nsg.",
        hint: "Select app-nsg and delete legacy-deny-https (priority 120) which shadows allow-https (priority 300).",
        points: 50,
        ruleType: "traffic-allowed",
        params: { nsgName: "app-nsg", direction: "Inbound", protocol: "TCP", port: 443 }
      },
      {
        id: "sr-rdp",
        title: "Block exposed RDP (TCP 3389)",
        description: "Ensure inbound TCP 3389 evaluates to Deny on app-nsg.",
        hint: "Delete the temp-rdp-any Allow rule (priority 100) on app-nsg.",
        points: 50,
        ruleType: "traffic-denied",
        params: { nsgName: "app-nsg", direction: "Inbound", protocol: "TCP", port: 3389 }
      }
    ]
  },
  {
    id: "fix-exposed-db",
    slug: "fix-exposed-db",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Break & Fix: Exposed Database Tier (SQL 1433 & SSH 22)",
    subtitle:
      "Security audit found db-nsg exposing SQL Server port 1433 and SSH port 22 directly to the Internet. Harden db-nsg immediately.",
    difficulty: "Intermediate",
    estimatedMinutes: 15,
    defaultMode: "break-fix",
    availableModes: ["break-fix"],
    presetId: "broken-exposed-db",
    objectives: [
      "Audit db-nsg attached to db-subnet.",
      "Ensure inbound SQL TCP 1433 is denied from external sources.",
      "Ensure inbound SSH TCP 22 is denied from external sources."
    ],
    scenario:
      "Defender for Cloud raised a High severity alert: sql-vm-01 inside db-subnet is reachable on TCP 1433 and TCP 22 from '*'. Remediate db-nsg immediately.",
    prerequisites: ["Reviewed Database Security (Module 11) and NSG rule evaluation (Module 04)."],
    solutionSummary:
      "Remove exposed-sql-1433 (priority 100) and exposed-ssh-22 (priority 110) from db-nsg so default DenyAllInBound protects sql-vm-01.",
    skills: ["Database Hardening", "NSG Auditing", "Least Privilege"],
    tasks: [
      {
        id: "db-sql",
        title: "Close exposed SQL port (TCP 1433)",
        description: "Ensure inbound TCP 1433 evaluates to Deny on db-nsg.",
        hint: "Select db-nsg and delete exposed-sql-1433 (priority 100) or add a higher-priority Deny rule.",
        points: 50,
        ruleType: "traffic-denied",
        params: { nsgName: "db-nsg", direction: "Inbound", protocol: "TCP", port: 1433 }
      },
      {
        id: "db-ssh",
        title: "Close exposed SSH port (TCP 22)",
        description: "Ensure inbound TCP 22 evaluates to Deny on db-nsg.",
        hint: "Select db-nsg and delete exposed-ssh-22 (priority 110).",
        points: 50,
        ruleType: "traffic-denied",
        params: { nsgName: "db-nsg", direction: "Inbound", protocol: "TCP", port: 22 }
      }
    ]
  }
];
