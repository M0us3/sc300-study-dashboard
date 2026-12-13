import React, { useState } from 'react'
import { knowledgeChecks } from '../data/knowledgeChecks.js'

export function KnowledgeCheck({ day, state }) {
  const [answer, setAnswer] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [result, setResult] = useState('')
  const [question, explanation] = knowledgeChecks[day.day - 1]

  async function record(correct) {
    const id = 'quiz:' + crypto.randomUUID()
    const saved = await state.save(id, 'quiz', { day: day.day, topic: day.title, domain: day.domain, question, answer, correct })
    if (saved) setResult(correct ? 'Recorded as correct.' : 'Recorded for review.')
  }

  function repeat() {
    setAnswer('')
    setRevealed(false)
    setResult('')
  }

  return <details className="day-video">
    <summary>Optional knowledge check</summary>
    <div className="field">
      <label>{question}<textarea value={answer} maxLength={1200} rows={2}
        onChange={event => setAnswer(event.target.value)} readOnly={revealed} placeholder="Recall your answer before revealing the explanation."/></label>
    </div>
    {!revealed && <button disabled={!answer.trim()} onClick={() => setRevealed(true)}>Submit answer</button>}
    {revealed && <>
      <p>{explanation}</p>
      <a href={day.read.url} target="_blank" rel="noreferrer">Review the Microsoft Learn reading ↗</a>
      {result ? <div className="actions"><span role="status">{result}</span><button onClick={repeat}>Try again</button></div> :
        <div className="actions">
          <button disabled={!state.ready || state.busy || !answer.trim()} onClick={() => record(true)}>I got it right</button>
          <button disabled={!state.ready || state.busy || !answer.trim()} onClick={() => record(false)}>I need review</button>
          <button onClick={repeat}>Try again</button>
        </div>}
    </>}
  </details>
}
