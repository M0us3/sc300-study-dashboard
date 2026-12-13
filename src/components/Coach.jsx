import React, { useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { curriculum, examGuide } from '../data/curriculum.js'

const options = [
  ['explain', 'Explain this'], ['guide', 'Guide me through this lab'], ['quiz', 'Quiz me'],
  ['challenge', 'Challenge me'], ['hint', 'Give me a hint'], ['troubleshoot', 'Help me troubleshoot'],
  ['remember', 'What should I remember?'],
]

export function Coach({ target, state, focus, review, days, onClose }) {
  const { item, position, day } = target
  const domain = item?.domain || day?.domain || 'identities'
  const topic = day?.title || item?.title || 'SC-300 objectives'
  const id = 'coach:latest'
  const saved = state.records[id]
  const key = item?.id || (day ? 'day:' + day.day : 'general')
  const previous = saved?.value.key === key ? saved.value : {}
  const [temporary, setTemporary] = useState(null)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const turn = temporary || previous
  const activeQuiz = turn.question && !turn.answered
  const recent = Object.values(state.records).filter(row => row.kind === 'quiz' && !row.value.correct)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 2).map(row => row.value.question.slice(0, 120))
  const objectives = curriculum.find(group => group.domain === domain)?.groups.filter(group => !day || group.days.includes(day.day))
    .map(group => group.title + ' · ' + group.skills.join(', ')).join(' ').slice(0, 470)

  async function ask(action) {
    if (lock.current || (action === 'answer' && !input.trim())) return
    lock.current = true
    setBusy(true)
    setError('')
    const requestId = crypto.randomUUID()
    const requestText = input.trim()
    const originalDay = day || days.find(candidate => candidate.title === topic)
    const context = [
      'Current SC-300 guide ' + examGuide,
      'Objective: ' + (objectives || topic),
      'Lesson: ' + topic,
      day ? 'Microsoft reading: ' + day.read.url : '',
      item ? 'Resource: ' + item.title + ' ' + item.url : '',
      'Lab position: ' + (position || 'unspecified'),
      focus ? 'Focus activity: ' + focus.value.itemId + ' (' + focus.value.phase + ')' : '',
      recent.length ? 'Recent incorrect questions: ' + recent.join(' / ') : '',
      review.length ? 'Review topics: ' + review.slice(0, 3).map(row => row.topic).join(', ') : '',
      turn.question ? 'Current quiz question: ' + turn.question.slice(0, 460) : '',
      turn.text && action !== 'answer' ? 'Last coach reply: ' + turn.text.slice(0, 270) : '',
    ].filter(Boolean).join('\n').slice(0, 2400)
    try {
      const { data, error: failure } = await supabase.functions.invoke('study-coach', { body: { requestId, action, context, message: requestText } })
      if (failure) {
        const payload = await failure.context?.json?.().catch(() => null)
        throw Error(payload?.error || 'Study coach unavailable. Try again when ready.')
      }
      const next = {
        key, text: data.text,
        question: action === 'quiz' ? data.text : turn.question || '',
        answered: action === 'answer' || (action !== 'quiz' && Boolean(turn.answered)),
      }
      setTemporary(next)
      setInput('')
      let recorded = true
      if (action === 'answer') {
        recorded = await state.save('quiz:' + requestId, 'quiz', {
          topic, domain, day: originalDay?.day || null, question: turn.question, answer: requestText, correct: data.correct,
        })
      }
      if (recorded) {
        if (await state.save(id, 'coach', next, saved)) setTemporary(null)
      } else setError('The answer was graded. Retry its save to record the result.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return <section className="coach section" aria-label="AI Study Coach">
    <div className="section-title"><h2>AI Study Coach</h2><button onClick={onClose}>Close coach</button></div>
    <p>{topic}</p>
    <div className="actions">{options.map(([key, label]) => <button key={key} disabled={busy || state.busy || !state.ready} onClick={() => ask(key)}>{label}</button>)}</div>
    {activeQuiz && turn.text !== turn.question && <p>{turn.question}</p>}
    {turn.text && <p className="coach-reply" aria-live="polite">{turn.text}</p>}
    {busy && <p role="status">Coach is responding…</p>}
    {error && <p role="alert" className="error">{error}</p>}
    <form onSubmit={event => { event.preventDefault(); ask(activeQuiz ? 'answer' : 'explain') }}>
      <label>{activeQuiz ? 'Your answer' : 'Your question'}<textarea rows={3} maxLength={1200} value={input} onChange={e => setInput(e.target.value)} placeholder="Leave out credentials and tenant secrets."/></label>
      <button className="primary" disabled={busy || state.busy || !state.ready || !input.trim()}>{activeQuiz ? 'Submit answer' : 'Ask coach'}</button>
    </form>
  </section>
}
