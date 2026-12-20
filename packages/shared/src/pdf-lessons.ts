import type { LessonDefinition } from "./types.js";

const EMPTY_VNET = {
  showVnet: false,
  showWebSubnet: false,
  showDbSubnet: false,
  showCidrBreakdown: false,
  showNsg: false,
  showTrafficAllowed: false,
  showTrafficDenied: false
};

export const PDF_LESSONS: LessonDefinition[] = [
  {
    id: "azure-fundamentals-core",
    slug: "azure-fundamentals-core",
    courseSlug: "az-104",
    moduleSlug: "azure-fundamentals",
    title: "Azure Fundamentals, Shared Responsibility & SLAs",
    subtitle:
      "Master IaaS/PaaS/SaaS, deployment models, shared responsibility, region pairs, resource hierarchy, ARM control vs data plane, and RPO/RTO/SLA math.",
    estimatedMinutes: 16,
    difficulty: "Beginner",
    whyItMatters:
      "Every architecture decision in Azure starts with choosing the right service model, region, SLA target, and governance boundary. Strong fundamentals prevent costly rework later.",
    realWorldScenario:
      "A payroll app uses App Service (PaaS) for its web frontend, Azure SQL (PaaS) for data, Azure Data Factory for batch jobs, and a Windows VM (IaaS) only for one legacy component requiring OS-level installs.",
    commonMistakes: [
      "Assuming 'Contributor' on a Storage Account allows reading blobs — Contributor is control-plane only; reading blobs requires a data-plane role like Storage Blob Data Reader.",
      "Confusing Hybrid (on-prem + cloud) with Multi-cloud (two or more public clouds like Azure + AWS).",
      "Forgetting composite SLAs multiply for services in series (e.g., 99.95% × 99.99% ≈ 99.94%).",
      "Assuming Availability Sets protect against a full datacenter outage — only Availability Zones do."
    ],
    relatedGlossaryIds: ["resource-group", "rbac"],
    steps: [
      {
        id: 1,
        title: "Service Models (IaaS · PaaS · SaaS)",
        subtitle: "More control means more operational responsibility.",
        explanation:
          "Cloud computing shifts IT from CapEx (upfront hardware) to OpEx (pay-as-you-go). NIST characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, and measured service. Choose the most managed model that meets requirements.",
        keyTakeaway: "IaaS: you patch OS (VMs). PaaS: you manage code & data (App Service, Azure SQL). SaaS: you manage users & settings (M365).",
        highlight: "models",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Cloud Service Models · Responsibility Shift",
          flowLabel: "Less operational effort →",
          nodes: [
            { id: "iaas", label: "IaaS (Azure VMs)", sublabel: "You manage OS, patches, runtime, app, data", tone: "amber", badge: "Max Control" },
            { id: "paas", label: "PaaS (App Service / SQL)", sublabel: "Microsoft patches OS & runtime; you own code", tone: "blue", badge: "Balanced" },
            { id: "saas", label: "SaaS (Microsoft 365)", sublabel: "You manage users, access & data only", tone: "emerald", badge: "Least Ops" }
          ],
          footerNote: "6 Rs migration: Rehost (VM), Replatform (Azure SQL), Refactor (PaaS/containers), Repurchase (SaaS), Retire, Retain."
        }
      },
      {
        id: 2,
        title: "Shared Responsibility & ARM Planes",
        subtitle: "Control plane creates resources; data plane accesses contents.",
        explanation:
          "In every cloud model, your data, accounts, identities, and endpoint devices remain your responsibility. Every portal/CLI/Terraform request flows through Azure Resource Manager (ARM), which handles Entra ID auth, RBAC, Policy, and locks.",
        keyTakeaway: "Most cloud breaches happen on the customer side: public blobs, over-permissive RBAC, missing MFA, or open RDP/SSH (0.0.0.0/0).",
        highlight: "arm",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Azure Resource Manager · Request Pipeline",
          flowLabel: "Every tool uses the same API →",
          nodes: [
            { id: "req", label: "Portal / CLI / Bicep / TF", sublabel: "Idempotent declarative requests", tone: "slate", badge: "Client" },
            { id: "arm", label: "ARM Control Plane", sublabel: "AuthN + RBAC + Policy + Locks", tone: "blue", badge: "Gate" },
            { id: "dp", label: "Data Plane Access", sublabel: "Blob reads, SQL queries, KV secrets", tone: "cyan", badge: "Separate Role" }
          ],
          footerNote: "Activity Log records control-plane operations (90 days in portal)."
        }
      },
      {
        id: 3,
        title: "Regions, Pairs, SLAs & RPO/RTO",
        subtitle: "Design resiliency against host, zone, and region failures.",
        explanation:
          "Single VM (Premium SSD): 99.9% (~43.8 min/mo). Availability Set: 99.95% (~21.9 min/mo, rack failures). Availability Zones: 99.99% (~4.4 min/mo, full DC outage). Region pairs (e.g., Central India ↔ South India) sequence updates and prioritize DR.",
        keyTakeaway: "RPO = max acceptable data loss (time). RTO = max time to restore service.",
        highlight: "sla",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Resiliency & SLA Tiers",
          flowLabel: "Increasing fault isolation →",
          nodes: [
            { id: "avset", label: "Availability Set (99.95%)", sublabel: "Fault & update domains in 1 DC", tone: "amber", badge: "Rack HA" },
            { id: "az1", label: "Availability Zones (99.99%)", sublabel: "3 physically separate DCs", tone: "emerald", badge: "Zone HA" },
            { id: "pair", label: "Region Pair (DR)", sublabel: "Central India ↔ South India", tone: "blue", badge: "Region DR" }
          ],
          footerNote: "Cost tools: Pricing Calculator (estimate), TCO Calculator (on-prem vs Azure), Cost Management (budgets & alerts)."
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "fund-q1",
        question: "A user has Contributor on a Storage Account but receives AuthorizationFailed when reading blobs. Why?",
        options: [
          "Storage accounts require Owner to read blobs",
          "Contributor is a control-plane role; reading blobs requires a data-plane role like Storage Blob Data Reader",
          "The storage account needs a CanNotDelete lock",
          "They must switch from Entra ID to AD DS"
        ],
        correctIndex: 1,
        explanation: "Control-plane RBAC (Contributor) manages the account itself. Data-plane access requires a data role (Storage Blob Data Reader) or SAS/keys."
      },
      {
        id: "fund-q2",
        question: "An App Service (99.95% SLA) depends in series on Azure SQL (99.99% SLA). What is the approximate composite SLA?",
        options: ["99.99%", "99.95%", "99.94%", "99.90%"],
        correctIndex: 2,
        explanation: "Composite SLAs multiply: 0.9995 × 0.9999 = 0.9994 (99.94%)."
      }
    ]
  },
  {
    id: "entra-conditional-access-pim",
    slug: "entra-conditional-access-pim",
    courseSlug: "az-104",
    moduleSlug: "identity-governance",
    title: "Conditional Access, MFA, PIM & Managed Identities",
    subtitle:
      "Go beyond basic RBAC: compare Entra ID vs AD DS, enforce phishing-resistant MFA, design Conditional Access policies, enable JIT access with PIM, and eliminate expiring secrets.",
    estimatedMinutes: 15,
    difficulty: "Intermediate",
    whyItMatters:
      "Identity is the new perimeter. Eliminating standing admin access, legacy authentication, and hardcoded service principal secrets shuts down the vast majority of cloud compromises.",
    realWorldScenario:
      "An Azure Data Factory pipeline failed overnight because a service principal secret expired. Switching to a system-assigned Managed Identity eliminated secret rotation permanently.",
    commonMistakes: [
      "Leaving Security Defaults enabled while trying to configure Conditional Access (you cannot use both simultaneously).",
      "Forgetting to exclude two monitored cloud-only break-glass emergency accounts from every Conditional Access policy.",
      "Assuming Entra ID Global Admin automatically has Azure subscription access (it must explicitly elevate to User Access Admin).",
      "Granting Helpdesk users Global Admin instead of Helpdesk Administrator / Authentication Administrator."
    ],
    relatedGlossaryIds: ["rbac"],
    steps: [
      {
        id: 1,
        title: "Entra ID vs AD DS & Hybrid Sync",
        subtitle: "Modern cloud protocols vs legacy domain controllers.",
        explanation:
          "AD DS uses Kerberos/NTLM/LDAP with Forests, OUs, and GPOs. Entra ID is flat cloud SaaS using OAuth 2.0, OpenID Connect, and SAML. Entra Connect / Cloud Sync synchronizes identities using Password Hash Sync (recommended), Pass-through Auth, or Federation.",
        keyTakeaway: "Choose Password Hash Sync by default — simplest, survives on-prem outages, and enables leaked-credential detection.",
        highlight: "hybrid",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Hybrid Identity · Licensing Tiers",
          nodes: [
            { id: "adds", label: "On-Prem AD DS", sublabel: "Kerberos · NTLM · LDAP · GPO", tone: "slate", badge: "Legacy" },
            { id: "sync", label: "Password Hash Sync", sublabel: "Entra Connect / Cloud Sync", tone: "cyan", badge: "Recommended" },
            { id: "entra", label: "Entra ID (Free / P1 / P2)", sublabel: "OAuth 2.0 · OIDC · SAML", tone: "blue", badge: "Cloud SaaS" }
          ],
          footerNote: "P1 adds Conditional Access & Dynamic Groups. P2 adds PIM, Identity Protection & Access Reviews."
        }
      },
      {
        id: 2,
        title: "MFA Strength & Conditional Access",
        subtitle: "An if–then policy engine evaluated on every sign-in.",
        explanation:
          "MFA strength order: FIDO2/Passkeys/WHfB (phishing-resistant) → Authenticator number matching → OATH TOTP → SMS/Voice (weakest). Always deploy new Conditional Access policies in Report-only mode first and verify impact with What If.",
        keyTakeaway: "Block legacy auth (POP/IMAP/SMTP basic auth) because it cannot enforce MFA and invites password-spray attacks.",
        highlight: "ca",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Conditional Access Engine · Sign-in Evaluation",
          flowLabel: "IF assignments & conditions → THEN controls",
          nodes: [
            { id: "if", label: "IF Signal Matches", sublabel: "User, app, location, device, risk", tone: "amber", badge: "Conditions" },
            { id: "then", label: "THEN Grant / Block", sublabel: "Require phishing-resistant MFA", tone: "blue", badge: "Policy" },
            { id: "bg", label: "Break-Glass Excluded", sublabel: "2 cloud-only FIDO2 accounts", tone: "emerald", badge: "Safety" }
          ],
          footerNote: "Multiple CA policies combine: ALL grant controls must be met, and ANY Block wins."
        }
      },
      {
        id: 3,
        title: "PIM (JIT) & Managed Identities",
        subtitle: "Zero standing admin access and zero stored secrets.",
        explanation:
          "PIM (P2) turns permanent Owner/Global Admin into Eligible assignments activated for a few hours with MFA, justification, ticket number, and approval. For apps, System-assigned MI dies with one resource; User-assigned MI is standalone and shared.",
        keyTakeaway: "RBAC controls what a role can do; PIM controls when and for how long someone holds it.",
        highlight: "pim",
        cliExample: "az vm identity assign -g rg-app -n vm-app-01\naz role assignment create --assignee <principalId> --role \"Key Vault Secrets User\" --scope <keyVaultId>",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Zero Standing Privilege & Workload Identity",
          nodes: [
            { id: "pim_elig", label: "Eligible (PIM)", sublabel: "Activate 4h w/ MFA + ticket", tone: "cyan", badge: "JIT" },
            { id: "mi_sys", label: "System-Assigned MI", sublabel: "Tied to 1 resource lifecycle", tone: "emerald", badge: "No Secrets" },
            { id: "wif", label: "Workload Identity Fed.", sublabel: "GitHub Actions / DevOps OIDC", tone: "blue", badge: "CI/CD" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "iam-q1",
        question: "Which mode should you always use first when rolling out a new Conditional Access policy in production?",
        options: ["Enabled immediately for all users", "Report-only mode", "Disabled with legacy MFA", "Security Defaults"],
        correctIndex: 1,
        explanation: "Report-only mode logs which sign-ins would be affected without blocking anyone, allowing safe validation before enforcement."
      }
    ]
  },
  {
    id: "azure-update-manager-patching",
    slug: "azure-update-manager-patching",
    courseSlug: "az-104",
    moduleSlug: "compute",
    title: "VM Provisioning, Sizing, Patching & Cost Optimization",
    subtitle:
      "Master VM states, sizing families (B/D/E/F/L/M/N), Update Manager waves, troubleshooting tools, and Reserved/Savings/Spot/Hybrid Benefit.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "Operating VMs reliably at scale requires right-sizing based on metrics, automating patch waves with minimal downtime, and eliminating idle compute waste.",
    realWorldScenario:
      "A payroll batch VM (D8s_v5) ran at 12% CPU and 90% memory at month-end. Switching to E4s_v5 kept the same RAM, cut vCPU cost, and eliminated memory pressure.",
    commonMistakes: [
      "Shutting down a VM from inside the OS (`Stopped`) instead of deallocating via portal/CLI — compute stays billed until `Stopped (deallocated)`.",
      "Using B-series burstable VMs for steady high-CPU production workloads (CPU credits run out and performance throttles).",
      "Adding an existing VM into an Availability Set later (must recreate from disks).",
      "Using Spot VMs for stateful production databases (Spot can be evicted at any time)."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "VM States & Sizing Families",
        subtitle: "Read size names like Standard_D4s_v5 effortlessly.",
        explanation:
          "D = family (general purpose), 4 = vCPUs, s = supports Premium SSD, v5 = generation. Families: B (burstable), D (general), E (memory), F (compute), L (local NVMe storage), M (SAP HANA), N (GPU). Always deallocate dev VMs to stop compute billing.",
        keyTakeaway: "Stopped (OS) still bills compute. Stopped (deallocated) releases hardware and stops compute billing (disks remain billed).",
        highlight: "sizing",
        cliExample: "az vm deallocate -g rg-payroll-dev -n vm-dev-01",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "VM Compute Families & Power States",
          nodes: [
            { id: "cpu", label: "B / D / F Series", sublabel: "Burstable · General · Compute", tone: "blue", badge: "App/Web" },
            { id: "mem", label: "E / M / L / N Series", sublabel: "Memory · HANA · NVMe · GPU", tone: "cyan", badge: "Specialized" },
            { id: "dealloc", label: "Stopped (deallocated)", sublabel: "Compute $0 · disks billed", tone: "emerald", badge: "Save Cost" }
          ]
        }
      },
      {
        id: 2,
        title: "Azure Update Manager Waves",
        subtitle: "Patch 200+ Azure & Arc servers safely with maintenance windows.",
        explanation:
          "Tag VMs into waves (`patchgroup=wave1` non-prod, `wave2` prod). Attach dynamic scopes to Maintenance Configurations, run pre/post runbooks (snapshot + service validation), and set patch orchestration to Customer Managed Schedules.",
        keyTakeaway: "Assess → CAB Change Request → Snapshot → Patch Wave 1 (Dev) → Validate → Patch Wave 2 (Prod) → Report compliance.",
        highlight: "patching",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Enterprise Patching Workflow · Update Manager",
          flowLabel: "Wave-based zero-surprise patching →",
          nodes: [
            { id: "wave1", label: "Wave 1 (Non-Prod)", sublabel: "Dynamic scope tag: patchgroup=wave1", tone: "cyan", badge: "2nd Thu" },
            { id: "prepost", label: "Pre / Post Runbooks", sublabel: "Stop app, snapshot, health check", tone: "amber", badge: "Automated" },
            { id: "wave2", label: "Wave 2 (Prod)", sublabel: "After Wave 1 validation passes", tone: "emerald", badge: "Weekend" }
          ],
          footerNote: "Query fleet patch compliance at scale with Azure Resource Graph (patchassessmentresources)."
        }
      },
      {
        id: 3,
        title: "Troubleshooting & Cost Options",
        subtitle: "Use Run Command, Boot Diagnostics, and commitment discounts.",
        explanation:
          "Can't RDP/SSH? Check NSG, IP flow verify, Bastion, Boot diagnostics, Serial console, or Run Command. Cost savings: Reserved Instances (~70% off, 1/3 yr family/region), Savings Plan (flexible hourly spend), Spot VMs (up to ~90%, interruptible), Azure Hybrid Benefit.",
        keyTakeaway: "Redeploy moves a VM to a healthy host in the same region and wipes its temporary disk.",
        highlight: "cost",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "VM Cost Optimization & Rescue Toolkit",
          nodes: [
            { id: "ri", label: "Reserved Instances", sublabel: "Up to ~70% · steady 24×7 VMs", tone: "emerald", badge: "1/3 Year" },
            { id: "sp_plan", label: "Savings Plan", sublabel: "Hourly spend across sizes/regions", tone: "blue", badge: "Flexible" },
            { id: "spot", label: "Spot VMs", sublabel: "Up to ~90% · batch/CI only", tone: "amber", badge: "Evictable" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "comp-q1",
        question: "What is the key billing difference between 'Stopped' and 'Stopped (deallocated)'?",
        options: [
          "There is no billing difference",
          "Stopped still bills compute hardware; Stopped (deallocated) stops compute billing (disks remain billed)",
          "Stopped deletes the OS disk",
          "Deallocated removes the VM from its Resource Group"
        ],
        correctIndex: 1,
        explanation: "Deallocating releases the underlying compute hardware, stopping compute charges while preserving disks."
      }
    ]
  },
  {
    id: "azure-hub-spoke-endpoints",
    slug: "azure-hub-spoke-endpoints",
    courseSlug: "az-104",
    moduleSlug: "virtual-networking",
    title: "Hub-Spoke, Peering, UDRs, Private Link & Load Balancing",
    subtitle:
      "Design enterprise Azure networking: special subnets, non-transitive peering, route precedence, Private vs Service Endpoints, VPN vs ExpressRoute, and L4/L7 load balancers.",
    estimatedMinutes: 16,
    difficulty: "Intermediate",
    whyItMatters:
      "Real production architectures rarely stop at a single VNet. Connecting spokes securely, forcing egress through a firewall, and choosing the right load balancer are core AZ-104 and interview skills.",
    realWorldScenario:
      "After adding a Private Endpoint to Azure SQL, on-prem users still failed to connect because DNS returned the public IP. Adding a conditional forwarder to the Azure DNS Private Resolver inbound IP fixed it immediately.",
    commonMistakes: [
      "Assuming VNet peering is transitive (A↔B and B↔C does NOT let A reach C without a hub Firewall/NVA + UDRs or Virtual WAN).",
      "Misnaming special subnets — must be exact: GatewaySubnet, AzureBastionSubnet (/26+), AzureFirewallSubnet (/26).",
      "Forgetting to link the privatelink Private DNS zone to every VNet that needs name resolution.",
      "Exposing port 3389/22 directly to 0.0.0.0/0 instead of using Azure Bastion."
    ],
    relatedGlossaryIds: ["vnet", "nsg"],
    labId: "hub-spoke-network",
    steps: [
      {
        id: 1,
        title: "Hub-Spoke & Non-Transitive Peering",
        subtitle: "Peering must be created in both directions and never overlaps.",
        explanation:
          "VNet peering connects VNets over Microsoft's backbone at low latency. In Hub-Spoke, enable 'Allow gateway transit' on the hub and 'Use remote gateways' on each spoke so spokes share the hub's VPN/ExpressRoute gateway.",
        keyTakeaway: "Route selection: longest prefix match wins first; if equal, UDR beats BGP beats system route.",
        highlight: "hub-spoke",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Enterprise Hub-Spoke Topology",
          flowLabel: "Non-transitive peering — Firewall/NVA inspects spoke↔spoke",
          nodes: [
            { id: "hub", label: "Hub VNet (10.10.0.0/16)", sublabel: "Firewall · Bastion · VPN Gateway", tone: "blue", badge: "Transit" },
            { id: "spoke1", label: "Spoke 1 (Payroll)", sublabel: "Use remote gateways enabled", tone: "cyan", badge: "10.20.0.0/16" },
            { id: "spoke2", label: "Spoke 2 (App)", sublabel: "UDR 0.0.0.0/0 → Hub Firewall", tone: "emerald", badge: "10.30.0.0/16" }
          ]
        }
      },
      {
        id: 2,
        title: "Private Endpoints vs Service Endpoints",
        subtitle: "Lock down PaaS data services against exfiltration.",
        explanation:
          "A Private Endpoint puts a NIC with a private IP inside your subnet mapping to one specific PaaS resource (reachable from on-prem and peered VNets; requires privatelink DNS zone). Service Endpoints keep the public IP restricted by subnet ACLs.",
        keyTakeaway: "After creating a Private Endpoint for SQL or Storage, disable public network access on the resource.",
        highlight: "endpoints",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "PaaS Network Isolation & DNS",
          nodes: [
            { id: "pe", label: "Private Endpoint", sublabel: "Private IP · 1 resource · on-prem OK", tone: "emerald", badge: "Prod Best" },
            { id: "se", label: "Service Endpoint", sublabel: "Public IP · subnet firewall only", tone: "amber", badge: "Simple/Free" },
            { id: "dns", label: "Private DNS Resolver", sublabel: "168.63.129.16 · privatelink zones", tone: "blue", badge: "DNS Fix" }
          ]
        }
      },
      {
        id: 3,
        title: "Choosing a Load Balancer",
        subtitle: "Web (HTTP) vs Non-HTTP, Regional vs Global.",
        explanation:
          "Quick rule: Web (HTTP/S)? Global → Front Door (L7 + CDN + WAF). Regional → Application Gateway (L7 path routing + TLS + WAF). Non-HTTP? Global → Traffic Manager (DNS failover). Regional → Azure Load Balancer (L4 TCP/UDP).",
        keyTakeaway: "Troubleshooting order: DNS → Effective Route → NSG (IP flow verify) → Firewall → Listening Port/OS Firewall → App/Auth.",
        highlight: "lb",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Traffic Distribution Decision Matrix",
          nodes: [
            { id: "lb", label: "Load Balancer (L4)", sublabel: "Regional TCP/UDP · VM/VMSS", tone: "slate", badge: "No WAF" },
            { id: "appgw", label: "Application Gateway (L7)", sublabel: "Regional HTTP/S · Path + TLS", tone: "cyan", badge: "WAF" },
            { id: "fd", label: "Front Door (L7 Global)", sublabel: "Global CDN + fast failover", tone: "blue", badge: "Global WAF" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "net2-q1",
        question: "VNet A is peered with Hub, and Hub is peered with VNet B. Can VNet A talk directly to VNet B by default?",
        options: [
          "Yes, peering is transitive",
          "No, VNet peering is non-transitive without a hub NVA/Firewall + UDRs or Virtual WAN",
          "Yes, if both use /16 CIDRs",
          "Only over UDP"
        ],
        correctIndex: 1,
        explanation: "VNet peering is non-transitive. You need a router/firewall in the hub with UDRs, Virtual WAN, or direct peering between A and B."
      }
    ]
  },
  {
    id: "azure-backup-and-asr",
    slug: "azure-backup-and-asr",
    courseSlug: "az-104",
    moduleSlug: "backup-dr",
    title: "Backup vs Disaster Recovery, Vaults & Azure Site Recovery",
    subtitle:
      "Design resilient protection with 3-2-1-1-0, Recovery Services Vault vs Backup Vault, immutable vaults, Multi-User Authorization, ASR failover lifecycles, and DR patterns.",
    estimatedMinutes: 13,
    difficulty: "Intermediate",
    whyItMatters:
      "Replication copies deletions and ransomware too — true resilience pairs point-in-time backups (Azure Backup) with continuous cross-region failover (Azure Site Recovery).",
    realWorldScenario:
      "Quarterly payroll DR drill: test failover spins up SQL → App → Web VMs in South India inside an isolated VNet with zero impact on Central India production, measuring actual RTO.",
    commonMistakes: [
      "Thinking replication is a backup (it replicates corruption and accidental deletes immediately).",
      "Trying to back up a Central India VM directly into a South India vault (the vault must be in the same region; use GRS + Cross Region Restore).",
      "Forgetting to set vault storage redundancy before protecting the first item (cannot be changed afterward).",
      "Never testing restores or test failovers before a real incident."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "3-2-1-1-0 & Vault Selection",
        subtitle: "Recovery Services Vault vs Backup Vault.",
        explanation:
          "3 copies, 2 media types, 1 off-site, 1 immutable copy, 0 restore test errors. Recovery Services Vault protects VMs, SQL in VMs, Azure Files, MARS, and hosts ASR. Backup Vault protects Disks, Blobs, PostgreSQL, AKS, and ADLS.",
        keyTakeaway: "Always configure vault redundancy (LRS/ZRS/GRS) BEFORE protecting the first item.",
        highlight: "vaults",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Backup Security & Vault Architecture",
          nodes: [
            { id: "vault", label: "Recovery Services Vault", sublabel: "VMs · SQL in VM · Files · ASR", tone: "blue", badge: "Same Region" },
            { id: "bvault", label: "Backup Vault", sublabel: "Disks · Blobs · Postgres · AKS", tone: "cyan", badge: "Modern" },
            { id: "mua", label: "Immutable + MUA", sublabel: "Resource Guard blocks tampering", tone: "emerald", badge: "Ransomware" }
          ]
        }
      },
      {
        id: 2,
        title: "Azure Site Recovery (ASR) Lifecycle",
        subtitle: "Continuous replication with safe test failovers.",
        explanation:
          "Enable replication → Initial sync → Continuous replication (~5 min crash-consistent) → Test failover (isolated VNet, prod untouched) → Real failover → Commit → Re-protect (reverse replication) → Failback.",
        keyTakeaway: "DR patterns by RTO/cost: Backup & restore (hrs–days) → Pilot light (mins–hrs) → Active-passive (mins) → Active-active (near zero).",
        highlight: "asr",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "ASR Failover Orchestration",
          flowLabel: "Test → Failover → Commit → Re-protect → Failback",
          nodes: [
            { id: "rep", label: "Continuous Replication", sublabel: "Central India → South India", tone: "cyan", badge: "RPO ~5m" },
            { id: "testfo", label: "Test Failover", sublabel: "Isolated VNet · 0 prod impact", tone: "emerald", badge: "Quarterly" },
            { id: "commit", label: "Commit & Re-protect", sublabel: "Lock point & replicate back", tone: "amber", badge: "Post-Failover" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "dr-q1",
        question: "After executing a real failover in Azure Site Recovery, what step starts reverse replication back to the primary region?",
        options: ["Delete the vault", "Commit, then Re-protect", "Switch to LRS", "Disable soft delete"],
        correctIndex: 1,
        explanation: "After validating the failed-over app, you Commit the recovery point and Re-protect the VMs to begin reverse replication before failback."
      }
    ]
  },
  {
    id: "azure-kql-and-monitoring",
    slug: "azure-kql-and-monitoring",
    courseSlug: "az-104",
    moduleSlug: "monitoring-maintenance",
    title: "Log Analytics, KQL Queries, AMA/DCR & Alerts",
    subtitle:
      "Write real production KQL queries, replace legacy MMA with AMA + DCR, suppress alerts during patching with alert processing rules, and distinguish Service vs Resource Health.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "When production degrades at 2 AM, knowing how to query Heartbeat/AzureActivity/SigninLogs in KQL and correlate Service Health saves hours of guesswork.",
    realWorldScenario:
      "Log Analytics spend jumped 3× overnight. Running `Usage | summarize sum(Quantity) by DataType` revealed verbose AzureDiagnostics from one ADF pipeline; trimming categories dropped cost immediately.",
    commonMistakes: [
      "Collecting all verbose logs with no DCR filtering or Basic Logs plan, causing runaway ingestion costs.",
      "Forgetting to create an Alert Processing Rule to suppress notifications during scheduled patch windows.",
      "Confusing Service Health (regional incidents affecting your subscriptions) with Resource Health (single resource status)."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "Essential KQL & AMA/DCR",
        subtitle: "Pipe tables through where, project, summarize, order by, bin().",
        explanation:
          "Azure Monitor Agent (AMA) replaced legacy MMA/OMS (retired Aug 2024). A Data Collection Rule (DCR) defines exactly which counters/events to collect, any KQL transformations to drop columns before ingestion, and the target workspace.",
        keyTakeaway: "Use DCR filtering and Basic Logs plan for verbose tables to control Log Analytics costs.",
        highlight: "kql",
        cliExample: "Heartbeat | summarize LastSeen = max(TimeGenerated) by Computer | where LastSeen < ago(15m)",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Modern Collection · AMA + Data Collection Rule",
          flowLabel: "Filter before ingestion to save cost →",
          nodes: [
            { id: "ama", label: "Azure Monitor Agent", sublabel: "Windows, Linux & Arc servers", tone: "cyan", badge: "Replaces MMA" },
            { id: "dcr", label: "Data Collection Rule", sublabel: "XPath filters + KQL transform", tone: "amber", badge: "Cost Control" },
            { id: "law", label: "Log Analytics (KQL)", sublabel: "Heartbeat · Perf · AzureActivity", tone: "blue", badge: "Query" }
          ]
        }
      },
      {
        id: 2,
        title: "Alert Processing & Health Scopes",
        subtitle: "Action Groups notify; Alert Processing Rules suppress.",
        explanation:
          "Alert types: Metric, Log search, Activity log, Service Health, Resource Health, Smart detection. When an app goes down, check Service Health (region/service outage) → Resource Health (single resource platform vs user fault) → logs/Activity Log.",
        keyTakeaway: "Use Alert Processing Rules to silence VM alerts during scheduled maintenance windows.",
        highlight: "health",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Incident Triage · Health Scopes",
          nodes: [
            { id: "status", label: "Azure Status Page", sublabel: "Global public outages", tone: "slate", badge: "Public" },
            { id: "svc_h", label: "Service Health", sublabel: "Your subscriptions & regions", tone: "amber", badge: "Regional" },
            { id: "res_h", label: "Resource Health", sublabel: "Single VM/DB platform vs user", tone: "emerald", badge: "Specific" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "kql-q1",
        question: "How do you temporarily silence alert notifications for VMs undergoing a scheduled patching window?",
        options: [
          "Delete the alert rules",
          "Create an Alert Processing Rule scoped to those resources for the maintenance window",
          "Remove the Action Group email addresses manually",
          "Disable Azure Monitor Agent"
        ],
        correctIndex: 1,
        explanation: "Alert Processing Rules suppress notifications cleanly on a schedule without altering underlying alert definitions."
      }
    ]
  },
  {
    id: "azure-defender-keyvault-finops",
    slug: "azure-defender-keyvault-finops",
    courseSlug: "az-104",
    moduleSlug: "security-governance-cost",
    title: "Defender for Cloud, Policy Effects, Key Vault & FinOps",
    subtitle:
      "Master CSPM vs CWP, Azure Policy effects, lock gotchas, Key Vault RBAC/purge protection, and the FinOps Inform → Optimize → Operate cycle.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "Governance keeps growing estates secure, compliant, and cost-efficient automatically instead of relying on manual checklists.",
    realWorldScenario:
      "A monthly cost review using Azure Resource Graph uncovered 40 unattached disks and 12 unused public IPs, plus dev VMs running 24×7. Cleaning them up and scheduling 8 PM–8 AM shutdowns cut spend noticeably.",
    commonMistakes: [
      "Assuming a ReadOnly lock blocks blob deletion in a Storage Account — locks act on the control plane only (it DOES block listing keys, which breaks apps!).",
      "Using Key Vault Access Policies (legacy) instead of Azure RBAC.",
      "Confusing Defender for Cloud (posture & workload protection) with Microsoft Sentinel (SIEM/SOAR correlation)."
    ],
    relatedGlossaryIds: ["rbac", "resource-group"],
    steps: [
      {
        id: 1,
        title: "Policy Effects & Lock Gotchas",
        subtitle: "RBAC = Who · Policy = What · Locks = Safety catch.",
        explanation:
          "Key Policy effects: Deny (block), Audit (flag non-compliant), Append/Modify (auto-tag), AuditIfNotExists, DeployIfNotExists (auto-deploy AMA/diagnostics/backup via MI), DenyAction. Remember: Tags are NOT inherited automatically — use Modify Policy.",
        keyTakeaway: "Use Enforcement mode = DoNotEnforce to test a Deny policy safely before blocking deployments.",
        highlight: "policy",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Security & Governance Triad",
          nodes: [
            { id: "pol", label: "Azure Policy", sublabel: "Audit, Deny, Modify, DINE", tone: "blue", badge: "What" },
            { id: "lock", label: "Resource Locks", sublabel: "CanNotDelete / ReadOnly (CP)", tone: "amber", badge: "Safety" },
            { id: "kv", label: "Azure Key Vault", sublabel: "RBAC · Soft Delete · Purge Prot.", tone: "emerald", badge: "Secrets" }
          ]
        }
      },
      {
        id: 2,
        title: "Defender for Cloud & FinOps",
        subtitle: "Improve Secure Score and track unit cost.",
        explanation:
          "Defender CSPM tracks Secure Score and attack paths; CWP detects threats per workload. FinOps cycle: Inform (tags, Cost Analysis) → Optimize (right-sizing, RI/Savings Plan, delete orphans, lifecycle tiers) → Operate (budgets at 50/80/100%, alerts).",
        keyTakeaway: "Always delete orphaned disks, unused public IPs, and unattached NICs during monthly FinOps reviews.",
        highlight: "finops",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "FinOps Continuous Cycle",
          flowLabel: "Inform → Optimize → Operate",
          nodes: [
            { id: "inform", label: "Inform", sublabel: "Tags · Cost Analysis · Resource Graph", tone: "cyan", badge: "Visibility" },
            { id: "opt", label: "Optimize", sublabel: "RI · Hybrid Benefit · Lifecycle", tone: "emerald", badge: "Savings" },
            { id: "oper", label: "Operate", sublabel: "Budgets 50/80/100% · Advisor", tone: "blue", badge: "Governance" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "gov-q1",
        question: "Are tags applied to a Resource Group automatically inherited by resources inside it?",
        options: [
          "Yes, always inherited",
          "No — use an Azure Policy with the Modify effect to inherit tags from the RG",
          "Only on Virtual Machines",
          "Only if a CanNotDelete lock exists"
        ],
        correctIndex: 1,
        explanation: "Tags are not inherited automatically. Use built-in 'Inherit a tag from the resource group' (Modify) Policy with a remediation task."
      }
    ]
  },
  {
    id: "azure-iac-bicep-terraform",
    slug: "azure-iac-bicep-terraform",
    courseSlug: "az-104",
    moduleSlug: "automation-iac",
    title: "PowerShell, Azure CLI, Bicep, Terraform & Runbooks",
    subtitle:
      "Automate cloud infrastructure repeatably: Az PowerShell vs CLI JMESPath, ARM Incremental vs Complete, Bicep vs Terraform state locking, and Automation Runbooks.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "Clicking in the portal doesn't scale across environments. Versioned IaC with PR reviews, what-if/plan checks, and managed-identity runbooks turns manual ops into auditable engineering.",
    realWorldScenario:
      "A Terraform plan flagged an unexpected 'destroy and recreate' on a prod VM due to an admin_password variable change. Catching it in PR review and adding `ignore_changes` prevented an outage.",
    commonMistakes: [
      "Deploying ARM templates in Complete mode by accident (deletes every resource in the RG not listed in the template!).",
      "Committing Terraform `.tfstate` files or secrets to Git instead of using Azure Storage remote backend with blob lease locking.",
      "Using deprecated Run As accounts in Azure Automation instead of Managed Identity."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "ARM vs Bicep vs Terraform",
        subtitle: "Pick the right declarative IaC tool for your team.",
        explanation:
          "ARM JSON is verbose and legacy. Bicep compiles to ARM, has day-0 Azure feature support, and needs no state file. Terraform is multi-cloud (HCL), uses a state file (store remotely in Blob with locking), and excels for hybrid/multi-cloud stacks.",
        keyTakeaway: "Always preview changes first: `az deployment group what-if` (ARM/Bicep) or `terraform plan` (Terraform).",
        highlight: "iac",
        cliExample: "az deployment group what-if -g rg-payroll-dev -f main.bicep -p params.dev.bicepparam",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Infrastructure as Code Comparison",
          nodes: [
            { id: "bicep", label: "Bicep", sublabel: "Azure-only · Day-0 · no state file", tone: "blue", badge: "Azure First" },
            { id: "tf", label: "Terraform (HCL)", sublabel: "Multi-cloud · remote state locking", tone: "cyan", badge: "Multi-Cloud" },
            { id: "runbook", label: "Automation Runbooks", sublabel: "Scheduled PS 7 / Python + MI", tone: "emerald", badge: "Day-2 Ops" }
          ]
        }
      },
      {
        id: 2,
        title: "Hybrid Runbook Workers & JMESPath",
        subtitle: "Reach private networks and filter CLI output cleanly.",
        explanation:
          "Use Azure CLI `--query` (JMESPath) in Bash/pipelines and Az PowerShell (`Get-AzVM`, `Search-AzGraph`) for rich .NET object scripting. When a runbook must touch on-prem or private VNet resources, run it on a Hybrid Runbook Worker.",
        keyTakeaway: "Authenticate runbooks with Managed Identity (`Connect-AzAccount -Identity`) — Run As accounts were retired Sept 2023.",
        highlight: "cli",
        cliExample: "az vm list -d --query \"[?powerState=='VM running'].name\" -o tsv",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Automation Execution Workflow",
          flowLabel: "Git PR → Plan/What-If → Approval → Apply",
          nodes: [
            { id: "ps", label: "Az PowerShell", sublabel: "Verb-Noun · .NET objects", tone: "blue", badge: "Windows" },
            { id: "azcli", label: "Azure CLI", sublabel: "JSON · --query JMESPath", tone: "cyan", badge: "Bash/CI" },
            { id: "hrw", label: "Hybrid Worker", sublabel: "Runs inside VNet / on-prem", tone: "amber", badge: "Private" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "iac-q1",
        question: "What happens if you run an ARM deployment in Complete mode on a Resource Group containing resources not listed in the template?",
        options: [
          "They are left untouched",
          "They are deleted from the Resource Group",
          "They are moved to a backup RG",
          "They are locked ReadOnly"
        ],
        correctIndex: 1,
        explanation: "Incremental mode leaves unlisted resources alone. Complete mode deletes any resource in the RG not declared in the template."
      }
    ]
  },
  {
    id: "azure-app-service-functions-aks",
    slug: "azure-app-service-functions-aks",
    courseSlug: "az-104",
    moduleSlug: "app-platforms",
    title: "App Service, Slots, Functions & AKS Troubleshooting",
    subtitle:
      "Deploy zero-downtime web apps with staging slots, isolate outbound vs inbound traffic, pick Functions hosting plans, and debug AKS pod states.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "Choosing the most managed compute service that fits cuts patching overhead dramatically while keeping releases reversible and scalable.",
    realWorldScenario:
      "After a release, AKS pods entered CrashLoopBackOff. Running `kubectl logs --previous` exposed a missing ConfigMap env var; rolling back immediately restored service while fixing config.",
    commonMistakes: [
      "Confusing VNet integration (outbound from App Service into VNet) with Private Endpoint (inbound to App Service on private IP).",
      "Forgetting to enable Always On for Continuous WebJobs.",
      "Swapping App Service slots without marking environment-specific connection strings as slot-sticky."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "App Service Slots & Networking",
        subtitle: "Zero-downtime swaps and clear inbound/outbound paths.",
        explanation:
          "App Service Plan = compute you pay for; Web App = app running on it. Deploy to staging slot → warm up → swap with production (instant rollback!). Use Kudu (`<app>.scm.azurewebsites.net`) and Diagnose & Solve Problems for 500/503 debugging.",
        keyTakeaway: "VNet integration controls outbound traffic; Private Endpoint controls inbound traffic.",
        highlight: "appsvc",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "App Service Release & Network Architecture",
          nodes: [
            { id: "slots", label: "Staging → Prod Swap", sublabel: "Slot-sticky settings · 0 downtime", tone: "emerald", badge: "Standard+" },
            { id: "vnet_int", label: "VNet Integration", sublabel: "Outbound → SQL/Storage PE", tone: "cyan", badge: "Outbound" },
            { id: "func", label: "Azure Functions", sublabel: "Flex Consumption · triggers/bindings", tone: "blue", badge: "Serverless" }
          ]
        }
      },
      {
        id: 2,
        title: "AKS Objects & Pod Troubleshooting",
        subtitle: "Azure runs the control plane; you manage node pools & workloads.",
        explanation:
          "Use HPA to scale pods and Cluster Autoscaler to scale nodes. Common pod errors: Pending (CPU/RAM/taints/PVC), ImagePullBackOff (wrong tag or ACR not attached), CrashLoopBackOff (app crash on start — check `--previous` logs), OOMKilled (memory limit).",
        keyTakeaway: "Use App Service for a single web app; pick AKS when you need multi-service Kubernetes orchestration.",
        highlight: "aks",
        cliExample: "kubectl describe pod <pod> -n payroll\nkubectl logs <pod> -n payroll --previous\nkubectl rollout undo deployment/payroll-api -n payroll",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "AKS Troubleshooting Map",
          nodes: [
            { id: "pending", label: "Pending", sublabel: "Capacity, taints, or PVC bind", tone: "amber", badge: "Scheduler" },
            { id: "pull", label: "ImagePullBackOff", sublabel: "Tag typo or missing --attach-acr", tone: "red", badge: "Registry" },
            { id: "crash", label: "CrashLoopBackOff", sublabel: "Check logs --previous / ConfigMap", tone: "red", badge: "Runtime" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "app-q1",
        question: "What is the difference between VNet Integration and a Private Endpoint on Azure App Service?",
        options: [
          "They are identical",
          "VNet Integration is outbound (app → VNet); Private Endpoint is inbound (private IP → app)",
          "Private Endpoint only works on Free tier",
          "VNet Integration enables SSL certificates"
        ],
        correctIndex: 1,
        explanation: "VNet integration lets the app reach private resources inside a VNet. Private Endpoint exposes the app itself only on a private IP."
      }
    ]
  },
  {
    id: "azure-sql-and-adf",
    slug: "azure-sql-and-adf",
    courseSlug: "az-104",
    moduleSlug: "databases-data",
    title: "Azure SQL, Failover Groups, Tuning & Data Factory",
    subtitle:
      "Compare SQL DB vs Managed Instance vs SQL on VM, troubleshoot error codes (40615, 18456, 40613), understand TDE vs Always Encrypted, and debug ADF pipelines.",
    estimatedMinutes: 14,
    difficulty: "Intermediate",
    whyItMatters:
      "Data tiers drive uptime and performance incidents. Knowing PITR recovery, Query Store, connectivity error codes, and Self-hosted IR keeps business deadlines intact.",
    realWorldScenario:
      "01:00 'PayrollMonthEnd' ADF pipeline failed at Copy activity because the Self-hosted IR VM rebooted after patching with the service set to manual start. Restarting IR, enabling auto-start, and adding a second node for HA met the 06:00 SLA.",
    commonMistakes: [
      "Assuming TDE hides plaintext from DBAs (TDE encrypts at rest; use Always Encrypted to keep column plaintext hidden from DBAs).",
      "Running a single Self-hosted Integration Runtime node with no HA backup.",
      "Confusing Linked Service (how to connect) with Dataset (what table/folder inside that connection)."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "SQL Options, PITR & Failover Groups",
        subtitle: "Pick DB vs Managed Instance vs SQL on VM.",
        explanation:
          "SQL Database (PaaS single DB/elastic pool) suits new cloud apps. Managed Instance adds SQL Agent, cross-DB queries, and CLR. SQL on VM gives full OS control. Failover Groups provide automatic multi-DB failover with a single stable listener endpoint.",
        keyTakeaway: "Use Point-in-Time Restore (1–35 days) to recover accidentally deleted rows into a new DB without overwriting prod.",
        highlight: "sql",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Azure SQL Architecture & HA",
          nodes: [
            { id: "sqldb", label: "Azure SQL DB", sublabel: "PaaS · DTU/vCore · Serverless", tone: "blue", badge: "New Apps" },
            { id: "sqlmi", label: "Managed Instance", sublabel: "SQL Agent + cross-DB queries", tone: "cyan", badge: "Lift & Shift" },
            { id: "fog", label: "Auto-Failover Group", sublabel: "Stable listener endpoint", tone: "emerald", badge: "Region DR" }
          ]
        }
      },
      {
        id: 2,
        title: "Error Codes & Azure Data Factory",
        subtitle: "Decode 40615/18456/40613 and Self-hosted IR.",
        explanation:
          "40615 = client IP blocked by firewall. 18456 = login failed / missing DB user. 40613 = transient failover/scale (retry logic!). ADF uses Pipelines, Activities, Linked Services, Datasets, Triggers, and Azure/Self-hosted Integration Runtimes.",
        keyTakeaway: "Check ADF failures in order: Monitor error → Credentials (use MI!) → IR status → Source file → Firewall.",
        highlight: "adf",
        cliExample: "Test-NetConnection payrollsql.database.windows.net -Port 1433\nnslookup payrollsql.database.windows.net",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "ADF ETL & SQL Troubleshooting",
          nodes: [
            { id: "err40615", label: "Error 40615 / 18456", sublabel: "Firewall IP vs Login/User", tone: "amber", badge: "SQL Codes" },
            { id: "adf_ls", label: "Linked Service & Dataset", sublabel: "Connection info vs data pointer", tone: "blue", badge: "ADF Core" },
            { id: "shir", label: "Self-Hosted IR (2+ nodes)", sublabel: "On-prem & private VNet HA", tone: "emerald", badge: "Hybrid ETL" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "sql-q1",
        question: "What does Azure SQL error 40615 indicate?",
        options: [
          "The database is paused",
          "The client IP is blocked by the SQL server firewall",
          "CPU hit 100%",
          "Always Encrypted key missing"
        ],
        correctIndex: 1,
        explanation: "Error 40615 ('Cannot open server') means the client's IP is not allowed by the server firewall rules."
      }
    ]
  },
  {
    id: "azure-operations-itil-star",
    slug: "azure-operations-itil-star",
    courseSlug: "az-104",
    moduleSlug: "operations-tools",
    title: "ITIL Operations, Blameless RCA, Git & STAR Interviews",
    subtitle:
      "Connect technical Azure administration to real enterprise operations: Incident vs Problem vs Change, P1–P4 matrix, 5 Whys RCA, Git hygiene, M365 offboarding, and STAR stories.",
    estimatedMinutes: 12,
    difficulty: "Beginner",
    whyItMatters:
      "Great cloud engineers don't just configure services — they restore service fast under SLA, eliminate repeat failures through blameless RCAs, and communicate clearly during changes and interviews.",
    realWorldScenario:
      "When a production incident hits during month-end: acknowledge & set priority, check Service/Resource Health & recent changes, restore first (rollback/failover/restart), update stakeholders every 30 min, then open a Problem ticket for RCA.",
    commonMistakes: [
      "Investigating deep root cause before restoring service during a P1 outage (always restore first, investigate later).",
      "Committing `*.tfstate` or `.env` secrets to Git instead of adding them to `.gitignore`.",
      "Using `git reset` on shared branches instead of safe `git revert`."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "ITIL Practices & Priority Matrix",
        subtitle: "Incident (restore) · Problem (root cause) · Change (safe rollout).",
        explanation:
          "Priority = Impact × Urgency (High/High = P1: 15m respond / 4h resolve). SLA = customer agreement with penalties; SLO = internal target; SLI = measured metric. Change types: Standard (pre-approved), Normal (CAB), Emergency (ECAB).",
        keyTakeaway: "Always include a tested rollback plan (snapshot, slot swap, previous template) in every production change request.",
        highlight: "itil",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Enterprise Operations Loop",
          flowLabel: "Restore fast → Find root cause → Change safely",
          nodes: [
            { id: "inc", label: "Incident (P1–P4)", sublabel: "Restore service fast under SLA", tone: "red", badge: "Urgent" },
            { id: "rca", label: "Blameless RCA (5 Whys)", sublabel: "Timeline, cause, preventive fix", tone: "amber", badge: "Problem" },
            { id: "chg", label: "Change Enablement", sublabel: "Standard · Normal (CAB) · ECAB", tone: "emerald", badge: "Rollback" }
          ]
        }
      },
      {
        id: 2,
        title: "Git, M365 Offboarding & STAR Prep",
        subtitle: "Day-in-life checklist and interview storytelling.",
        explanation:
          "Git workflow: short feature branch → PR with `what-if`/`plan` → review → merge. Offboarding: block sign-in → reset password → revoke sessions → remove groups/roles/PIM → remove licences → convert mailbox. In interviews, frame answers with STAR (Situation, Task, Action, Result).",
        keyTakeaway: "Prepare 6 concrete STAR stories: P1 incident, RCA, automation script, security/governance win, Backup/DR test, and cost saving.",
        highlight: "star",
        diagramState: EMPTY_VNET,
        visualDiagram: {
          layerLabel: "Career & Daily Ops Readiness",
          nodes: [
            { id: "git", label: "Git & PR Hygiene", sublabel: "Branch → PR · never commit tfstate", tone: "blue", badge: "IaC" },
            { id: "offboard", label: "M365 Offboarding", sublabel: "Block · Revoke · Remove · Transfer", tone: "cyan", badge: "Security" },
            { id: "star", label: "STAR Framework", sublabel: "Situation · Task · Action · Result", tone: "emerald", badge: "Interview" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "ops-q1",
        question: "What is the key difference between an Incident and a Problem in ITIL?",
        options: [
          "There is no difference",
          "Incident focuses on restoring service quickly; Problem finds and permanently removes the root cause",
          "Problems are only for billing",
          "Incidents require CAB approval"
        ],
        correctIndex: 1,
        explanation: "Incidents minimize downtime by restoring service quickly; Problems investigate underlying root causes to prevent repeat incidents."
      }
    ]
  }
];
