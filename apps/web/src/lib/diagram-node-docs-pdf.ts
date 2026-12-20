import type { DiagramNodeDetail } from "./diagram-node-docs";

export const PDF_DIAGRAM_NODE_DOCS: Record<string, DiagramNodeDetail> = {
  iaas: {
    what: "Infrastructure as a Service (VMs, VMSS, Managed Disks) gives you full OS control while Microsoft manages physical servers, storage, and networking.",
    why: "Use IaaS when legacy software requires custom OS agents, drivers, or kernel access that PaaS cannot host.",
    example: "Running a legacy Windows payroll service on a VM with custom local installers.",
    docUrl: "https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/compute-decision-tree",
    docLabel: "Choose an Azure compute service"
  },
  paas: {
    what: "Platform as a Service (App Service, Azure SQL, Functions) lets Microsoft patch the OS, runtime, and scaling infrastructure.",
    why: "Reduces operational toil and total cost for most modern web apps, APIs, and databases.",
    example: "Hosting an API on App Service with automatic scaling and zero OS patching.",
    docUrl: "https://learn.microsoft.com/en-us/azure/app-service/overview",
    docLabel: "Azure App Service overview"
  },
  saas: {
    what: "Software as a Service (Microsoft 365, Dynamics 365) delivers ready-to-use software over the internet.",
    why: "Lowest maintenance overhead — you only manage users, licences, access policies, and your data.",
    example: "Using Microsoft 365 for corporate email, Teams, and SharePoint.",
    docUrl: "https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility",
    docLabel: "Shared responsibility in the cloud"
  },
  arm: {
    what: "Azure Resource Manager (ARM) is the unified control-plane API that authenticates, authorizes (RBAC), enforces Policy, and calls resource providers.",
    why: "Guarantees every deployment (Portal, CLI, PowerShell, Bicep, Terraform) obeys the exact same security rules.",
    example: "Deploying the same Bicep template twice produces the same state (idempotency).",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview",
    docLabel: "What is Azure Resource Manager?"
  },
  dp: {
    what: "Data-plane operations access the contents inside a resource (reading blobs, querying SQL, fetching Key Vault secrets).",
    why: "Separated from control-plane roles so managing a resource doesn't automatically expose sensitive customer data.",
    example: "Grant `Storage Blob Data Reader` separately from `Contributor`.",
    docUrl: "https://learn.microsoft.com/en-us/azure/role-based-access-control/role-definitions#data-actions",
    docLabel: "RBAC Control vs Data Plane"
  },
  avset: {
    what: "Availability Sets distribute VMs across fault domains (racks) and update domains (maintenance groups) inside one datacenter.",
    why: "Provides 99.95% SLA protecting against rack failures and planned host reboots.",
    example: "Minimum 2 VMs placed in the same Availability Set at creation time.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-machines/availability-set-overview",
    docLabel: "Availability sets overview"
  },
  pair: {
    what: "Azure Region Pairs connect two regions inside the same geography (e.g., Central India ↔ South India) for disaster recovery.",
    why: "Platform updates roll out to one region at a time, and recovery prioritizes one region per pair during major outages.",
    example: "Replicate backups via GRS or VMs via ASR to the paired region.",
    docUrl: "https://learn.microsoft.com/en-us/azure/reliability/cross-region-replication-azure",
    docLabel: "Azure cross-region replication"
  },
  adds: {
    what: "Active Directory Domain Services (AD DS) is on-prem identity using Kerberos, NTLM, LDAP, OUs, and Group Policy.",
    why: "Still runs legacy domain-joined servers and apps — synchronized with Entra ID for hybrid access.",
    example: "Use Entra Domain Services if you need managed Kerberos/LDAP in Azure without running DC VMs.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/hybrid/choose-ad-authn",
    docLabel: "Choose hybrid identity authentication"
  },
  sync: {
    what: "Password Hash Sync (PHS) synchronizes password hashes from AD DS to Entra ID via Entra Connect / Cloud Sync.",
    why: "Simplest and most resilient option — continues working if on-prem DCs go offline and enables leaked-credential detection.",
    example: "Recommended default over PTA and AD FS unless compliance strictly forbids cloud hash sync.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/whatis-phs",
    docLabel: "Password Hash Sync with Entra ID"
  },
  entra: {
    what: "Microsoft Entra ID (Free, P1, P2) provides cloud SaaS authentication using OAuth 2.0, OIDC, and SAML.",
    why: "P1 unlocks Conditional Access & Dynamic Groups; P2 unlocks PIM, Identity Protection, and Access Reviews.",
    example: "Assign licences via groups instead of individual user assignments.",
    docUrl: "https://learn.microsoft.com/en-us/entra/fundamentals/whatis",
    docLabel: "What is Microsoft Entra ID?"
  },
  if: {
    what: "Conditional Access assignments & conditions evaluate user, target app, location, device compliance, and sign-in risk.",
    why: "Enables dynamic Zero Trust decisions at sign-in instead of static allow-all passwords.",
    example: "Trigger stricter MFA whenever sign-in originates outside trusted corporate countries.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview",
    docLabel: "Conditional Access overview"
  },
  then: {
    what: "Grant & Session controls enforce Block, Require MFA, Require compliant device, or Sign-in frequency limits.",
    why: "Across multiple policies, ALL grant controls must pass and ANY Block wins.",
    example: "Test in Report-only mode for a week before enabling enforcement.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant",
    docLabel: "Conditional Access grant controls"
  },
  bg: {
    what: "Break-glass (emergency access) accounts are 2 cloud-only accounts excluded from all Conditional Access policies and guarded by FIDO2 keys.",
    why: "Prevents permanent tenant lockout if a Conditional Access policy or identity provider breaks.",
    example: "Configure real-time alerts whenever a break-glass account signs in.",
    docUrl: "https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access",
    docLabel: "Manage emergency access accounts"
  },
  pim_elig: {
    what: "PIM Eligible assignments grant just-in-time (JIT) privileged access activated only when needed with MFA, justification, and approval.",
    why: "Removes standing Owner and Global Admin permissions, dramatically shrinking blast radius.",
    example: "Activate Contributor for 4 hours with a ServiceNow change ticket number.",
    docUrl: "https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure",
    docLabel: "What is Microsoft Entra PIM?"
  },
  hub: {
    what: "A Hub VNet centralizes shared networking services: Azure Firewall, VPN/ExpressRoute Gateway, Bastion, and DNS Private Resolver.",
    why: "Avoids duplicating expensive gateways and firewalls inside every application spoke VNet.",
    example: "Enable `Allow gateway transit` on the hub peering and `Use remote gateways` on each spoke.",
    docUrl: "https://learn.microsoft.com/en-us/azure/architecture/networking/architecture/hub-spoke",
    docLabel: "Hub-spoke network topology"
  },
  pe: {
    what: "A Private Endpoint creates a NIC with a private IP inside your subnet mapping to one specific PaaS resource.",
    why: "Keeps traffic strictly private on Microsoft's backbone and prevents data exfiltration.",
    example: "Disable public network access on Azure SQL/Storage after adding a Private Endpoint.",
    docUrl: "https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-overview",
    docLabel: "What is a private endpoint?"
  },
  se: {
    what: "A Service Endpoint extends your subnet identity to a PaaS service's public endpoint over the Azure backbone.",
    why: "Free and simple to configure, though it cannot be reached from on-prem or peered VNets.",
    example: "Restrict a Storage Account firewall to accept calls only from `snet-app`.",
    docUrl: "https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-service-endpoints-overview",
    docLabel: "Virtual network service endpoints"
  },
  dns: {
    what: "Azure DNS Private Resolver bridges name resolution between on-prem DNS and Azure Private DNS (`privatelink.*`) zones.",
    why: "Most Private Endpoint failures happen because DNS still returns the public IP instead of the `10.x` private IP.",
    example: "Add a conditional forwarder on-prem pointing `database.windows.net` to the resolver inbound IP.",
    docUrl: "https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview",
    docLabel: "Azure DNS Private Resolver"
  },
  appgw: {
    what: "Azure Application Gateway is a regional Layer 7 HTTP/S load balancer with URL path routing, TLS termination, and optional WAF.",
    why: "Ideal for web apps needing host/path routing (`/api` → API pool, `/` → web pool) or Web Application Firewall.",
    example: "Check backend health probes and NSGs first when troubleshooting HTTP 502 errors.",
    docUrl: "https://learn.microsoft.com/en-us/azure/application-gateway/overview",
    docLabel: "What is Azure Application Gateway?"
  },
  fd: {
    what: "Azure Front Door is a global Layer 7 entry point providing CDN caching, global WAF, and sub-second multi-region failover.",
    why: "Recommended for global HTTP/S web apps requiring low latency and automatic regional failover.",
    example: "Route Indian users to Central India and fail over automatically to South India.",
    docUrl: "https://learn.microsoft.com/en-us/azure/frontdoor/front-door-overview",
    docLabel: "What is Azure Front Door?"
  },
  bvault: {
    what: "Backup Vault is Azure's modern backup container for Disks, Blobs, PostgreSQL, AKS, and ADLS.",
    why: "Use Recovery Services Vault for VMs/SQL in VM/Files/ASR, and Backup Vault for modern cloud-native data services.",
    example: "Configure LRS/ZRS/GRS redundancy before protecting your first workload.",
    docUrl: "https://learn.microsoft.com/en-us/azure/backup/backup-vault-overview",
    docLabel: "Backup vaults overview"
  },
  mua: {
    what: "Multi-User Authorization (MUA) with Resource Guard requires approval from a separate security team for destructive backup actions.",
    why: "Protects recovery points even if a single backup administrator account is compromised.",
    example: "Place the Resource Guard in a separate subscription or tenant.",
    docUrl: "https://learn.microsoft.com/en-us/azure/backup/multi-user-authorization-concept",
    docLabel: "Multi-user authorization for Azure Backup"
  },
  testfo: {
    what: "ASR Test Failover spins up replicated VMs inside an isolated test VNet without disrupting production or stopping replication.",
    why: "Proves your recovery plan actually boots and measures true RTO before a real outage.",
    example: "Run quarterly test failovers and clean up the test VMs afterward.",
    docUrl: "https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-test-failover-to-azure",
    docLabel: "Run a disaster recovery drill (ASR)"
  },
  ama: {
    what: "Azure Monitor Agent (AMA) replaced legacy MMA/OMS (retired Aug 2024) to collect guest OS logs and counters on Azure & Arc servers.",
    why: "Single modern agent driven by Data Collection Rules for centralized, filtered telemetry.",
    example: "Deploy AMA + DCR associations automatically via Azure Policy.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/agents/azure-monitor-agent-overview",
    docLabel: "Azure Monitor Agent overview"
  },
  dcr: {
    what: "Data Collection Rules (DCRs) define what telemetry to collect, apply XPath/KQL transformations, and route to Log Analytics.",
    why: "Dropping noisy fields before ingestion reduces Log Analytics cost dramatically.",
    example: "Collect only Critical/Error events from Windows System log instead of every Informational entry.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-monitor/essentials/data-collection-rule-overview",
    docLabel: "Data collection rules (DCR)"
  },
  svc_h: {
    what: "Azure Service Health reports incidents, planned maintenance, and advisories impacting YOUR specific subscriptions and regions.",
    why: "First place to check during an outage to verify whether the issue is on Microsoft's platform side.",
    example: "Create Service Health alerts routed to your on-call Action Group.",
    docUrl: "https://learn.microsoft.com/en-us/azure/service-health/overview",
    docLabel: "Azure Service Health overview"
  },
  res_h: {
    what: "Resource Health reports current and historical health of ONE specific resource, showing whether downtime was platform or user-initiated.",
    why: "Essential evidence for blameless Root Cause Analysis (RCA) reports.",
    example: "Confirm whether a VM reboot came from an Azure host issue or an operator command.",
    docUrl: "https://learn.microsoft.com/en-us/azure/service-health/resource-health-overview",
    docLabel: "Resource Health overview"
  },
  kv: {
    what: "Azure Key Vault centrally stores secrets, encryption keys, and TLS certificates with Soft Delete (7–90d) and Purge Protection.",
    why: "Eliminates hardcoded passwords in code, CI pipelines, and app settings.",
    example: "Use Azure RBAC (`Key Vault Secrets User`) with Managed Identity instead of legacy access policies.",
    docUrl: "https://learn.microsoft.com/en-us/azure/key-vault/general/overview",
    docLabel: "About Azure Key Vault"
  },
  bicep: {
    what: "Bicep is Microsoft's concise declarative DSL that compiles to ARM JSON with day-0 Azure feature support and zero state files.",
    why: "Cleaner syntax, modular reuse, type checking, and IntelliSense for Azure-first teams.",
    example: "Always run `az deployment group what-if` in pull requests before applying.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/overview",
    docLabel: "What is Bicep?"
  },
  tf: {
    what: "Terraform uses HCL to provision multi-cloud infrastructure tracked in a state file.",
    why: "Store `*.tfstate` remotely in Azure Blob Storage with blob-lease locking so concurrent applies never corrupt state.",
    example: "Use `terraform import` to bring manually created portal resources under code management.",
    docUrl: "https://learn.microsoft.com/en-us/azure/developer/terraform/store-state-in-azure-storage",
    docLabel: "Store Terraform state in Azure Storage"
  },
  hrw: {
    what: "Hybrid Runbook Workers execute Azure Automation runbooks directly on your own VM/on-prem server.",
    why: "Required when runbooks must reach private VNet/on-prem resources or exceed cloud sandbox limits.",
    example: "Authenticate with Managed Identity — Run As accounts were retired Sept 2023.",
    docUrl: "https://learn.microsoft.com/en-us/azure/automation/automation-hybrid-runbook-worker",
    docLabel: "Hybrid Runbook Worker overview"
  },
  slots: {
    what: "App Service Deployment Slots host separate live staging environments that swap instantaneously with production.",
    why: "Enables zero-downtime deployments and one-click rollbacks; mark DB connection strings as slot-sticky.",
    example: "Deploy → warm up → smoke test → swap → monitor in App Insights.",
    docUrl: "https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots",
    docLabel: "Set up staging environments in App Service"
  },
  sqldb: {
    what: "Azure SQL Database is a managed PaaS relational engine supporting DTU, vCore, Serverless, and Hyperscale tiers.",
    why: "Includes built-in automated backups (PITR 1–35d, LTR up to 10 yrs) and up to 99.995% zone-redundant SLA.",
    example: "Use Serverless for intermittent dev/reporting databases to auto-pause and save cost.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-sql/database/sql-database-paas-overview",
    docLabel: "What is Azure SQL Database?"
  },
  fog: {
    what: "Auto-failover groups manage replication and failover for one or more Azure SQL databases using a single stable listener endpoint.",
    why: "Applications keep the same connection string (`fog-*.database.windows.net`) even after a regional failover.",
    example: "Pair Central India → South India for seamless regional DR.",
    docUrl: "https://learn.microsoft.com/en-us/azure/azure-sql/database/auto-failover-group-overview",
    docLabel: "Failover groups overview"
  },
  shir: {
    what: "Self-hosted Integration Runtime (IR) runs ADF data-movement compute on your own VMs for on-prem or private network sources.",
    why: "Always run at least 2 nodes for high availability so one VM patching reboot never breaks a nightly pipeline.",
    example: "Set the IR Windows service to Automatic restart and alert on node offline.",
    docUrl: "https://learn.microsoft.com/en-us/azure/data-factory/create-self-hosted-integration-runtime",
    docLabel: "Self-hosted Integration Runtime"
  }
};
