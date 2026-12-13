import React, { useMemo, useState } from 'react'
import { domains } from '../data/resources.js'
import { canonicalLabId } from '../data/labs.js'

const date = time => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function LabLibrary({ labs, state, done, initialLab, onFocus, onPrompt }) {
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('all')
  const [status, setStatus] = useState('all')
  const [source, setSource] = useState('all')
  const [selected, setSelected] = useState(initialLab)
  const [favorites, setFavorites] = useState(false)
  const attempts = useMemo(() => {
    const grouped = new Map()
    for (const row of Object.values(state.records)) {
      if (row.kind !== 'attempt') continue
      const list = grouped.get(row.value.labId) || []
      list.push(row)
      grouped.set(row.value.labId, list)
    }
    return grouped
  }, [state.records])

  const filtered = labs.filter(lab => {
    const list = attempts.get(lab.id) || []
    const complete = list.some(row => row.value.finishedAt) || lab.aliases.some(id => done[id])
    const ongoing = list.some(row => !row.value.finishedAt)
    return (domain === 'all' || lab.domain === domain) &&
      (source === 'all' || lab.sourceGroup === source) &&
      (status === 'all' || (status === 'completed' && complete) || (status === 'new' && !complete && !ongoing) || (status === 'ongoing' && ongoing)) &&
      (!favorites || state.records['lab:' + lab.id]?.value.favorite) &&
      (lab.title + ' ' + lab.detail + ' ' + (lab.topics || '')).toLowerCase().includes(query.trim().toLowerCase())
  })

  return <section className="section" id="lab-library">
    <div className="section-title"><h2>Lab Library</h2><span>{filtered.length} labs</span></div>
    <div className="toolbar lab-filters">
      <input aria-label="Search labs" placeholder="Search by title or topic…" value={query} onChange={e => setQuery(e.target.value)}/>
      <select aria-label="Lab domain" value={domain} onChange={e => setDomain(e.target.value)}>
        <option value="all">All domains</option>{domains.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <select aria-label="Completion status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="all">Any completion status</option><option value="completed">Completed</option><option value="new">Not started</option><option value="ongoing">In progress</option>
      </select>
      <select aria-label="Lab source" value={source} onChange={e => setSource(e.target.value)}>
        <option value="all">All sources</option><option value="official">Official Microsoft labs</option><option value="community">Community</option><option value="guided">Microsoft guided exercises</option>
      </select>
      <label className="check"><input type="checkbox" checked={favorites} onChange={e => setFavorites(e.target.checked)}/> Favorites</label>
    </div>
    <div className="day-list">{filtered.map(lab => <LabRow key={lab.id} lab={lab} state={state}
      attempts={attempts.get(lab.id) || []} legacy={lab.aliases.map(id => done[id]).filter(Boolean).sort().at(-1)}
      selected={selected === lab.id} onSelect={() => setSelected(selected === lab.id ? null : lab.id)}
      onFocus={onFocus} onPrompt={onPrompt}/>)}</div>
    {filtered.length === 0 && <p>No labs match these filters.</p>}
  </section>
}

function LabRow({ lab, state, attempts, legacy, selected, onSelect, onFocus, onPrompt }) {
  const ongoing = attempts.find(row => !row.value.finishedAt)
  const finished = attempts.filter(row => row.value.finishedAt).sort((a, b) => b.value.finishedAt.localeCompare(a.value.finishedAt))
  const id = 'lab:' + lab.id
  const record = state.records[id]
  const settings = record?.value || {}
  const [notes, setNotes] = useState(null)
  const [position, setPosition] = useState(null)
  const locked = !state.ready || state.busy
  const latest = [finished[0]?.value.finishedAt, legacy].filter(Boolean).sort().at(-1)

  async function start() {
    if (await state.save('attempt:' + crypto.randomUUID(), 'attempt', { labId: lab.id, startedAt: new Date().toISOString(), position: '' })) setPosition(null)
  }

  async function updateAttempt(finish) {
    if (await state.save(ongoing.id, 'attempt', {
      ...ongoing.value, position: position?.text ?? ongoing.value.position,
      ...(finish ? { finishedAt: new Date().toISOString() } : {}),
    }, position?.base || ongoing)) setPosition(null)
  }

  return <article className="day-card">
    <button className="day-head" aria-expanded={selected} onClick={onSelect}><span className="day-head-label">
      <strong>{settings.favorite ? '★ ' : ''}{lab.title}</strong>
      <small>{lab.classification}{lab.mins ? ' · ~' + lab.mins + ' min' : ''} · {finished.length} recorded {finished.length === 1 ? 'completion' : 'completions'}{legacy ? ' · Checklist complete' : ''}{ongoing ? ' · In progress' : ''}</small>
    </span><span aria-hidden="true">{selected ? '−' : '+'}</span></button>
    {selected && <div className="day-body">
      <p>{lab.detail}</p>
      <p><strong>Prerequisites</strong> {lab.requirements}</p>
      <a href={lab.url} target="_blank" rel="noreferrer">Open instructions ↗</a>
      {latest && <p>Last completed {date(latest)}</p>}
      <div className="actions">
        {ongoing ? <a href={lab.url} target="_blank" rel="noreferrer">Resume lab ↗</a> :
          <button className="primary" disabled={locked} onClick={start}>{finished.length || legacy ? 'Repeat Lab' : 'Start Lab'}</button>}
        <button onClick={() => onFocus(lab)}>Focus on lab</button>
        <button onClick={() => onPrompt(lab)}>Study Prompt</button>
        <button aria-pressed={Boolean(settings.favorite)} disabled={locked} onClick={() => state.save(id, 'lab', { ...settings, favorite: !settings.favorite })}>Favorite</button>
      </div>
      {ongoing && <div className="field">
        <label>Current lab step <input value={position?.text ?? ongoing.value.position} maxLength={240} onChange={e => setPosition({ text: e.target.value, base: position?.base || ongoing })} placeholder="Where did you stop?"/></label>
        <div className="actions"><button disabled={locked || position === null} onClick={() => updateAttempt(false)}>Save position</button>
          <button className="primary" disabled={locked} onClick={() => updateAttempt(true)}>Complete attempt</button></div>
      </div>}
      <div className="field">
        <label>Personal lab notes<textarea maxLength={3000} rows={3} value={notes?.text ?? settings.notes ?? ''} onChange={e => setNotes({ text: e.target.value, base: notes ? notes.base : record || null, settings: notes?.settings || settings })}/></label>
        <div className="actions"><button disabled={locked || !notes} onClick={async () => { if (await state.save(id, 'lab', { ...notes.settings, notes: notes.text }, notes.base)) setNotes(null) }}>Save notes</button>
          {notes && <button onClick={() => setNotes(null)}>Discard draft</button>}</div>
      </div>
      <label>Personal difficulty <select value={settings.difficulty || ''} disabled={locked}
        onChange={event => state.save(id, 'lab', { ...settings, difficulty: event.target.value })}>
        <option value="">Unrated</option><option value="easy">Easy</option>
        <option value="moderate">Moderate</option><option value="hard">Hard</option>
      </select></label>
      {finished.length > 0 && <details><summary>Previous attempts</summary><ul>{finished.map(row => <li key={row.id}>{date(row.value.startedAt)} → {date(row.value.finishedAt)}{row.value.position ? ' · ' + row.value.position : ''}</li>)}</ul></details>}
    </div>}
  </article>
}

export function labForItem(labs, item) {
  return labs.find(lab => lab.id === canonicalLabId(item))
}
