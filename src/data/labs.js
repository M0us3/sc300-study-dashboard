const official = [
  ["Lab_00_SetUpLabResources.html", "Lab Setup"],
  ["Lab_01_ManageUserRoles.html", "Manage User Roles"],
  ["Lab_02_WorkingWithTenantProperties.html", "Working with Tenant Properties"],
  ["Lab_03_AssignLicensesToUsersByGroupMembershipAAD.html", "Assigning licenses using group membership"],
  ["Lab_04_ConfigureExternalCollaborationSettings.html", "Configure external collaboration settings"],
  ["Lab_05_AddGuestUsersToTheDirectory.html", "Add guest users to the directory"],
  ["Lab_06_AddFederatedIdentityProvider.html", "Add a federated identity provider"],
  ["Lab_07_AddHybridIdentityWithAzureADConnect.html", "Optional - Add Hybrid Identity with Microsoft Entra Connect"],
  ["Lab_08_EnableAzureADMultiFactorAuthentication.html", "Enable multi-factor authentication"],
  ["Lab_09_ConfigureAndDeploySelfServicePasswordReset.html", "Enable Microsoft Entra self service password reset"],
  ["Lab_10_AzureADAuthenticationForWindowsAndLinuxVM.html", "Microsoft Entra ID Authentication for Windows and Linux Virtual Machines"],
  ["Lab_11_AssignAzureResourceRolesInPrivilegedIdentityManagement.html", "Assign Azure resource roles in Privileged Identity Management"],
  ["Lab_12_ManageAzureADSmartLockoutValues.html", "Manage Microsoft Entra smart lockout values"],
  ["Lab_13_ImplementAndTestAConditionalAccessPolicy.html", "Implement and test a conditional access policy"],
  ["Lab_14_EnableSignRiskPolicy.html", "Configure User Risk and Sign-in Risk Conditional Access Policies"],
  ["Lab_15_ConfigureAAD_MultiFactorAuthRegPolicy.html", "Configure an Multifactor authentication registration policy"],
  ["Lab_16_UsingAzureKeyVaultForManagedIdentities.html", "Using Azure Key Vault for Managed Identities"],
  ["Lab_17_DefenderForCloudAppsDiscoveryAndRestrictions.html", "Defender for Cloud Apps application discovery and enforcing restrictions"],
  ["Lab_18_DefenderForCloudAppsAccessPolicies.html", "Defender for Cloud Apps Access Policies"],
  ["Lab_19_RegisterAnApplication.html", "Register an application"],
  ["Lab_20_ImplementAccessManagementForApps.html", "Implement access management for apps"],
  ["Lab_21_GrantTenantWideAdminConsentToAnApplication.html", "Grant tenant-wide admin consent to an application"],
  ["Lab_22_CreateAndManageACatalogOfResourcesInAADEntitlementManagement.html", "Create and manage a catalog of resources in Microsoft Entra entitlement management"],
  ["Lab_23_AddTermsOfUseAcceptanceReporting.html", "Add terms of use and acceptance reporting"],
  ["Lab_24_ManageTheLifecycleOfExternalUsersInAADIdentityGovernanceSettings%20.html", "Manage the lifecycle of external users in Microsoft Entra Identity Governance settings"],
  ["Lab_25_CreatingAccessReviewsForUsers.html", "Creating Access Reviews for Internal and External Users"],
  ["Lab_26_ConfigurePrivilegedIdentityManagementForAADRoles.html", "Configure Privileged Identity Management for Microsoft Entra roles"],
  ["Lab_27_MicrosoftSentinelKustoQueries.html", "Microsoft Sentinel Kusto Queries for Microsoft Entra data sources"],
  ["Lab_28_MonitorIdentitySecureScore.html", "Monitor and managed security posture with Identity Secure Score"],
]

const officialBase = 'https://microsoftlearning.github.io/SC-300-Identity-and-Access-Administrator/Instructions/Labs/'
const ms = 'https://learn.microsoft.com/en-us/'
const tenant = 'Use an isolated Entra test tenant and the roles specified in the instructions.'
const premium = ' Confirm the required Entra premium or governance feature license.'
const azure = ' An Azure subscription is required for deployed Azure resources. Usage and data ingestion may incur charges.'
const hosted = {
  0: 'Training tenant or provider lab credentials and the supplied course environment.',
  6: 'Test federation configuration and a supported external identity provider.',
  7: ' Windows Server AD DS, a supported Entra Connect host, and test domain accounts.' + azure,
  10: azure + ' Windows and Linux VMs and appropriate Azure RBAC roles.',
  11: azure + ' Entra P2 or ID Governance for eligible Azure role assignments.',
  16: azure + ' Key Vault and a compute identity.',
  17: ' Microsoft Defender for Cloud Apps license and access to a test discovery dataset.',
  18: ' Microsoft Defender for Cloud Apps license and an applicable test app.',
  27: azure + ' Microsoft Sentinel and Log Analytics with Entra data.',
}

