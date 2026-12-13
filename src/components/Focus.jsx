import React, { useEffect, useState } from 'react'
import { remainingMs } from '../lib/studyState.js'

const recovery = {
  Read: 'Read one paragraph and explain its main idea aloud.',
  Lab: 'Read the next lab step and identify what you need to verify.',
  Practice: 'Answer one question and explain your reasoning.',
}

export function Focus({ state, active, item, next, done, toggle, disabled, onExit, onPrompt }) {
  const [minutes, setMinutes] = useState(25)
  const [now, setNow] = useState(Date.now)
  const [short, setShort] = useState(false)
  const timer = active?.value
  const running = Boolean(timer?.endsAt && !timer.finishedAt)

  useEffect(() => {
    setNow(Date.now())
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [running, timer?.endsAt])

  const activity = timer ? item : next
  const ms = timer ? remainingMs(timer, now) : minutes * 60000
  const seconds = Math.ceil(ms / 1000)
  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  const duration = timer?.duration || minutes * 60000
  const locked = !state.ready || state.busy
  const patch = changes => state.save(active.id, 'focus', { ...timer, ...changes })
  const studyMs = () => timer.phase === 'break' ? timer.studyMs : timer.duration - remainingMs(timer)

  return <section className="focus-session section" aria-label="Focus mode">
    <div className="section-title"><h2>Focus session</h2><button onClick={onExit}>Return to dashboard</button></div>
    {activity ? <>
      <h3>{activity.title}</h3>
      <p>{activity.detail}</p>
      <a href={activity.url} target="_blank" rel="noreferrer">Open activity ↗</a>
      <div className="actions">
        <button onClick={() => onPrompt(activity, null, timer?.studyDuration || (timer?.phase !== 'break' && timer?.duration) || duration)}>Study Prompt</button>
        {activity.checklist !== false && <button disabled={disabled} onClick={() => toggle(activity)}>{done ? '✓ Activity complete' : 'Mark activity done'}</button>}
      </div>
    </> : <p>Choose an activity from the roadmap or Lab Library.</p>}
    <div className="timer" aria-label={timer?.phase === 'break' ? 'Break timer' : 'Study timer'} role="timer">{clock}</div>
    <progress aria-label="Session elapsed" value={Math.max(0, duration - ms)} max={duration}/>
    {timer?.phase === 'break' && <p>Five-minute break</p>}
    {timer && ms === 0 && <p role="status">Time is up. Finish when you’re ready.</p>}
    <div className="actions">
      {!timer && <>
        <label>Duration <select value={minutes} onChange={e => setMinutes(Number(e.target.value))}>
          {[15, 25, 45].map(value => <option key={value} value={value}>{value} minutes</option>)}
        </select></label>
        <button className="primary" disabled={locked || !activity} onClick={() => state.save('focus:' + crypto.randomUUID(), 'focus', {
          itemId: activity.id, phase: 'study', startedAt: new Date().toISOString(), endsAt: Date.now() + duration, remaining: duration, duration, studyDuration: duration,
        })}>Start timer</button>
      </>}
      {timer && <>
        {ms > 0 && (running ?
          <button disabled={locked} onClick={() => patch({ endsAt: null, remaining: remainingMs(timer) })}>Pause</button> :
          <button disabled={locked} onClick={() => patch({ endsAt: Date.now() + timer.remaining })}>Resume</button>)}
        <button disabled={locked} onClick={() => patch({ endsAt: null, remaining: remainingMs(timer), studyMs: studyMs(), finishedAt: new Date().toISOString() })}>Finish</button>
        {timer.phase !== 'break' && <button disabled={locked} onClick={() => patch({ phase: 'break', studyMs: studyMs(), duration: 300000, remaining: 300000, endsAt: Date.now() + 300000 })}>Take a five-minute break</button>}
      </>}
      <button className="primary" onClick={() => setShort(true)}>I'm losing focus</button>
    </div>
    {short && <p role="status"><strong>Try this for two minutes.</strong> {recovery[activity?.kind] || 'Explain one concept from memory, then check your notes.'}</p>}
  </section>
}
