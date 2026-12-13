import { curriculum, examGuide, effectiveDate, supplementalReading } from '../data/curriculum.js'
import { domains } from '../data/resources.js'
import { knowledgeChecks } from '../data/knowledgeChecks.js'

export const tutorModes = {
  'Technical Tutor': 'Explain the selected objective in a practical enterprise IT scenario.',
  'Lab Instructor': 'Use the linked lab instructions. Guide me through one step and ask me to verify the result.',
  'Troubleshooting Coach': 'Begin with one defensive diagnostic check in my test environment. Ask for a redacted result before the next check.',
  'Exam Simulator': 'Ask one original scenario-based SC-300 question. Wait for my answer before explaining it.',
  'Challenge Mode': 'Present one realistic identity administration challenge and wait before revealing the solution.',
  'Focus Coach': 'Give me a concrete two-minute activity I can complete immediately.',
  'Revision Coach': 'Use active recall to revisit one review topic or previously missed question.',
}

export function publicProjectUrl(value) {
  try {
    const url = new URL(value)
    const path = /^\/g\/g-[a-z0-9-]+\/project\/?$/i
    return url.origin === 'https://chatgpt.com' && !url.username && !url.password && path.test(url.pathname)
      ? url.origin + url.pathname : ''
  } catch { return '' }
}

export function stepNumber(value) {
  return /^\s*(?:(?:task|step)\s+)?(\d{1,3}(?:\.\d{1,3}){0,2})(?:\s*(?:[-:.]).*)?\s*$/i.exec(value || '')?.[1] || ''
}

function redact(text) {
  return text.slice(0, 1000)
    .replace(/-----BEGIN [^-\n]+-----[\s\S]*?(?:-----END [^-\n]+-----|$)/gi, '[redacted]')
    .replace(/\b(?:password|passphrase|secret|token|api[-_ ]?key|credential|tenant[-_ ]?id)\b\s*(?:is\s+|[:=]\s*)[^\n,;]+/gi, '[redacted]')
    .replace(/\bBearer\s+\S+/gi, '[redacted]')
    .replace(/\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '[redacted]')
    .replace(/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, '[redacted]')
    .replace(/https?:\/\/\S+|\b[\w.-]+\.onmicrosoft\.com\b|\b(?:sk|sb_secret|ghp|gho)[_-][\w-]+\b|\b[\w./+=-]{28,}\b/gi, '[redacted]')
    .trim()
}

export function makeStudyPrompt({ day, lab, objective, mode, duration, step, instructions, days, records, review }) {
  const domain = lab?.domain || day.domain
  const blueprint = curriculum.find(entry => entry.domain === domain)
  const byDay = blueprint.groups.filter(group => group.days.includes(day.day))
  const choices = (byDay.length ? byDay : blueprint.groups).flatMap(group => group.skills)
  const selected = choices.includes(objective) ? objective : choices[0]
  const errors = Object.values(records).filter(row => row.kind === 'quiz' && row.value.correct === false)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map(row => days.find(candidate => candidate.day === row.value.day || candidate.title === row.value.topic))
    .filter(Boolean)
  const missed = [...new Set(errors)].slice(0, 3).map(candidate => knowledgeChecks[candidate.day - 1][0])
  const topics = review.map(row => days.find(candidate => candidate.day === row.day || candidate.title === row.topic)?.title)
    .filter(Boolean).slice(0, 3)
  const additional = redact(instructions)
  const numberedStep = stepNumber(step)
  const prompt = [
    'You are my personal SC-300 instructor and study coach. I am an experienced IT professional familiar with Active Directory, Microsoft Entra ID, Intune, Microsoft 365, PowerShell, Windows, Linux, and enterprise infrastructure.',
    'I learn best through hands-on practice and short sessions. Give me one concise task, question, or diagnostic action at a time. Use realistic examples and relate new concepts to tools I know. Favor active recall and progressive hints. Wait for my response, then explain mistakes clearly. Encourage independent lab repetition.',
    'Use the supplied official curriculum. Label original exercises. If unsure about a feature, command, license, or exam objective, verify current Microsoft documentation. Never invent or request credentials, secrets, or production access.',
    'Mode: ' + mode + ' · ' + duration + ' minutes\n' + tutorModes[mode],
    'Exam domain: ' + domains.find(entry => entry.id === domain).name + '\nObjective: ' + selected + '\nRoadmap: Day ' + day.day + ' · ' + day.title,
    lab ? 'Lab: ' + lab.title + '\nInstructions: ' + lab.url : '',
    numberedStep ? 'Current lab step: ' + numberedStep : '',
    ['Verified resources (objectives effective ' + effectiveDate + '):', examGuide, blueprint.path, day.read.url,
      ...supplementalReading(day.day).slice(0, 3).map(item => item.url)].join('\n'),
    missed.length ? 'Recent incorrect attempts (curated questions for the recorded topics):\n' + missed.join('\n') : '',
    topics.length ? 'Topics requiring review: ' + [...new Set(topics)].join(', ') : '',
    additional ? 'Additional instructions: ' + additional : '',
  ].filter(Boolean).join('\n\n')
  return { prompt, choices, selected }
}
