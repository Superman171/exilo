export interface DiagramNodeDetail {
  what: string;
  why: string;
  example?: string;
  docUrl: string;
  docLabel: string;
}

export const DIAGRAM_NODE_DOCS: Record<string, DiagramNodeDetail> = {
  // Module 01 — Identity & Governance
  users: {
    what: "User accounts represent human identities in your Microsoft Entra ID tenant — employees, administrators, or invited external guests (B2B).",
    why: "Every sign-in must be verified against a known identity so Azure can enforce MFA, Conditional Access policies, and audit trails before allowing access to any cloud resource.",
    example: "Invite a contractor as a Guest user with time-limited MFA access instead of sharing an internal admin password.",
    docUrl: "https://learn.microsoft.com/en-us/entra/fundamentals/how-to-create-delete-users",
    docLabel: "Manage users in Microsoft Entra ID"
  },
  groups: {
    what: "Security Groups collect users, devices, or service principals so permissions can be assigned once to a group instead of individually to dozens of people.",
    why: "Group-based RBAC prevents permission drift and makes onboarding/offboarding instant — adding or removing a user from the group automatically updates their Azure access.",
    example: "Create a dynamic group `network-engineers` and assign `Network Contributor` to the group at the `prod-net-rg` scope.",
    docUrl: "https://learn.microsoft.com/en-us/entra/fundamentals/how-to-manage-groups",
    docLabel: "Manage Microsoft Entra groups"
  },
  sp: {
    what: "Managed Identities give Azure workloads (VMs, App Service, Functions) an automatic Entra ID identity without storing passwords or secrets in code.",
    why: "Eliminates hardcoded credentials and key-rotation bugs while allowing apps to authenticate securely to Key Vault, Storage, and SQL databases.",
    example: "Enable a system-assigned Managed Identity on a web VM and grant it `Storage Blob Data Reader` on an uploads container.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview",
    docLabel: "What are managed identities for Azure resources?"
  },
  mg: {
    what: "Management Groups organize multiple Azure subscriptions into a single governance hierarchy above subscriptions.",
    why: "Lets enterprises apply Azure Policies, RBAC assignments, and compliance standards once at the top instead of repeating them on every subscription.",
    example: "Place `prod-sub` and `prod-dr-sub` under a `Production` management group with strict location and security policies.",
    docUrl: "https://learn.microsoft.com/en-us/azure/governance/management-groups/overview",
    docLabel: "Azure management groups overview"
  },
  sub: {
    what: "A Subscription is the billing, quota, and primary access boundary linked to a single Microsoft Entra ID tenant.",
    why: "Separates environments (Dev, Test, Prod) cleanly for cost tracking, service limits, and blast-radius isolation.",
    example: "Use separate subscriptions for `sandbox` and `production` so experimental workloads can never consume prod quotas.",
    docUrl: "https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/landing-zone/design-area/resource-org-subscriptions",
    docLabel: "Azure subscription design"
  },
  rg: {
    what: "A Resource Group is a logical container that holds related Azure resources sharing a common lifecycle, permissions, and deployment template.",
    why: "Allows you to deploy, monitor, tag, lock, and delete an entire application tier together as one unit.",
    example: "Put `production-vnet`, `web-nsg`, and route tables into `prod-net-rg` and restrict delete rights to platform admins.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/manage-resource-groups-portal",
    docLabel: "Manage Azure resource groups"
  },
  res: {
    what: "Individual Azure resources (VNets, VMs, Storage accounts, Databases) inherit every RBAC assignment from their parent Management Group, Subscription, and Resource Group.",
    why: "Azure RBAC is additive — understanding inherited permissions explains why a user may still have access even if no direct role exists on the resource itself.",
    example: "Always check the Access control (IAM) → Role assignments tab to see inherited roles alongside direct assignments.",
    docUrl: "https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview",
    docLabel: "Understand scope for Azure RBAC"
  },
  req: {
    what: "Every deployment (Portal, CLI, Bicep, Terraform) is sent as an ARM API request to Azure Resource Manager before any resource is created.",
    why: "Because all control-plane writes flow through ARM, compliance rules can be evaluated consistently regardless of which tool the engineer used.",
    example: "A developer running `az group create --location eastus2` hits the exact same ARM policy gate as someone using the Portal.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview",
    docLabel: "Azure Resource Manager overview"
  },
  pol: {
    what: "Azure Policy evaluates JSON rules against resource properties during deployment and continuously audits existing resources.",
    why: "Prevents misconfigurations (wrong regions, missing tags, public blobs) automatically instead of relying on manual review checklists.",
    example: "Assign the built-in `Allowed locations` policy to deny deployments outside `centralindia`.",
    docUrl: "https://learn.microsoft.com/en-us/azure/governance/policy/overview",
    docLabel: "What is Azure Policy?"
  },
  out: {
    what: "When a deployment violates a Deny policy, ARM immediately rejects it with HTTP `403 RequestDisallowedByPolicy` before provisioning starts.",
    why: "Failing fast at the control plane stops non-compliant resources from ever incurring cost or exposing data.",
    example: "Check the error's `policyAssignment` name to identify which rule blocked the request and adjust the resource config.",
    docUrl: "https://learn.microsoft.com/en-us/azure/governance/policy/concepts/effects",
    docLabel: "Azure Policy effects (Deny, Audit, Modify)"
  },
  owner: {
    what: "Even a user with the highest RBAC role (`Owner`) is still subject to Resource Locks on control-plane operations.",
    why: "Protects production infrastructure against honest human mistakes like running a delete command against the wrong resource group.",
    example: "If an Owner genuinely needs to delete a locked resource, they must explicitly remove the lock first (leaving an audit log entry).",
    docUrl: "https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles",
    docLabel: "Azure built-in roles (Owner, Contributor, Reader)"
  },
  lock: {
    what: "Resource Locks (`CanNotDelete` or `ReadOnly`) guard subscriptions, resource groups, or individual resources from unintended changes or removal.",
    why: "RBAC governs who has authority; locks add a deliberate speed bump that prevents accidental deletion of critical assets.",
    example: "Apply `CanNotDelete` on production VNets and databases while still allowing authorized config updates.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/lock-resources",
    docLabel: "Lock your resources to protect infrastructure"
  },

  // Module 02 — Storage
  blob: {
    what: "Azure Blob Storage stores massive amounts of unstructured object data such as images, backups, logs, videos, and static web assets.",
    why: "Supports tiered pricing (Hot, Cool, Cold, Archive) and automated lifecycle policies so you only pay for how frequently data is accessed.",
    example: "Move diagnostic logs from Hot to Cool after 30 days and Archive after 180 days automatically.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction",
    docLabel: "Introduction to Azure Blob Storage"
  },
  files: {
    what: "Azure Files provides fully managed cloud file shares accessible via standard SMB and NFS protocols from Windows, Linux, and macOS.",
    why: "Ideal for lift-and-shift apps that expect a shared filesystem mounted simultaneously by multiple virtual machines.",
    example: "Mount an Azure File share as `Z:` across multiple web servers to share uploaded configuration templates.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/files/storage-files-introduction",
    docLabel: "What is Azure Files?"
  },
  queue: {
    what: "Azure Queue Storage stores large numbers of asynchronous messages accessed via authenticated HTTP/HTTPS calls.",
    why: "Decouples producers from background workers so traffic spikes buffer safely without dropping user requests.",
    example: "Push image-resizing jobs onto a queue and let worker VMs drain them smoothly during peak hours.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/queues/storage-queues-introduction",
    docLabel: "Introduction to Azure Queue Storage"
  },
  table: {
    what: "Azure Table Storage is a fast, low-cost NoSQL key/value store for structured, non-relational data without complex joins.",
    why: "Useful for storing device telemetry, lightweight app metadata, or address books at high scale and low cost.",
    example: "Store user session metadata keyed by `PartitionKey` (region) and `RowKey` (user ID).",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/tables/table-storage-overview",
    docLabel: "Azure Table storage overview"
  },
  lrs: {
    what: "Locally Redundant Storage (LRS) replicates your data 3 times synchronously within a single physical datacenter in the primary region.",
    why: "Lowest-cost durability option protecting against individual disk or rack failures — but not a full datacenter or region outage.",
    example: "Use LRS for dev/test environments or easily reproducible build artifacts.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy#locally-redundant-storage",
    docLabel: "Azure Storage redundancy (LRS)"
  },
  zrs: {
    what: "Zone-Redundant Storage (ZRS) replicates data synchronously across 3 physically separate Availability Zones inside one Azure region.",
    why: "Delivers 12 nines of durability and stays online even if an entire datacenter goes down inside the region.",
    example: "Recommended default for production workloads that need high availability without cross-region latency.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy#zone-redundant-storage",
    docLabel: "Azure Storage redundancy (ZRS)"
  },
  grs: {
    what: "Geo-Redundant Storage (GRS) keeps 3 synchronous local copies plus replicates asynchronously to a paired secondary region hundreds of miles away.",
    why: "Protects mission-critical data against a catastrophic regional disaster (16 nines durability).",
    example: "Use GRS or RA-GRS for compliance backups and disaster-recovery storage accounts.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy#geo-redundant-storage",
    docLabel: "Azure Storage redundancy (GRS)"
  },
  api: {
    what: "Your trusted backend signs a short-lived Shared Access Signature (SAS) token defining exact permissions, expiry, and HTTPS-only enforcement.",
    why: "Keeps storage account master keys strictly off client devices and reduces blast radius if a URL leaks.",
    example: "Prefer User Delegation SAS (signed with Entra ID credentials) over Account SAS wherever supported.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview",
    docLabel: "Grant limited access with SAS"
  },
  client: {
    what: "The browser or mobile client uploads/downloads directly against Blob Storage using the scoped SAS query string.",
    why: "Offloads heavy binary traffic from your API server while enforcing least-privilege permissions and expiration.",
    example: "A 15-minute write-only SAS lets a user upload one avatar image without being able to list or read other users' files.",
    docUrl: "https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-user-delegation-sas-create-cli",
    docLabel: "Create a user delegation SAS"
  },

  // Module 03 — Compute
  cpu: {
    what: "VM Sizing selects the family (General Purpose B/D, Compute F, Memory E, Storage L) specifying vCPUs, RAM, network bandwidth, and max data disks.",
    why: "Right-sizing avoids paying for idle capacity while guaranteeing enough CPU/IOPS for peak traffic.",
    example: "Use burstable `Standard_B2s` for light web/dev servers and `D`-series for consistent production workloads.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-machines/sizes",
    docLabel: "Sizes for virtual machines in Azure"
  },
  disk: {
    what: "Managed Disks provide durable block-level storage (OS disk + optional Data disks) backed by Azure Storage replication.",
    why: "Persistent application data must live on Managed Data Disks — never on the ephemeral temporary disk (`D:` / `/mnt`).",
    example: "Attach a Premium SSD Data Disk for PostgreSQL or high-IOPS database files.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-machines/managed-disks-overview",
    docLabel: "Azure managed disks overview"
  },
  nic: {
    what: "A Network Interface (NIC) connects a VM to a specific VNet subnet, holds its private IP address, and optionally attaches an NSG or public IP.",
    why: "Separating the NIC from the VM lets you swap security rules or detach/reattach network identity cleanly.",
    example: "Place `web-vm-01`'s NIC in `web-subnet` (`10.0.1.0/24`) with private IP `10.0.1.4`.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-network-interface",
    docLabel: "Create, change, or delete a NIC"
  },
  az1: {
    what: "Availability Zone 1 is an independent physical datacenter within a region with its own power, cooling, and networking.",
    why: "Spreading VMs across zones eliminates single-datacenter failures and qualifies production workloads for a 99.99% SLA.",
    example: "Always pair multi-zone VMs with a Zone-Redundant Load Balancer.",
    docUrl: "https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview",
    docLabel: "What are Azure availability zones?"
  },
  az2: {
    what: "Availability Zone 2 operates on independent power, cooling, and fiber paths from Zone 1 inside the same Azure region.",
    why: "Low-latency synchronous replication (<2 ms) between zones lets clusters fail over seamlessly without data loss.",
    example: "Deploy `web-vm-02` in Zone 2 so maintenance or outages in Zone 1 never interrupt users.",
    docUrl: "https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview",
    docLabel: "Azure availability zones overview"
  },
  az3: {
    what: "Availability Zone 3 completes a 3-zone quorum topology for databases, Kubernetes control planes, and load-balanced web tiers.",
    why: "Even if one full zone is offline, 2 of 3 zones remain healthy to maintain quorum and serve traffic.",
    example: "Place one instance in each of Zones 1, 2, and 3 for maximum regional resilience.",
    docUrl: "https://learn.microsoft.com/en-us/azure/reliability/availability-zones-overview",
    docLabel: "Azure availability zones overview"
  },
  lb: {
    what: "Azure Load Balancer distributes incoming TCP/UDP traffic across healthy VM instances inside a backend pool.",
    why: "Prevents any single VM from becoming a bottleneck or single point of failure.",
    example: "Configure a health probe on TCP 443 so failing instances are automatically removed from rotation.",
    docUrl: "https://learn.microsoft.com/en-us/azure/load-balancer/load-balancer-overview",
    docLabel: "What is Azure Load Balancer?"
  },
  pool: {
    what: "A Virtual Machine Scale Set (VMSS) manages a group of identical, load-balanced VMs that scale out or in together.",
    why: "Automates horizontal elasticity and rolling OS/image updates without manually provisioning each server.",
    example: "Keep a minimum of 2 instances across zones and allow scaling up to 10 during traffic spikes.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-machine-scale-sets/overview",
    docLabel: "What are Virtual Machine Scale Sets?"
  },
  metric: {
    what: "Autoscale rules monitor signals (CPU %, memory, queue depth) to automatically add or remove VMSS instances.",
    why: "Matches compute capacity to real demand — saving money during quiet hours while preventing outages during surges.",
    example: "Scale out +1 when average CPU > 70% for 5 minutes; scale in -1 when CPU < 30% for 10 minutes.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/autoscale/autoscale-overview",
    docLabel: "Autoscale in Azure Monitor"
  },

  // Module 05 — Monitoring & Maintenance
  metrics: {
    what: "Platform Metrics are lightweight numeric time-series collected automatically from Azure resources at near-real-time frequency.",
    why: "Fast, cheap, and ideal for live charts and low-latency threshold alerts (CPU %, dropped packets, disk latency).",
    example: "Create a metric alert when VM CPU exceeds 85% for 5 consecutive minutes.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/data-platform-metrics",
    docLabel: "Azure Monitor metrics overview"
  },
  logs: {
    what: "Log Analytics stores rich, structured event records (activity logs, resource diagnostics, NSG flow logs) queried with KQL.",
    why: "Essential for deep troubleshooting, security audits, and answering 'who changed what and why did requests fail?'",
    example: "Run a KQL query filtering `AzureActivity | where OperationNameValue contains 'DELETE'`.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/logs/log-analytics-overview",
    docLabel: "Log Analytics overview"
  },
  alerts: {
    what: "Alert Rules detect unhealthy conditions in metrics or logs and trigger Action Groups (email, SMS, webhook, Logic App, Teams).",
    why: "Turns passive dashboards into proactive incident response before customers report downtime.",
    example: "Always send a test notification on your Action Group after creating it.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview",
    docLabel: "What are Azure Monitor alerts?"
  },
  src: {
    what: "Resource Logs capture detailed internal operations performed by an Azure service (e.g., Key Vault access, NSG rule hits).",
    why: "They are not retained permanently unless explicitly forwarded via Diagnostic Settings.",
    example: "Enable Diagnostic Settings on critical VNets, NSGs, and Key Vaults at deployment time.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/diagnostic-settings",
    docLabel: "Diagnostic settings in Azure Monitor"
  },
  law: {
    what: "A Log Analytics Workspace is the central interactive destination for querying, correlating, and alerting across logs from many resources.",
    why: "Consolidates telemetry into one searchable store with role-based access control and configurable retention.",
    example: "Route all production resource logs to a central `prod-law` workspace.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/logs/log-analytics-workspace-overview",
    docLabel: "Log Analytics workspace overview"
  },
  sto: {
    what: "Archiving diagnostic logs to an Azure Storage Account stores long-term audit history at a fraction of Log Analytics retention cost.",
    why: "Ideal for regulatory compliance (1–7 years) when logs are rarely queried day-to-day.",
    example: "Combine 30-day Log Analytics retention with 1-year Storage archiving.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/resource-logs",
    docLabel: "Azure resource logs destinations"
  },
  pol_backup: {
    what: "A Backup Policy defines backup frequency (daily/hourly) and retention windows (daily, weekly, monthly, yearly snapshots).",
    why: "Directly encodes your business Recovery Point Objective (RPO) — how much data loss is acceptable.",
    example: "Schedule daily VM snapshots at 02:00 UTC with 30-day retention.",
    docUrl: "https://learn.microsoft.com/en-us/azure/backup/backup-overview",
    docLabel: "What is Azure Backup?"
  },
  vault: {
    what: "A Recovery Services Vault is an isolated, encrypted storage entity managing backup items and restore points.",
    why: "Soft Delete keeps accidentally deleted backups recoverable for 14 days by default, defending against ransomware or operator mistakes.",
    example: "Configure Geo-Redundant storage on the vault for cross-region backup resilience.",
    docUrl: "https://learn.microsoft.com/en-us/azure/backup/backup-azure-recovery-services-vault-overview",
    docLabel: "Recovery Services vaults overview"
  },
  restore: {
    what: "Point-in-time restore rebuilds a VM, managed disk, or file share from any retained snapshot inside the vault.",
    why: "An untested backup is only a hope — regular restore drills verify Recovery Time Objective (RTO) before an actual incident.",
    example: "Restore a production VM snapshot to a separate isolated VNet once a quarter to validate integrity.",
    docUrl: "https://learn.microsoft.com/en-us/azure/backup/backup-azure-arm-restore-vms",
    docLabel: "Restore Azure VMs with Azure Backup"
  }
};