const community = [
  [2, 'DvorakPavel/sc300-entra-lab', 'notes/24-administrative-units.md', 'Scope delegated administration with administrative units', 'Compare administrative scope with a directory-wide assignment.', ' Entra P1 for scoped administrators.'],
  [2, 'DvorakPavel/sc300-entra-lab', 'notes/30-custom-security-attributes.md', 'Apply custom security attributes', 'Create and assign a test attribute, then check access and visibility.', ' Attribute Definition and Assignment roles.'],
  [6, 'DvorakPavel/sc300-entra-lab', 'notes/31-cross-tenant-access-settings.md', 'Configure cross-tenant access settings', 'Review inbound and outbound collaboration and trust on partner tenants.', ' A second test tenant for end-to-end verification.'],
  [10, 'mpume-shangase/SC-300-Lab-Series', 'labs/lab05-authentication-methods/README.md', 'Practice authentication methods, MFA and SSPR', 'Pilot TAP and FIDO2 using a scoped test group, and review method registration.', ' Suitable authenticator plus test accounts and feature licenses.'],
  [11, 'DvorakPavel/sc300-entra-lab', 'notes/10-authentication-strengths.md', 'Pilot authentication strengths', 'Compare the methods permitted by a phishing-resistant authentication strength.', ' Entra P1 and an allowed authentication method.'],
  [11, 'DvorakPavel/sc300-entra-lab', 'notes/28-authentication-context.md', 'Apply Conditional Access authentication context', 'Walk through defining and applying an authentication context.', ' Entra P1 and a supported relying application.'],
  [11, 'DvorakPavel/sc300-entra-lab', 'notes/29-ca-session-management.md', 'Practice Conditional Access session management', 'Test sign-in frequency and persistent session behavior. Review the accompanying CAE notes.', ' Entra P1 and a separate test browser session.'],
  [17, 'yaz29/cloud-security-portfolio', 'sc-300-labs/03-single-sign-on-sso/README.md', 'Configure SAML single sign-on', 'Review the setup and test the application from the assigned user’s perspective.', ' Supported test SaaS app.'],
  [18, 'yaz29/cloud-security-portfolio', 'sc-300-labs/12-Admin-Consent-&-Workflow-Approval/README.md', 'Exercise the admin consent workflow', 'Use a test application and review, approve or deny its permission request.', ' App consent reviewers and disposable app registration.'],
  [28, 'mpume-shangase/SC-300-Lab-Series', 'labs/lab10-monitoring-logs-&-identity-secure-score/README.md', 'Investigate Entra logs and Identity Secure Score', 'Filter test sign-ins, inspect audit changes and query Entra data with KQL.', ' Reports Reader or equivalent. Log Analytics portion requires a subscription and may incur charges.'],
  [3, 'Jahny-Robles/Entra-Identity-Lab', '00-substrate/01-entra-w11-build.md', 'Build and verify an Entra-joined Windows 11 VM', 'Practice device join and check device state in Windows. This is a completed exercise within a larger project.', ' Windows 11 Pro or Enterprise VM and supported virtualization.'],
]

const courseOverlap = [
  [3, 'az104-identities', 'AZ-104 · Manage Microsoft Entra ID identities', 'https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator/blob/HEAD/Instructions/Labs/LAB_01-Manage_Entra_ID_Identities.md', 'Create test users and groups and verify dynamic membership. Includes cleanup.', ' Azure subscription and suitable Entra licensing for dynamic groups.', 30],
  [3, 'md102-device-join', 'MD-102 · Configure and verify Entra device join', 'https://github.com/MicrosoftLearning/MD-102T00-Microsoft-365-Endpoint-Administrator/blob/HEAD/Instructions/Labs/Lab01-Foundation.md', 'Use the device-join settings and Entra join portions of the foundation lab. Confirm the resulting device identity.', ' Training tenant, Windows test VM and Intune licensing if enrolling the device.'],
  [28, 'sc200-kql', 'SC-200 · Practice KQL in Microsoft Sentinel', 'https://github.com/MicrosoftLearning/SC-200T00A-Microsoft-Security-Operations-Analyst/blob/HEAD/Instructions/VTD_Demos/04-create-queries-for-microsoft-sentinel-using-kql.md', 'Practice query filters and time windows, then apply them to Entra sign-in or audit records in SC-300 Lab 27.', ' Microsoft demo environment or Sentinel and Log Analytics, which may incur ingestion charges.', 30],
]

