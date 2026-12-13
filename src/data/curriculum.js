export const examGuide = 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-300'
export const assessment = 'https://aka.ms/SC300-PA'
export const effectiveDate = '2026-10-28'
export const verifiedDate = '2026-12-13'
export const weightingNote = 'Microsoft’s summary lists authentication and access management at 25–30%. The detailed heading still says 20–25%.'
const ms = 'https://learn.microsoft.com/en-us/'
const group = (title, days, skills) => ({ title, days, skills: skills.split('|') })
const path = slug => ms + 'training/paths/' + slug + '/'

export const curriculum = [
  { domain: 'identities', path: path('implement-identity-management-solution'), groups: [
    group('Tenant administration', [1, 2], 'Built-in and custom Entra roles|When to delegate with administrative units|Configure and manage administrative units|Evaluate effective role permissions|Entra ID and Microsoft 365 domains|Company branding|Tenant, user, group and device settings'),
    group('Identity administration', [1, 2, 3], 'User lifecycle|Group lifecycle|Custom security attributes|Bulk administration via portal and PowerShell|Device join and registration|Assign, change and report on licenses'),
    group('External users and tenants', [4, 5, 6], 'External collaboration settings|Individual and bulk guest invitations|External account management|Cross-tenant access policies|Cross-tenant synchronization|Federation including SAML and WS-Fed'),
    group('Hybrid identity', [7], 'Entra Connect Sync|Entra Cloud Sync|Password hash synchronization|Pass-through authentication|Seamless SSO|Migration off AD FS|Connect Health'),
  ] },
  { domain: 'access', path: path('implement-authentication-access-management-solution'), groups: [
    group('User authentication', [8, 9, 10, 14], 'Authentication planning|Certificate-based authentication, Temporary Access Pass, Microsoft Authenticator and passkeys (FIDO2)|Tenant-wide MFA|Deploy and configure SSPR|Windows Hello for Business|Disable accounts and revoke sessions|Entra password protection|Entra Kerberos for hybrid identities'),
    group('Conditional Access', [11, 14], 'Policy design|Assignments|Grant and session controls, including authentication strengths|Policy tests and investigation|Session management|Device-enforced restrictions|Continuous Access Evaluation|Authentication context|Protected actions|Policy templates'),
    group('Identity Protection and risk', [8, 12, 14, 16], 'User risk policies|Sign-in risk policies|Authentication methods and MFA registration campaigns|Investigate, monitor and remediate risky users and sign-ins|Investigate, monitor and remediate risky workload identities'),
    group('Global Secure Access', [13], 'Deploy and configure clients|Deploy and operate Private Access|Deploy and operate Internet Access|Deploy and operate the Microsoft 365 traffic profile'),
  ] },
  { domain: 'workloads', path: path('implement-access-management-for-apps'), groups: [
    group('Azure workload identities', [15, 16], 'Choose managed identities, service principals, user identities or managed service accounts|Create managed identities|Assign identities to Azure resources|Use managed identities across Azure resources'),
    group('Enterprise app integration', [17, 18, 21], 'Tenant and app-level settings|Choose Entra roles for enterprise app administration|Publish on-premises apps through Application Proxy|Integrate SaaS apps|Manage users, groups, app roles and assignments|User and administrator consent|Application collections'),
    group('App registration', [15, 18, 21], 'Plan and create app registrations|Application authentication credentials|API permissions|Create application roles'),
    group('Defender for Cloud Apps', [19, 20], 'Cloud Discovery setup and analysis|Connected apps|App-enforced restrictions|Conditional Access App Control|Access and session policies|OAuth app policies|Cloud app catalog'),
  ] },
  { domain: 'governance', path: path('plan-implement-identity-governance-strategy'), groups: [
    group('Entitlement management', [22, 23, 24], 'Entitlement design|Catalog configuration|Access package configuration|Process access requests|Terms of use|External identity lifecycle|Connected organizations'),
    group('Access reviews', [25], 'Plan reviews|Configure reviews|Track review activity|Respond to review activity manually'),
    group('Privileged access', [26, 27], 'Entra role settings and assignments in PIM|Azure resource settings and assignments in PIM|PIM for Groups|Request and approval workflows|PIM audits and reports|Emergency access accounts'),
    group('Identity monitoring', [28, 29], 'Sign-in, audit and provisioning logs|Diagnostic settings for Log Analytics, Storage and Event Hubs|Log Analytics investigations with KQL|Entra workbooks and reports|Track and improve Identity Secure Score'),
  ] },
]

export const readingByDay = {
  2: [['Custom security attributes', 'entra/fundamentals/custom-security-attributes-overview']],
  6: [['Configure cross-tenant synchronization', 'entra/identity/multi-tenant-organizations/cross-tenant-synchronization-configure']],
  7: [['Entra Connect Health', 'entra/identity/hybrid/connect/whatis-azure-ad-connect']],
  10: [['Certificate-based authentication', 'entra/identity/authentication/concept-certificate-based-authentication'], ['Windows Hello for Business cloud Kerberos trust', 'windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust']],
  11: [['Authentication strengths', 'entra/identity/authentication/concept-authentication-strengths'], ['Authentication context', 'entra/identity/conditional-access/concept-conditional-access-cloud-apps#authentication-context'], ['Protected actions', 'entra/identity/role-based-access-control/protected-actions-overview'], ['Continuous Access Evaluation', 'entra/identity/conditional-access/concept-continuous-access-evaluation'], ['Session controls', 'entra/identity/conditional-access/concept-conditional-access-session']],
  12: [['Workload identity risk', 'entra/id-protection/concept-workload-identity-risk']],
  13: [['Client for Windows', 'entra/global-secure-access/how-to-install-windows-client'], ['Private Access', 'entra/global-secure-access/quickstart-quick-access'], ['Internet Access', 'entra/global-secure-access/tutorial-internet-access-enable-traffic-forwarding'], ['Microsoft traffic profile', 'entra/global-secure-access/how-to-manage-microsoft-profile']],
  18: [['Delegated and application permissions', 'entra/identity-platform/permissions-consent-overview']],
  21: [['My Apps collections', 'entra/identity/enterprise-apps/access-panel-collections']],
  26: [['PIM for Groups', 'entra/id-governance/privileged-identity-management/concept-pim-for-groups'], ['Emergency access accounts', 'entra/identity/role-based-access-control/security-emergency-access']],
  28: [['Diagnostic settings', 'entra/identity/monitoring-health/howto-configure-diagnostic-settings'], ['Entra workbooks', 'entra/identity/monitoring-health/howto-use-workbooks']],
}

export function supplementalReading(day) {
  return (readingByDay[day] || []).map(([title, url]) => ({ title, url: ms + url }))
}
