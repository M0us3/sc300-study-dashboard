import test from 'node:test'
import assert from 'node:assert/strict'
import { resources } from '../src/data/resources.js'
import { dailyResources, studyDays } from '../src/data/studyPlan.js'
import { curriculum } from '../src/data/curriculum.js'
import { labCatalog } from '../src/data/labs.js'
import { examVideos, trainingVideos } from '../src/data/videos.js'
import { coachHandler } from '../supabase/functions/study-coach/handler.js'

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

const tokenOwner = 'owner'
const requestBody = { requestId: 'bd66c541-2add-4c63-b893-34a5196319b3', action: 'quiz', context: 'MFA', message: '' }
function fixture({ reservation = 'reserved', configured = true, upstream = 200 } = {}) {
  const calls = []
  const send = coachHandler({
    env: name => ({ STUDY_OWNER_USER_ID: tokenOwner, OPENAI_API_KEY: configured ? 'mock' : undefined, SUPABASE_SERVICE_ROLE_KEY: 'mock' })[name],
    authenticate: async (_url, _key, token) => token === 'invalid' ? undefined : token,
    reserve: async (_url, _key, args) => { calls.push(args); return reservation },
    request: async (_url, options) => {
      calls.push(JSON.parse(options.body))
      return Response.json({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify({ text: 'Which method would you choose?', correct: null }) }] }] }, { status: upstream })
    },
  })
  const request = (token, body = requestBody, origin = 'https://m0us3.github.io') => send(new Request('https://example.test', {
    method: 'POST', headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), origin }, body: JSON.stringify(body),
  }))
  return { calls, request }
}

test('coach rejects unknown origins, unsigned and non-owner requests before reserving', async () => {
  const { calls, request } = fixture()
  assert.equal((await request(tokenOwner, requestBody, 'https://other.example')).status, 403)
  assert.equal((await request()).status, 401)
  assert.equal((await request('invalid')).status, 401)
  assert.equal((await request('someone-else')).status, 403)
  assert.equal((await request(tokenOwner, { ...requestBody, action: 'browse' })).status, 400)
  assert.equal((await request(tokenOwner, { ...requestBody, context: '字'.repeat(3000) })).status, 400)
  assert.equal(calls.length, 0)
})

test('coach fails closed for accounting failures, duplicate IDs, quota and missing AI config', async () => {
  for (const [reservation, status] of [[null, 503], ['duplicate', 409], ['limit', 429]]) {
    const { calls, request } = fixture({ reservation })
    assert.equal((await request(tokenOwner)).status, status)
    assert.equal(calls.length, 1)
  }
  const disabled = fixture({ configured: false })
  assert.equal((await disabled.request(tokenOwner)).status, 503)
  assert.equal(disabled.calls.length, 0)
  const unavailable = fixture({ upstream: 500 })
  assert.equal((await unavailable.request(tokenOwner)).status, 502)
  assert.equal(unavailable.calls.length, 2)
})

test('coach reserves conservative cost and submits one bounded non-stored Responses request', async () => {
  const { calls, request } = fixture()
  const result = await request(tokenOwner)
  assert.equal(result.status, 200)
  assert.equal((await result.json()).correct, null)
  assert.equal(calls[0].reserve_cost, 1500)
  assert.equal(calls[0].day_cap, 20)
  assert.equal(calls[0].month_cap, 4500000)
  assert.equal(calls[1].model, 'gpt-6-luna')
  assert.equal(calls[1].store, false)
  assert.equal(calls[1].max_output_tokens, 800)
  assert.equal(calls[1].tools, undefined)
})