const guided = [
  [2, 'MS-102 overlap · Verify a custom domain', 'microsoft-365/admin/setup/add-domain/', 'Use manual DNS verification with a disposable domain. Stop after verifying ownership, before changing mail routing.', ' Microsoft 365 test tenant, domain management access and a test DNS zone. Domain registration may cost money.'],
  [6, 'Cross-tenant synchronization', 'entra/identity/multi-tenant-organizations/cross-tenant-synchronization-configure', 'Configure provisioning and verify a scoped test user.', ' Two test tenants and applicable Entra licenses.'],
  [10, 'Configure certificate-based authentication', 'entra/identity/authentication/how-to-certificate-based-authentication', 'Configure certificate trust and validate a test certificate sign-in.', ' Test PKI, supported certificates and scoped users.'],
  [11, 'Scope a protected action', 'entra/identity/role-based-access-control/protected-actions-add', 'Bind a test permission to an authentication context and verify enforcement.', ' Entra P1, Conditional Access and a supported test action.'],
  [13, 'Deploy the Global Secure Access Windows client', 'entra/global-secure-access/how-to-install-windows-client', 'Install the client on a disposable Windows endpoint and check forwarding.', ' Eligible Global Secure Access license and supported Windows device.'],
  [13, 'Deploy Private Access Quick Access', 'entra/global-secure-access/quickstart-quick-access', 'Configure the connector and verify access to a test internal resource.', ' Eligible Private Access license and connector host.'],
  [13, 'Deploy Microsoft Entra Internet Access', 'entra/global-secure-access/tutorial-internet-access-enable-traffic-forwarding', 'Configure the traffic profile and verify it with a test client.', ' Eligible Internet Access license and supported client.'],
  [26, 'Assign eligibility in PIM for Groups', 'entra/id-governance/privileged-identity-management/groups-assign-member-owner', 'Create an eligible assignment and verify activation and expiry.', ' Entra P2 or ID Governance and an eligible test group.'],
]

export function canonicalLabId(item) {
  const url = new URL(item.url)
  const numbered = url.hostname === 'microsoftlearning.github.io' &&
    url.pathname.includes('/SC-300-Identity-and-Access-Administrator/') && /\/Lab_(\d{2})_/.exec(url.pathname)
  if (numbered) return 'sc300-lab-' + numbered[1]
  return item.sourceGroup ? item.id : 'guided-' + item.id
}

export function labCatalog(resources, studyDays) {
  const aliases = resources.filter(item => item.kind === 'Lab')
  const base = official.map(([filename, title], index) => {
    const id = 'sc300-lab-' + String(index).padStart(2, '0')
    const matches = aliases.filter(item => canonicalLabId(item) === id)
    const item = matches.find(item => item.planDay) || matches[0]
    const domain = index < 8 ? 'identities' : index === 11 || index > 21 ? 'governance' : index >= 16 ? 'workloads' : 'access'
    return { id, domain, title: 'Lab ' + String(index).padStart(2, '0') + ' · ' + title,
      url: officialBase + filename, kind: 'Lab', sourceGroup: 'official', classification: 'Official Microsoft lab',
      detail: item?.detail || 'Follow the course instructions and verify the result in your test environment.',
      requirements: tenant + (hosted[index] || (index >= 8 && index !== 19 && index !== 20 && index !== 21 ? premium : '')),
      mins: item?.mins, aliases: matches.map(item => item.id), checklist: false,
    }
  })
  for (const item of aliases) {
    const id = canonicalLabId(item)
    if (id.startsWith('sc300-lab-')) continue
    const url = item.url.replace(/\/$/, '')
    const match = base.find(lab => lab.url === url)
    if (match) match.aliases.push(item.id)
    else base.push({ ...item, url, id, classification: 'Guided documentation exercise', sourceGroup: 'guided',
      requirements: tenant + ' ' + (studyDays.find(day => day.day === item.planDay)?.note || 'Check the feature license and prerequisites in the instructions.'),
      aliases: [item.id], checklist: false,
    })
  }
  for (const [day, repo, file, title, detail, requirements] of community) {
    base.push({ id: 'community-' + repo.split('/')[1].toLowerCase() + '-' + file.split('/').filter(part => part !== 'README.md').at(-1).split(/[-.]/)[0] + '-' + day,
      kind: 'Lab', domain: studyDays[day - 1].domain, planDay: day, title, detail, requirements: tenant + requirements,
      url: 'https://github.com/' + repo + '/blob/HEAD/' + file.split('/').map(encodeURIComponent).join('/'),
      classification: 'Community lab', sourceGroup: 'community', aliases: [], checklist: false,
    })
  }
  for (const [day, id, title, url, detail, requirements, mins] of courseOverlap) {
    base.push({ id, kind: 'Lab', domain: studyDays[day - 1].domain, planDay: day, title, url, detail, mins,
      requirements: tenant + requirements, classification: 'Official Microsoft lab', sourceGroup: 'official',
      aliases: [], checklist: false,
    })
  }
  for (const [day, title, path, detail, requirements] of guided) {
    base.push({ id: 'exercise-' + path.replace(/\/$/, '').split('/').at(-1), kind: 'Lab', domain: studyDays[day - 1].domain, planDay: day,
      title, detail, requirements: tenant + requirements, url: ms + path, classification: 'Guided documentation exercise',
      sourceGroup: 'guided', aliases: [], checklist: false,
    })
  }
  return base
}

const extras = { 1: [0], 10: [10], 14: [12], 28: [27] }
export function labsForDay(labs, day) {
  return labs.filter(lab => (lab.checklist === false && lab.planDay === day && !lab.aliases.length) ||
    (extras[day] || []).some(number => lab.id === 'sc300-lab-' + String(number).padStart(2, '0')))
}
