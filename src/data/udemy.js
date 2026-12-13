export const udemyCourseURL = 'https://www.udemy.com/course/sc-300-course-microsoft-identity-and-access-administrator/'

// Topics from the public syllabus. Simulation labels summarize the public listing.
const topics = [
  'Entra directory roles and effective permissions',
  'Entra tenant configuration and administrative units',
  'Entra users, groups and license administration',
  'External collaboration settings',
  'B2B guest invitations and account management',
  'Cross-tenant access and external identity providers',
  'Hybrid identity synchronization and Microsoft Entra Connect Health',
  'Tenant-wide multifactor authentication settings',
  'Configure and deploy self-service password reset (SSPR)',
  'FIDO2 passwordless authentication and Windows Hello for Business',
  'Implement Conditional Access policy assignments and controls',
  'User and sign-in risk policies for Microsoft Entra ID Protection',
  'Global Secure Access clients, Private Access and Internet Access',
  'Troubleshoot Conditional Access and review smart lockout',
  'Create app registrations and configure application authentication',
  'Create managed identities and assign them to Azure resources',
  'Integrate enterprise SaaS applications and manage assignments',
  'Configure API permissions and manage user and admin consent',
  'Configure and analyze Defender for Cloud Apps discovery',
  'Conditional Access App Control, session policies and OAuth app policies',
  'Integrate on-premises apps with Microsoft Entra Application Proxy',
  'Define catalogs and access packages for entitlement management',
  'Terms of use and access package requests',
  'Manage external user lifecycles with identity governance',
  'Implement and configure access reviews',
  'Configure PIM, review audits and plan emergency access',
  'Azure resource roles and eligible assignments with PIM',
  'Sign-in and audit logs, KQL and Identity Secure Score',
]
const simulations = {
  8: 'Enable QR code support and require MFA',
  9: 'Enable SSPR and Email OTP',
  11: 'Conditional Access policy for high-risk Android access',
  12: 'Set user and sign-in risk thresholds in Entra ID Protection',
}

export function udemyForDay(day) {
  return { title: topics[day.day - 1] || day.title, simulation: simulations[day.day], verified: Boolean(topics[day.day - 1]) }
}
