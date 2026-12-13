export const microsoftPlaylist = 'https://www.youtube.com/playlist?list=PLahhVEj9XNTf6lWUbZLBNULQ7uVqM5Sad'
const video = ([id, title, duration, topic, chapters]) => ({ id, title, duration, topic, chapters, url: 'https://www.youtube.com/watch?v=' + id, source: 'Microsoft Learn' })
export const trainingVideos = [
  ["i5WK22EPUBc", "Course Preview | SC-300 | Microsoft Identity and Access Administrator", "4:50", "Preview", []],
  ["M56hs63HSOg", "Course introduction | SC-300 | Episode 1", "3:26", "Course overview", [["00:00", "Course Intro"], ["1:33", "Course Summary"], ["2:20", "Identity & Access Admin Role"]]],
  ["M5xKDTYQCgY", "Explore identity | SC-300 | Episode 2", "26:00", "Identity fundamentals", []],
  ["PG0eBWvzaHY", "Implement an identity management solution Part 1 | SC-300 | Episode 3", "1:15:57", "Users, groups, devices and attributes", []],
  ["sng4YGEDpWU", "Implement an identity management solution Part 2 | SC-300 | Episode 4", "41:06", "Licensing and custom attributes", []],
  ["nXW_9qk4lMo", "Implement an identity management solution Part 3 | SC-300 | Episode 5", "18:06", "External collaboration and federation", []],
  ["zSo4Kmx6uuc", "Implement an identity management solution Part 4 | SC-300 | Episode 6", "22:02", "Hybrid identity and Connect", []],
  ["DBUQiIpHaRs", "Multifactor authentication introduction | SC-300 | Episode 7", "1:25", "MFA overview", []],
  ["dNujOeprOfE", "Multifactor authentication | SC-300 | Episode 8", "15:23", "MFA deployment", []],
  ["0pTpEFI0zfI", "Authentication methods | SC-300 | Episode 9", "22:13", "Authentication methods", []],
  ["8zdMUJJIHD0", "Self-service password reset (SSPR) | SC-300 | Episode 10", "12:50", "SSPR", []],
  ["F8qxoEdm_yQ", "Disable accounts, password protection, and Smart Lockout | SC-300 | Episode 11", "19:36", "Smart lockout and session revocation", []],
  ["7a_OBIcqyEw", "Conditional Access | SC-300 | Episode 12", "49:51", "Conditional Access", []],
  ["0Sf7c4OKGxY", "Microsoft Entra ID Protection | SC-300 | Episode 13", "24:56", "Identity Protection", []],
  ["_9ns92u5eh8", "Microsoft Defender for Identity SC-300 | Episode 14", "7:46", "Defender for Identity", []],
  ["iNdoPleqcCY", "Azure roles and managed identities | SC-300 | Episode 15", "34:52", "Azure RBAC and managed identities", []],
  ["BvQzwJ7OjAY", "Azure Key Vault | SC-300 | Episode 16", "15:54", "Key Vault", []],
  ["UpGNLS3IHPc", "Global Secure Access | SC-300 | Episode 17", "4:47", "Global Secure Access", []],
  ["8CRWFUhwcsk", "Implement access management for apps: Introduction | SC-300 | Episode 18", "1:03", "App access overview", []],
  ["FG9Ayqhxrpk", "Microsoft Defender for Cloud Apps | SC-300 | Episode 19", "24:59", "Defender for Cloud Apps", []],
  ["wfqjGi92SBc", "App registration in Microsoft Entra ID | SC-300 | Episode 20", "31:30", "App registration", []],
  ["Esm3XVImQs0", "Enterprise apps in Microsoft Entra ID | SC-300 | Episode 21", "44:35", "Enterprise apps and consent", []],
  ["lgA--cDKKBI", "Entitlement management | SC-300 | Episode 22", "52:25", "Entitlement management", []],
  ["kn4pyFeDlKE", "Access review | SC-300 | Episode 23", "11:51", "Access reviews", []],
  ["odJLJH8jfTU", "Privileged Identity Management (PIM) | SC-300 | Episode 24", "33:52", "PIM", []],
  ["-tphka3Upss", "Monitor and maintain Entra ID | SC-300 | Episode 25", "20:00", "Monitoring and Secure Score", []],
].map(video)
export const examVideos = [
  ["Dr46_Kv6bwQ", "Preparing for Exam SC-300: Implement and manage user identities (1 of 4)", "17:44", "User identities", [["0:00", "Introduction"], ["0:40", "Certification Journey"], ["1:53", "Exam Objective Domains"], ["3:03", "Implement and manage user identities"], ["3:44", "1.1 Configure and manage a Microsoft Entra tenant"], ["7:17", "1.2 Create, configure, and manage Microsoft Entra identities"], ["10:44", "1.3 Implement and manage identities for external users and tenants"], ["14:02", "1.4 Implement and manage hybrid identity"], ["16:52", "Recap"]]],
  ["hmv_BKxxZE4", "Preparing for SC-300: Implement authentication and access management (Part 2 of 4)", "15:41", "Authentication and access", [["00:00", "Introduction"], ["01:49", "2.1 Plan, implement, and manage Microsoft Entra ID user authentication"], ["06:11", "2.2 Plan, implement, and manage Microsoft Entra ID conditional access"], ["09:48", "2.3 Manage risk by using Microsoft Entra ID Identity Protection"], ["11:35", "2.4 Implement access management for Azure resources by using Azure roles"], ["13:03", "2.5 Implement Global Secure Access "], ["14:40", "Recap"]]],
  ["aPH62WFFP6M", "Preparing for Exam SC-300: Plan and implement workload identities (3 of 4)", "11:46", "Workload identities", [["0:00", "Introduction"], ["0:44", "Plan and implement workload identities"], ["1:02", "3.1 Plan and implement identities for applications and Azure workloads"], ["2:54", "3.2 Plan, implement, and monitor the integration of enterprise applications"], ["6:52", "3.3 Plan and implement app registrations"], ["8:22", "3.4 Manage and monitor app access by using Microsoft Defender for Cloud Apps"], ["10:58", "Recap"]]],
  ["LJpmDo6QIm8", "Preparing for Exam SC-300: Plan and automate identity governance (4 of 4)", "16:00", "Identity governance", [["0:00", "Introduction"], ["0:41", "Plan and automate identity governance"], ["0:58", "4.1 Plan and implement entitlement management in Microsoft Entra"], ["3:28", "4.2 Plan, implement, and manage access reviews in Microsoft Entra"], ["6:51", "4.3 Plan and implement privileged access"], ["11:36", "4.4 Monitor identity activity by using logs, workbooks, and reports"], ["14:51", "Recap"]]],
].map(video)

const t = trainingVideos
const e = examVideos
// Episode 1 is t[1]; the preview is t[0]. Prep timestamps come from the published chapters.
const daily = [
  [e[0], '3:44'], [e[0], '3:44'], [t[4]], [t[5]], [t[5]], [e[0], '10:44'], [t[6]],
  [t[8]], [t[10]], [t[9]], [t[12]], [t[13]], [t[17]], [t[11]],
  [t[20]], [t[15]], [t[21]], [e[2], '2:54'], [t[19]], [e[2], '8:22'], [t[21]],
  [t[22]], [e[3], '0:58'], [t[22]], [t[23]], [t[24]], [e[3], '6:51'], [t[25]],
  [e[3], '11:36'], [e[0], '0:40'],
]

export function chapterUrl(video, time) {
  const seconds = time.split(':').reduce((total, part) => total * 60 + Number(part), 0)
  return video.url + '&t=' + seconds + 's'
}

export function dayVideo(day) {
  const [entry, timestamp] = daily[day - 1]
  return { ...entry, url: timestamp ? chapterUrl(entry, timestamp) : entry.url, timestamp }
}
