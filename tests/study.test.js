import { knowledgeChecks } from '../src/data/knowledgeChecks.js'
import { nextStudy, reviewFor } from '../src/lib/recommend.js'
import { makeStudyPrompt, publicProjectUrl } from '../src/lib/studyPrompt.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { resources } from '../src/data/resources.js'
import { dailyResources, studyDays } from '../src/data/studyPlan.js'
import { curriculum } from '../src/data/curriculum.js'
import { labCatalog } from '../src/data/labs.js'
import { examVideos, trainingVideos } from '../src/data/videos.js'

test('30 roadmap days retain 60 unique core IDs and have verified video metadata', () => {
  assert.equal(studyDays.length, 30)
  assert.equal(new Set(dailyResources.map(item => item.id)).size, 60)
  assert.equal(new Set(curriculum.flatMap(domain => domain.groups.flatMap(group => group.days))).size, 29)
  assert.equal(trainingVideos.length, 26)
  assert.equal(examVideos.length, 4)
  for (const day of studyDays) {
    assert.match(day.video.url, /^https:\/\/www\.youtube\.com\/watch\?v=/)
    assert.match(day.video.duration, /^\d+(?::\d{2})+$/)
    if (day.video.timestamp) assert.ok(day.video.chapters.some(([time]) => time === day.video.timestamp))
  }
})

test('official lab catalog has 29 numbered labs and maps legacy aliases to one history', () => {
  const labs = labCatalog([...resources, ...dailyResources], studyDays)
  assert.equal(labs.filter(lab => /^sc300-lab-/.test(lab.id)).length, 29)
  assert.equal(new Set(labs.map(lab => lab.id)).size, labs.length)
  assert.equal(new Set(labs.map(lab => lab.url)).size, labs.length)
  const roles = labs.find(lab => lab.id === 'sc300-lab-01')
  assert.deepEqual(roles.aliases, ['users-groups', 'sc300-d01-lab'])
})

test('each roadmap day has an original local question and explanation', () => {
  assert.equal(knowledgeChecks.length, studyDays.length)
  assert.equal(new Set(knowledgeChecks.map(([question]) => question)).size, studyDays.length)
  assert.ok(knowledgeChecks.every(([question, answer]) => question.endsWith('?') && answer.length > 30))
})

test('recommendations prioritize interrupted sessions, unfinished work, reviews and repeats', () => {
  const labs = labCatalog([...resources, ...dailyResources], studyDays)
  const done = Object.fromEntries(dailyResources.map(row => [row.id, '2026-12-12']))
  const input = { done, labs, scheduled: dailyResources, allItems: [...dailyResources, ...labs], days: studyDays, review: [] }
  assert.equal(nextStudy({ ...input, records: {} }).type, 'repeat')
  assert.equal(nextStudy({ ...input, records: {}, review: [{ day: 11 }] }).day.day, 11)
  assert.equal(nextStudy({ ...input, done: {}, records: {} }).type, 'scheduled')
  const records = { a: { kind: 'attempt', value: { labId: labs[0].id } } }
  assert.equal(nextStudy({ ...input, done: {}, records }).type, 'attempt')
  records.f = { kind: 'focus', value: { itemId: dailyResources[6].id } }
  assert.equal(nextStudy({ ...input, done: {}, records }).type, 'session')
})

test('recorded misses and subsequent correct answers progress through one, three and seven days', () => {
  const records = {}
  const answer = (day, correct) => ({ kind: 'quiz', updated_at: '2026-12-' + String(day).padStart(2, '0') + 'T00:00:00Z',
    value: { topic: 'Entra roles', domain: 'identities', day: 1, correct } })
  records.miss = answer(10, false)
  assert.equal(reviewFor(records, Date.parse('2026-12-10'))[0].stage, -1)
  for (const [date, delay] of [[11, 1], [12, 3], [15, 7]]) {
    records[date] = answer(date, true)
    assert.equal(reviewFor(records, Date.parse('2026-12-' + date)).length, 0)
    assert.equal(reviewFor(records, Date.parse('2026-12-' + (date + delay)))[0].day, 1)
  }
})

test('prompts use approved study references without copying saved notes or private input identifiers', () => {
  const day = studyDays[10]
  const privateId = '996f0b5a-4f60-4c8a-9bb6-9c25e1e2b3ee'
  const { prompt } = makeStudyPrompt({
    day, lab: day.lab, mode: 'Lab Instructor', duration: 15, step: 'Step 3: private note',
    instructions: 'Keep it brief. Contact private@example.test. Tenant ID: ' + privateId,
    days: studyDays, records: { q: { kind: 'quiz', updated_at: '2026-12-11', value: { day: 11, correct: false, answer: 'Private saved answer' } } },
    review: [{ day: 11 }],
  })
  assert.match(prompt, /Conditional Access/)
  assert.match(prompt, /Current lab step: 3/)
  assert.match(prompt, /microsoftlearning\.github\.io/)
  assert.match(prompt, /Recent incorrect attempts/)
  assert.doesNotMatch(prompt, /Private saved answer|private note|private@example|996f0b5a/)
  assert.equal(publicProjectUrl('https://chatgpt.com/g/g-p-example/project?foo=bar'), 'https://chatgpt.com/g/g-p-example/project')
  assert.equal(publicProjectUrl('https://chatgpt.com.evil.example/g/g-p-example/project'), '')
})
