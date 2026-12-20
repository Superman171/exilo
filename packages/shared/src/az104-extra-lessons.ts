import type { LessonDefinition } from "./types.js";

const EMPTY_VNET_DIAGRAM = {
  showVnet: false,
  showWebSubnet: false,
  showDbSubnet: false,
  showCidrBreakdown: false,
  showNsg: false,
  showTrafficAllowed: false,
  showTrafficDenied: false
};

export const EXTRA_AZ104_LESSONS: LessonDefinition[] = [
  {
    id: "azure-rbac-and-governance",
    slug: "azure-rbac-and-governance",
    courseSlug: "az-104",
    moduleSlug: "identity-governance",
    title: "Microsoft Entra ID, RBAC & Governance",
    subtitle:
      "Learn how tenants, role assignments, scope inheritance, Azure Policy, and resource locks work together to enforce least-privilege access.",
    estimatedMinutes: 12,
    difficulty: "Beginner",
    whyItMatters:
      "Misconfigured permissions and missing guardrails are the leading causes of accidental production deletions and privilege escalation in cloud environments.",
    realWorldScenario:
      "A growing engineering team initially assigns Owner at the subscription level to every developer. One intern accidentally deletes a production storage account. Replacing broad Owner assignments with scoped Contributor/Reader roles, a CanNotDelete lock, and an Azure Policy enforcing region compliance prevents repeat incidents.",
    commonMistakes: [
      "Assigning Owner at the subscription root instead of scoped Contributor or custom roles at the resource group.",
      "Confusing Entra ID roles (directory objects) with Azure RBAC roles (cloud resources).",
      "Assuming a Deny policy overrides an explicit lock — locks block deletes even for Owners until removed.",
      "Forgetting that Azure RBAC permissions are additive across parent scopes."
    ],
    relatedGlossaryIds: ["rbac", "resource-group"],
    steps: [
      {
        id: 1,
        title: "Entra ID Tenant Boundary",
        subtitle: "Every Azure subscription trusts one Microsoft Entra ID tenant.",
        explanation:
          "Microsoft Entra ID stores identities (users, groups, service principals, managed identities). Authentication happens in Entra ID before Azure Resource Manager evaluates any resource permission.",
        keyTakeaway: "Entra ID handles who you are (authentication); Azure RBAC handles what you can do (authorization).",
        highlight: "tenant",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Identity Layer · Microsoft Entra ID",
          nodes: [
            { id: "users", label: "Users & Guests", sublabel: "MFA + Conditional Access", tone: "blue", badge: "AuthN" },
            { id: "groups", label: "Security Groups", sublabel: "Assigned or Dynamic", tone: "cyan", badge: "Scope" },
            { id: "sp", label: "Managed Identities", sublabel: "Workload Auth (no secrets)", tone: "emerald", badge: "Apps" }
          ],
          footerNote: "One Entra tenant can manage multiple Azure subscriptions."
        }
      },
      {
        id: 2,
        title: "RBAC Scope Inheritance",
        subtitle: "Management Group → Subscription → Resource Group → Resource.",
        explanation:
          "When you assign a role at a higher scope (for example, Reader at the subscription), that assignment is inherited by every child resource group and resource underneath it. RBAC is additive — effective access is the union of all assignments.",
        keyTakeaway: "Always assign the least-privilege role at the narrowest scope that satisfies the job.",
        highlight: "scope",
        cliExample: "az role assignment create --assignee dev-group --role Contributor --scope /subscriptions/<id>/resourceGroups/dev-rg",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Authorization Hierarchy · Azure RBAC",
          flowLabel: "Permissions inherit downward ↓",
          nodes: [
            { id: "mg", label: "Management Group", sublabel: "Enterprise policies", tone: "slate", badge: "Root" },
            { id: "sub", label: "Subscription", sublabel: "Billing & quotas", tone: "blue", badge: "Reader" },
            { id: "rg", label: "Resource Group (prod-rg)", sublabel: "Lifecycle boundary", tone: "cyan", badge: "Contributor" },
            { id: "res", label: "VNet / VM / Storage", sublabel: "Effective: Reader + Contributor", tone: "emerald", badge: "Inherited" }
          ]
        }
      },
      {
        id: 3,
        title: "Azure Policy Guardrails",
        subtitle: "Enforce compliance rules automatically during deployment.",
        explanation:
          "Unlike RBAC (which controls who can act), Azure Policy controls what configurations are allowed. For example, a policy can deny deploying resources outside centralindia or require CostCenter tags on every resource group.",
        keyTakeaway: "Use RBAC for access permissions and Azure Policy for configuration compliance.",
        highlight: "policy",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Compliance Gate · Azure Resource Manager",
          flowLabel: "Evaluated on every PUT / CREATE",
          nodes: [
            { id: "req", label: "Deployment Request", sublabel: "location: eastus2", tone: "amber", badge: "Input" },
            { id: "pol", label: "Allowed Locations Policy", sublabel: "Requires: centralindia", tone: "blue", badge: "Deny" },
            { id: "out", label: "Request Blocked", sublabel: "403 RequestDisallowedByPolicy", tone: "red", badge: "Blocked" }
          ]
        }
      },
      {
        id: 4,
        title: "Resource Locks & Tags",
        subtitle: "Protect critical infrastructure from accidental deletion.",
        explanation:
          "CanNotDelete locks allow reading and modifying a resource while preventing deletion—even by subscription Owners. ReadOnly locks block both modifications and deletions. Tags (key/value pairs) support cost allocation and automation.",
        keyTakeaway: "Locks are evaluated after RBAC and cannot be bypassed without first removing the lock.",
        highlight: "locks",
        cliExample: "az lock create --name protect-prod-vnet --lock-type CanNotDelete --resource-group prod-net-rg",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Protection Layer · Resource Locks",
          nodes: [
            { id: "owner", label: "Owner Attempts DELETE", sublabel: "RBAC check: Allowed", tone: "amber", badge: "Step 1" },
            { id: "lock", label: "CanNotDelete Lock", sublabel: "Active on prod-net-rg", tone: "blue", badge: "Step 2" },
            { id: "res", label: "Resource Preserved", sublabel: "409 ScopeLocked", tone: "emerald", badge: "Safe" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "rbac-q1",
        question: "A user with the Owner role attempts to delete a Resource Group that has a CanNotDelete lock. What happens?",
        options: [
          "The Resource Group is deleted because Owner overrides locks",
          "The delete is blocked until the lock is explicitly removed",
          "Only empty child resources are deleted",
          "Azure converts the lock to ReadOnly"
        ],
        correctIndex: 1,
        explanation: "Resource locks take precedence over RBAC permissions, including Owner. The lock must be removed by an authorized user before deletion succeeds."
      }
    ]
  },
  {
    id: "azure-storage-accounts",
    slug: "azure-storage-accounts",
    courseSlug: "az-104",
    moduleSlug: "storage",
    title: "Azure Storage Accounts, Redundancy & SAS",
    subtitle:
      "Understand storage services, durability tiers (LRS, ZRS, GRS), Blob lifecycle management, and time-bounded Shared Access Signatures.",
    estimatedMinutes: 12,
    difficulty: "Beginner",
    whyItMatters:
      "Storage accounts underpin VM disks, backups, logs, static sites, and application assets. Picking the wrong redundancy or leaving public blob access enabled risks both data loss and data breaches.",
    realWorldScenario:
      "A mobile app needs users to upload profile images directly to Azure Blob Storage without exposing the storage account access key. By issuing short-lived, container-scoped SAS tokens with write-only permissions, the backend keeps master keys secret while offloading upload bandwidth.",
    commonMistakes: [
      "Sharing storage account access keys directly with client apps instead of using Entra ID or scoped SAS tokens.",
      "Enabling anonymous public access on containers that store private user uploads.",
      "Storing rarely accessed compliance archives in the Hot tier instead of configuring lifecycle policies to move them to Cool/Archive.",
      "Assuming LRS protects against a full regional outage."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "Storage Account Core Services",
        subtitle: "One account provides four distinct data services.",
        explanation:
          "An Azure Storage account (globally unique lowercase name, 3–24 chars) hosts Blob Storage (objects), Azure Files (managed SMB/NFS shares), Queue Storage (async messages), and Table Storage (NoSQL key/value).",
        keyTakeaway: "Choose the storage service by access pattern: objects → Blob, shared filesystem → Files.",
        highlight: "services",
        cliExample: "az storage account create --name sfprodstore01 --resource-group prod-rg --sku Standard_ZRS",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Storage Account · sfprodstore01.core.windows.net",
          nodes: [
            { id: "blob", label: "Blob Containers", sublabel: "Unstructured objects", tone: "blue", badge: "Hot/Cool/Archive" },
            { id: "files", label: "Azure Files", sublabel: "Managed SMB shares", tone: "cyan", badge: "Lift & Shift" },
            { id: "queue", label: "Queues", sublabel: "Async worker messages", tone: "emerald", badge: "Decoupled" },
            { id: "table", label: "Tables", sublabel: "Key/value metadata", tone: "slate", badge: "NoSQL" }
          ]
        }
      },
      {
        id: 2,
        title: "Redundancy Options",
        subtitle: "Balance durability, availability, and cost.",
        explanation:
          "LRS keeps 3 synchronous copies inside a single datacenter. ZRS spreads copies across 3 availability zones in one region. GRS adds asynchronous replication to a paired secondary region for regional disaster recovery.",
        keyTakeaway: "Use ZRS for zone-resilient production workloads and GRS/GZRS for regional DR requirements.",
        highlight: "redundancy",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Replication Durability Spectrum",
          flowLabel: "Increasing durability & cost →",
          nodes: [
            { id: "lrs", label: "LRS (11 nines)", sublabel: "3 copies · 1 datacenter", tone: "slate", badge: "Lowest Cost" },
            { id: "zrs", label: "ZRS (12 nines)", sublabel: "3 availability zones", tone: "cyan", badge: "Zone Safe" },
            { id: "grs", label: "GRS (16 nines)", sublabel: "Primary + paired region", tone: "blue", badge: "Region DR" }
          ]
        }
      },
      {
        id: 3,
        title: "Delegated Access with SAS Tokens",
        subtitle: "Grant narrow, expiring permissions without exposing account keys.",
        explanation:
          "A Shared Access Signature (SAS) is a signed query string specifying allowed resources, permissions (read/write/list), protocol (HTTPS only), start/expiry timestamps, and optional IP restrictions. Prefer User Delegation SAS (Entra-backed) over Account SAS.",
        keyTakeaway: "Always scope SAS tokens to the minimum permission, HTTPS-only, and shortest practical expiry.",
        highlight: "sas",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Least-Privilege Upload Flow · SAS Token",
          flowLabel: "No master key exposed →",
          nodes: [
            { id: "api", label: "App Backend", sublabel: "Signs 15m write-only SAS", tone: "blue", badge: "Trusted" },
            { id: "client", label: "Browser Client", sublabel: "PUT blob + ?sv=...&sp=cw", tone: "cyan", badge: "HTTPS" },
            { id: "blob", label: "uploads/ Container", sublabel: "Validates sig & expiry", tone: "emerald", badge: "201 Created" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "st-q1",
        question: "Which redundancy option protects data even if an entire Azure region experiences a major outage?",
        options: ["LRS", "ZRS", "GRS", "Premium LRS"],
        correctIndex: 2,
        explanation: "GRS (Geo-Redundant Storage) replicates data asynchronously to a paired secondary region, protecting against a regional outage."
      }
    ]
  },
  {
    id: "azure-virtual-machines",
    slug: "azure-virtual-machines",
    courseSlug: "az-104",
    moduleSlug: "compute",
    title: "Azure Virtual Machines, Disks & Availability",
    subtitle:
      "Learn how VM compute attaches to VNets via NICs, stores state on managed disks, and achieves high availability with zones and scale sets.",
    estimatedMinutes: 12,
    difficulty: "Intermediate",
    whyItMatters:
      "IaaS virtual machines require administrators to coordinate compute sizing, storage performance, networking interfaces, and fault isolation together.",
    realWorldScenario:
      "A single VM running an order API goes down for planned host maintenance, causing 15 minutes of downtime. Moving the workload behind a load balancer into a Virtual Machine Scale Set spanning 3 Availability Zones eliminates single-host and single-zone outages.",
    commonMistakes: [
      "Leaving production workloads on a single VM without zone redundancy or backups.",
      "Putting persistent application data on the ephemeral Temporary Disk (D: / /mnt), which is wiped on deallocation.",
      "Exposing SSH (22) or RDP (3389) directly to 0.0.0.0/0 instead of Azure Bastion or VPN.",
      "Sizing VMs without checking attached managed disk IOPS/throughput limits."
    ],
    relatedGlossaryIds: ["nic", "nsg"],
    steps: [
      {
        id: 1,
        title: "Anatomy of an Azure VM",
        subtitle: "Compute connects to storage and networking as modular resources.",
        explanation:
          "A Virtual Machine depends on at least one Network Interface (NIC) attached to a VNet subnet and one OS Managed Disk. Optional Data Disks hold persistent application files.",
        keyTakeaway: "Deleting a VM does not automatically delete its NIC or managed disks unless configured to do so.",
        highlight: "vm",
        cliExample: "az vm create --resource-group prod-rg --name web-vm-01 --image Ubuntu2204 --size Standard_B2s",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Virtual Machine Composition · web-vm-01",
          nodes: [
            { id: "cpu", label: "VM Compute", sublabel: "Standard_B2s (2 vCPU, 4 GiB)", tone: "blue", badge: "IaaS" },
            { id: "disk", label: "Managed Disks", sublabel: "OS Disk + Data Disk (SSD)", tone: "emerald", badge: "Persistent" },
            { id: "nic", label: "Network Interface", sublabel: "10.0.1.4 in web-subnet", tone: "cyan", badge: "Attached" }
          ]
        }
      },
      {
        id: 2,
        title: "Availability Zones vs Sets",
        subtitle: "Isolate workloads from rack and datacenter failures.",
        explanation:
          "Availability Sets spread VMs across fault domains (racks) and update domains (maintenance windows) within one datacenter. Availability Zones span physically separate datacenters with independent power, cooling, and networking (99.99% SLA).",
        keyTakeaway: "Prefer Availability Zones over Availability Sets whenever the region supports them.",
        highlight: "zones",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Regional High Availability · 3 Zones",
          nodes: [
            { id: "az1", label: "Zone 1", sublabel: "web-vm-01 (active)", tone: "emerald", badge: "Power A" },
            { id: "az2", label: "Zone 2", sublabel: "web-vm-02 (active)", tone: "emerald", badge: "Power B" },
            { id: "az3", label: "Zone 3", sublabel: "web-vm-03 (active)", tone: "emerald", badge: "Power C" }
          ],
          footerNote: "If Zone 1 goes offline, Zones 2 and 3 continue serving traffic."
        }
      },
      {
        id: 3,
        title: "Virtual Machine Scale Sets (VMSS)",
        subtitle: "Automate horizontal scaling from identical VM templates.",
        explanation:
          "VMSS deploys and manages a fleet of load-balanced VMs that automatically scale out when CPU or request queues spike and scale back in during quiet hours to control cost.",
        keyTakeaway: "Combine VMSS autoscale rules with health probes so unhealthy instances are automatically replaced.",
        highlight: "vmss",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Elastic Fleet · VM Scale Set",
          flowLabel: "CPU > 70% triggers scale-out →",
          nodes: [
            { id: "lb", label: "Load Balancer", sublabel: "Distributes TCP 443", tone: "blue", badge: "Ingress" },
            { id: "pool", label: "Instance Pool (2–10)", sublabel: "Uniform or Flexible", tone: "cyan", badge: "Autoscale" },
            { id: "metric", label: "Autoscale Rule", sublabel: "Scale +1 at 70% CPU", tone: "amber", badge: "Policy" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "vm-q1",
        question: "Where should you store persistent database files on an Azure Virtual Machine?",
        options: [
          "The temporary local disk (D: or /mnt)",
          "Attached persistent Managed Data Disks",
          "The VM's boot diagnostics blob only",
          "The instance metadata endpoint"
        ],
        correctIndex: 1,
        explanation: "The temporary disk is non-persistent and can be lost during maintenance or deallocation. Persistent data belongs on Managed Data Disks."
      }
    ]
  },
  {
    id: "azure-monitor-and-backup",
    slug: "azure-monitor-and-backup",
    courseSlug: "az-104",
    moduleSlug: "monitoring-maintenance",
    title: "Azure Monitor, Diagnostics & Backup",
    subtitle:
      "Instrument infrastructure with metrics, Log Analytics (KQL), actionable alerts, and Recovery Services backup policies.",
    estimatedMinutes: 11,
    difficulty: "Beginner",
    whyItMatters:
      "Production systems fail silently when telemetry and backup policies are missing. Reliable operations depend on detecting degradation early and verifying point-in-time recovery.",
    realWorldScenario:
      "An NSG misconfiguration drops application traffic overnight, and nobody notices until customers report errors at 9 AM. Adding diagnostic settings to ship NSG flow logs to Log Analytics plus a metric alert routed to an Action Group notifies the on-call engineer within minutes.",
    commonMistakes: [
      "Leaving Diagnostic Settings disabled — Azure retains basic metrics for 93 days but does not store detailed resource logs unless routed.",
      "Configuring alerts without testing the connected Action Group (email/webhook/SMS).",
      "Assuming backups work without ever running a restore drill.",
      "Confusing Metric alerts (numeric time-series) with Log alerts (KQL queries)."
    ],
    relatedGlossaryIds: [],
    steps: [
      {
        id: 1,
        title: "Metrics vs Logs",
        subtitle: "Two complementary telemetry pillars in Azure Monitor.",
        explanation:
          "Metrics are lightweight numerical values collected at regular intervals (e.g., CPU %, Network In/Out) ideal for near-real-time dashboards and threshold alerts. Logs capture rich structured records (activity logs, NSG flow events, app errors) queried with KQL.",
        keyTakeaway: "Use Metrics for fast threshold alerting and Logs (KQL) for root-cause investigation.",
        highlight: "signals",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Observability Pipeline · Azure Monitor",
          nodes: [
            { id: "metrics", label: "Platform Metrics", sublabel: "Numeric time-series", tone: "cyan", badge: "Real-time" },
            { id: "logs", label: "Log Analytics", sublabel: "KQL structured queries", tone: "blue", badge: "Deep Debug" },
            { id: "alerts", label: "Alert Rules + Action Groups", sublabel: "Email, SMS, Webhook", tone: "amber", badge: "Notify" }
          ]
        }
      },
      {
        id: 2,
        title: "Diagnostic Settings Routing",
        subtitle: "Stream platform and resource logs to durable destinations.",
        explanation:
          "Diagnostic settings let you forward resource logs and metrics to one or more sinks: a Log Analytics workspace for KQL analysis, a Storage Account for low-cost archiving, or an Event Hub for external SIEM tools.",
        keyTakeaway: "Route operational logs to Log Analytics and compliance archives to immutable Storage.",
        highlight: "diagnostics",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Telemetry Routing · Diagnostic Setting",
          flowLabel: "Fan-out destinations →",
          nodes: [
            { id: "src", label: "Resource Logs", sublabel: "VNet, NSG, Key Vault, VM", tone: "slate", badge: "Source" },
            { id: "law", label: "Log Analytics", sublabel: "Interactive KQL queries", tone: "blue", badge: "Hot" },
            { id: "sto", label: "Storage Archive", sublabel: "Long-term retention", tone: "emerald", badge: "Archive" }
          ]
        }
      },
      {
        id: 3,
        title: "Recovery Services Vault & Backup",
        subtitle: "Define RPO and RTO targets with automated backup policies.",
        explanation:
          "A Recovery Services vault stores VM, Azure Files, and database backups under a scheduled policy (daily/weekly/monthly retention). Soft delete keeps accidentally deleted backup data recoverable for 14 days by default.",
        keyTakeaway: "Enable Soft Delete on Recovery Services vaults to protect backups from ransomware or operator error.",
        highlight: "backup",
        cliExample: "az backup vault create --resource-group prod-rg --name prod-rsv --location centralindia",
        diagramState: EMPTY_VNET_DIAGRAM,
        visualDiagram: {
          layerLabel: "Resilience · Recovery Services Vault",
          nodes: [
            { id: "pol", label: "Backup Policy", sublabel: "Daily @ 02:00 UTC (30d)", tone: "blue", badge: "RPO 24h" },
            { id: "vault", label: "Encrypted Vault", sublabel: "Soft delete enabled", tone: "emerald", badge: "Protected" },
            { id: "restore", label: "Point-in-Time Restore", sublabel: "Rebuild VM or file share", tone: "cyan", badge: "Verified" }
          ]
        }
      }
    ],
    knowledgeCheck: [
      {
        id: "mon-q1",
        question: "Which query language is used to analyze structured logs inside an Azure Log Analytics workspace?",
        options: ["SQL-92", "KQL (Kusto Query Language)", "GraphQL", "PromQL"],
        correctIndex: 1,
        explanation: "Log Analytics workspaces use KQL (Kusto Query Language) for fast, expressive filtering and aggregation across telemetry tables."
      }
    ]
  }
];
