import React, { useRef, useState } from 'react'
import { makeStudyPrompt, publicProjectUrl, stepNumber, tutorModes } from '../lib/studyPrompt.js'

const shortcuts = [
  ['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/'], ['Gemini', 'https://gemini.google.com/'],
]

export function StudyPrompt({ target, days, review, state, onClose }) {
  const [dayNumber, setDayNumber] = useState(target.day?.day || 1)
  const [mode, setMode] = useState(target.lab ? 'Lab Instructor' : 'Technical Tutor')
  const [duration, setDuration] = useState(target.duration || 25)
  const [objective, setObjective] = useState('')
  const [step, setStep] = useState(stepNumber(target.position))
  const [instructions, setInstructions] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [project, setProject] = useState(() => localStorage.getItem('sc300-chatgpt-project') || '')
  const [projectStatus, setProjectStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [outcome, setOutcome] = useState('')
  const [saved, setSaved] = useState('')
  const preview = useRef(null)
  const day = days.find(item => item.day === dayNumber)
  const lab = dayNumber === target.day?.day ? target.lab || day.lab : day.lab
  const { prompt, choices, selected } = makeStudyPrompt({
    day, lab, objective, mode, duration, step, instructions, days, records: state.records, review,
  })
  const projectLink = publicProjectUrl(localStorage.getItem('sc300-chatgpt-project') || '')
  const prior = Object.values(state.records).filter(row => row.kind === 'quiz' && row.value.source === 'external' && row.value.day === dayNumber)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopyStatus('Prompt copied.')
    } catch {
      preview.current.focus()
      preview.current.select()
      setCopyStatus('Prompt selected. Use your device’s Copy command.')
    }
  }

  async function saveTutoring(event) {
    event.preventDefault()
    if (!notes.trim() && !outcome) return
    const result = await state.save('quiz:' + crypto.randomUUID(), 'quiz', {
      day: dayNumber, topic: day.title, domain: day.domain, objective: selected, source: 'external',
      notes: notes.trim(), correct: outcome === '' ? null : outcome === 'correct',
    })
    if (result) { setSaved('Study result saved.'); setNotes(''); setOutcome('') }
  }

  return <section className="section focus-session" id="study-prompt" aria-label="Study Prompt Generator">
    <div className="section-title"><h2>Study Prompt Generator</h2><button onClick={onClose}>Back to study</button></div>
    <div className="actions">
      <label>Study day <select value={dayNumber} onChange={e => { setDayNumber(Number(e.target.value)); setStep(''); setObjective(''); setCopyStatus(''); setNotes(''); setOutcome(''); setSaved('') }}>
        {days.map(item => <option key={item.day} value={item.day}>Day {item.day} · {item.title}</option>)}
      </select></label>
      <label>Tutoring mode <select value={mode} onChange={e => { setMode(e.target.value); setCopyStatus('') }}>
        {Object.keys(tutorModes).map(item => <option key={item}>{item}</option>)}
      </select></label>
      <label>Duration <select value={duration} onChange={e => setDuration(Number(e.target.value))}>
        {[15, 25, 45].map(item => <option key={item} value={item}>{item} minutes</option>)}
      </select></label>
    </div>
    <div className="field"><label>Exam objective <select value={selected} onChange={e => setObjective(e.target.value)}>
      {choices.map(choice => <option key={choice}>{choice}</option>)}
    </select></label></div>
    <div className="field"><label>Lab step number (optional)<input value={step} maxLength={11} inputMode="decimal"
      onChange={e => setStep(e.target.value.replace(/[^\d.]/g, ''))}/></label></div>
    <div className="field"><label>Additional instructions<textarea rows={2} maxLength={1000} value={instructions} onChange={e => setInstructions(e.target.value)}/></label>
      <small>Use generic examples. Keep personal details, credentials, and tenant information out of your instructions.</small></div>
    <label>Prompt preview<textarea readOnly rows={12} ref={preview} value={prompt}/></label>
    <div className="actions"><button className="primary" onClick={copy}>Copy Prompt</button><span role="status">{copyStatus}</span></div>
    <details className="day-video"><summary>Optional assistant shortcuts</summary>
      <div className="actions">{shortcuts.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}
        {projectLink && <a href={projectLink} target="_blank" rel="noreferrer">My SC-300 project ↗</a>}</div>
      <div className="field"><label>ChatGPT project URL<input type="url" value={project} maxLength={300} onChange={e => setProject(e.target.value)}/></label></div>
      <button onClick={() => {
        const url = publicProjectUrl(project.trim())
        if (project.trim() && !url) { setProjectStatus('Enter a ChatGPT project URL ending in /project.'); return }
        if (url) localStorage.setItem('sc300-chatgpt-project', url)
        else localStorage.removeItem('sc300-chatgpt-project')
        setProject(url)
        setProjectStatus(url ? 'Shortcut saved on this device.' : 'Shortcut cleared.')
      }}>Save shortcut</button> <span role="status">{projectStatus}</span>
    </details>
    <details className="day-video"><summary>Record a tutoring result or explanation</summary>
      <form onSubmit={saveTutoring}>
        <div className="field"><label>Private study notes<textarea value={notes} rows={3} maxLength={3000} onChange={e => { setNotes(e.target.value); setSaved('') }}/></label></div>
        <label>Outcome <select value={outcome} onChange={e => { setOutcome(e.target.value); setSaved('') }}>
          <option value="">Notes only</option><option value="correct">Correct</option><option value="review">Needs review</option>
        </select></label>
        <div className="actions"><button disabled={!state.ready || state.busy || !(notes.trim() || outcome)}>Save tutoring result</button><span role="status">{saved}</span></div>
      </form>
      {prior.length > 0 && <ul>{prior.map(row => <li key={row.id}><strong>{row.value.correct === null ? 'Notes' : row.value.correct ? 'Correct' : 'Needs review'}</strong> · {new Date(row.updated_at).toLocaleDateString()}<p className="study-notes">{row.value.notes}</p></li>)}</ul>}
    </details>
  </section>
}
