import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { supabase, configured } from './lib/supabase.js'
import { useStudyState } from './lib/studyState.js'
import { nextStudy, reviewFor } from './lib/recommend.js'
import { domains, resources as starterResources } from './data/resources.js'
import { weeks, studyDays, dailyResources, extraResources } from './data/studyPlan.js'
import { curriculum, examGuide, effectiveDate, verifiedDate, weightingNote, supplementalReading } from './data/curriculum.js'
import { microsoftPlaylist, examVideos, trainingVideos, chapterUrl } from './data/videos.js'
import { labCatalog, labsForDay } from './data/labs.js'
import { udemyCourseURL, udemyForDay } from './data/udemy.js'
import { Appearance } from './components/Appearance.jsx'
import { AuthForm } from './components/Auth.jsx'
import { LabLibrary, labForItem } from './components/LabLibrary.jsx'
import { Focus } from './components/Focus.jsx'
import { StudyCoach } from './components/StudyCoach.jsx'
import { StudyPrompt } from './components/StudyPrompt.jsx'
import { KnowledgeCheck } from './components/KnowledgeCheck.jsx'
import './styles.css'

const resources = [...starterResources, ...dailyResources, ...extraResources]
const labs = labCatalog(resources, studyDays)
const scheduled = studyDays.flatMap(day => [day.lab, day.read])
const allItems = [...resources, ...labs]
const types = ['All', 'Lab', 'Read', 'Video', 'Practice']

function Link({ url, children, className }) {
  return <a className={className} href={url} target="_blank" rel="noopener noreferrer">{children} ↗</a>
}

function scrollToSection(id) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
}

function Dashboard({ session, onPassword, appearance }) {
  const uid = session.user.id
  const state = useStudyState(uid)
  const [done, setDone] = useState({})
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(null)
  const [saving, setSaving] = useState('')
  const [domain, setDomain] = useState('all')
  const [kind, setKind] = useState('All')
  const [query, setQuery] = useState('')
  const [week, setWeek] = useState(1)
  const [openDay, setOpenDay] = useState(1)
  const [view, setView] = useState('dashboard')
  const [selectedLab, setSelectedLab] = useState(null)
  const [focusChoice, setFocusChoice] = useState(null)
  const [promptTarget, setPromptTarget] = useState(null)
  const write = useRef(false)
  const progressRequest = useRef(0)

  async function refreshProgress() {
    const request = ++progressRequest.current
    const { data, error: failure } = await supabase.from('study_progress').select('item_id, completed_at').eq('user_id', uid)
    if (request !== progressRequest.current) return
    if (failure) {
      setError('Could not load checklist progress. Refresh to retry.')
      return
    }
    setDone(Object.fromEntries(data.map(row => [row.item_id, row.completed_at])))
    setLoaded(true)
    setError('')
  }

  useEffect(() => {
    refreshProgress()
    const update = () => { if (!document.hidden && !write.current) refreshProgress() }
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    return () => {
      progressRequest.current++
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('focus', update)
    }
  }, [uid])

  async function toggle(item, completed = done[item.id]) {
    if (!loaded || write.current) return
    write.current = true
    progressRequest.current++
    setSaving(item.id)
    setError('')
    setRetry(null)
    try {
      const table = supabase.from('study_progress')
      const result = completed
        ? await table.delete().eq('user_id', uid).eq('item_id', item.id).eq('completed_at', completed)
        : await table.upsert({ user_id: uid, item_id: item.id }, { onConflict: 'user_id,item_id', ignoreDuplicates: true })
      if (result.error) throw result.error
      await refreshProgress()
    } catch {
      setError('Checklist save failed.')
      setRetry(() => () => toggle(item, completed))
    } finally {
      setSaving('')
      write.current = false
    }
  }

  const rows = Object.values(state.records)
  const review = reviewFor(state.records)
  const recommendation = nextStudy({ records: state.records, done, labs, scheduled, allItems, review, days: studyDays })
  const { item: next, active } = recommendation
  const resumeItem = allItems.find(item => item.id === active?.value.itemId)
  const count = resources.filter(item => done[item.id]).length
  const pct = Math.round(count / resources.length * 100)
  const filtered = resources.filter(item => (domain === 'all' || item.domain === domain) &&
    (kind === 'All' || item.kind === kind) && (item.title + ' ' + item.detail + ' ' + item.source).toLowerCase().includes(query.trim().toLowerCase()))
  const completedDays = studyDays.filter(day => done[day.lab.id] && done[day.read.id]).length

  function dashboard(section) {
    setView('dashboard')
    if (section) scrollToSection(section)
  }

  function showReview(day) {
    setWeek(day.week)
    setOpenDay(day.day)
    dashboard('day-' + day.day)
  }

  function showLabs(lab = null) {
    setSelectedLab(lab?.id || null)
    setView('labs')
    scrollToSection('lab-library')
  }

  function showFocus(item = null) {
    setFocusChoice(item)
    setView('focus')
    scrollToSection('main-content')
  }

  function showPrompt(item, day, duration) {
    const lab = item?.kind === 'Lab' ? labForItem(labs, item) || item : day?.lab
    const lesson = day || studyDays.find(candidate => candidate.day === item?.planDay ||
      lab?.aliases?.includes(candidate.lab.id)) || studyDays.find(candidate => candidate.domain === item?.domain) || studyDays[0]
    const attempt = lab && rows.find(row => row.kind === 'attempt' && row.value.labId === lab.id && !row.value.finishedAt)
    setPromptTarget({ day: lesson, lab, duration: duration ? Math.round(duration / 60000) : undefined,
      position: attempt?.value.position, from: view })
    setView('prompt')
    scrollToSection('study-prompt')
  }

  function closePrompt() {
    setView(promptTarget.from)
    scrollToSection(promptTarget.from === 'labs' ? 'lab-library' :
      promptTarget.from === 'dashboard' ? 'day-' + promptTarget.day.day : 'main-content')
  }

  const status = <>
    {error && <p className="error" role="alert">{error} {retry && <button onClick={retry}>Retry</button>}</p>}
    {state.issue && <p className="error" role="alert">{state.issue.text} <button onClick={state.issue.retry || state.refresh}>{state.issue.retry ? 'Retry save' : 'Refresh'}</button></p>}
  </>
  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><div className="mark" aria-hidden="true">✦</div><div><strong>STUDY / OS</strong><small>Identity Administrator</small></div></div>
      <nav aria-label="Study navigation">
        <button className={view === 'dashboard' && domain === 'all' ? 'active' : ''} onClick={() => { setDomain('all'); dashboard('main-content') }}>Overview</button>
        <button onClick={() => dashboard('daily-roadmap')}>Roadmap</button>
        <button onClick={() => dashboard('study-coach')}>Study Coach</button>
        <button onClick={() => showPrompt(next, recommendation.day)}>Study Prompt</button>
        <button className={view === 'labs' ? 'active' : ''} onClick={() => showLabs()}>Labs</button>
        {domains.map(d => <button className={domain === d.id && view === 'dashboard' ? 'active' : ''} key={d.id}
          onClick={() => { setDomain(d.id); dashboard('exam-blueprint') }}>{d.name}</button>)}
      </nav>
      <div className="account"><span className="muted" title={session.user.email}>{session.user.email}</span>
        <button onClick={onPassword}>Set password</button>
        <button onClick={async () => {
          const { error: failure } = await supabase.auth.signOut({ scope: 'local' })
          if (failure) setError(failure.message)
        }}>Sign out</button>
      </div>
    </aside>
    <main className="content" id="main-content">
      <header className="header"><div><p className="eyebrow">MICROSOFT CERTIFICATIONS / SC-300</p><h1>Study Command Center</h1></div>
        <div className="header-tools">{appearance}<div className="sync">☁ {saving || state.busy ? 'Saving…' : loaded && state.ready ? 'Cloud sync active' : 'Cloud sync'} <button aria-label="Refresh from cloud" onClick={() => { if (!write.current) refreshProgress(); if (!state.busy) state.refresh() }}>↻</button></div></div>
      </header>
      {status}
      {view === 'prompt' && <StudyPrompt target={promptTarget} days={studyDays} review={review} state={state} onClose={closePrompt}/>}
      {view === 'focus' && <><Focus state={state} active={active} item={resumeItem} next={focusChoice || (loaded ? next : null)}
        done={done[(resumeItem || focusChoice || next)?.id]} disabled={!loaded || Boolean(saving) || Boolean(done[(resumeItem || focusChoice || next)?.id])}
        toggle={toggle} onExit={() => dashboard('main-content')} onPrompt={showPrompt}/></>}
      {view === 'labs' && <LabLibrary key={selectedLab || 'all'} labs={labs} state={state} done={done}
        initialLab={selectedLab} onFocus={showFocus} onPrompt={showPrompt}/>}
      {view === 'dashboard' && <>
        <StudyCoach recommendation={recommendation} loaded={loaded && state.ready}
          onFocus={showFocus} onLab={showLabs} onReview={showReview} onPrompt={showPrompt}/>
        <section className="focus" aria-label="Your Udemy course">
          <div><p className="eyebrow">YOUR UDEMY COURSE · JOHN CHRISTOPHER</p><h2>Microsoft Identity and Access Administrator</h2></div>
          <Link className="primary" url={udemyCourseURL}>Open Udemy Course</Link>
        </section>
        <section className="stats" aria-label="Study progress">
          <div className="stat"><small>YOUR PROGRESS</small><strong>{loaded ? pct + '%' : '—'}</strong><progress aria-label="Checklist progress" value={count} max={resources.length}/><p>Checklist items marked complete</p></div>
          <div className="stat"><small>COMPLETED</small><strong>{loaded ? count : '—'}<i> / {resources.length}</i></strong><p>{completedDays}/30 core study days</p></div>
          <div className="stat"><small>EXAM DOMAINS</small><strong>4<i> domains</i></strong><p>Study time {Math.round(rows.filter(row => row.kind === 'focus' && row.value.finishedAt).reduce((total, row) => total + (row.value.studyMs || 0), 0) / 60000)} min</p></div>
        </section>
        {review.length > 0 && <section className="section"><h2>Topics to review</h2><ul>{review.slice(0, 5).map(entry => {
          const day = studyDays.find(candidate => candidate.day === entry.day || candidate.title === entry.topic) || studyDays.find(candidate => candidate.domain === entry.domain)
          const lab = day ? labForItem(labs, day.lab) : labs.find(candidate => candidate.title === entry.topic || candidate.domain === entry.domain)
          return <li key={entry.topic}>{entry.topic} {lab && <button onClick={() => showLabs(lab)}>Practice lab</button>} {day && <button onClick={() => showReview(day)}>Review lesson</button>}</li>
        })}</ul></section>}
        <Blueprint domain={domain} setDomain={setDomain} done={done}/>
        <section className="section" id="daily-roadmap">
          <div className="section-title"><div><p className="eyebrow">FIVE-WEEK ROADMAP · 30 DAYS</p><h2>Your daily study plan</h2></div><span className="muted">{completedDays}/30 days complete</span></div>
          <div className="week-tabs" role="group" aria-label="Select study week">
            {weeks.map(w => <button key={w.id} className={week === w.id ? 'active' : ''} aria-pressed={week === w.id} onClick={() => { setWeek(w.id); setOpenDay(studyDays.find(day => day.week === w.id).day) }}><strong>{w.name}</strong><small>{w.subtitle}</small></button>)}
          </div>
          <div className="week-intro"><strong>{weeks[week - 1].days} · {weeks[week - 1].subtitle}</strong><p>{weeks[week - 1].description}</p></div>
          <div className="day-list">{studyDays.filter(day => day.week === week).map(day => <Day key={day.day} day={day}
            selected={openDay === day.day} onSelect={() => setOpenDay(openDay === day.day ? 0 : day.day)}
            done={done} saving={saving} loaded={loaded} toggle={toggle} onLab={showLabs} state={state} onFocus={showFocus} onPrompt={showPrompt}/>)}</div>
        </section>
        <section className="section" id="resource-library">
          <div className="section-title"><h2>Resource library</h2><span className="muted">{filtered.length} resources</span></div>
          <details><summary>Microsoft video catalog</summary><p><Link url={microsoftPlaylist}>Official Microsoft Learn SC-300 playlist</Link></p>
            <ul className="video-list">{[...trainingVideos, ...examVideos].map(video => <li key={video.id}><Video video={video}/></li>)}</ul>
          </details>
          <div className="toolbar"><div className="filters">{types.map(type => <button key={type} aria-pressed={kind === type} className={kind === type ? 'active' : ''} onClick={() => setKind(type)}>{type}</button>)}</div>
            <input aria-label="Search study resources" placeholder="Search resources…" value={query} onChange={e => setQuery(e.target.value)}/></div>
          <div className="items">{filtered.map(item => <article className={'item ' + (done[item.id] ? 'done' : '')} key={item.id}>
            <div className="details"><small>{item.kind} · {item.mins} min · {item.source}</small><h3>{item.title}</h3><p>{item.detail}</p>
              <Link url={item.url}>Open resource</Link>{item.kind === 'Lab' && <button className="resource-lab" onClick={() => showLabs(labForItem(labs, item))}>Lab history</button>}
            </div><Completion item={item} {...{ done, loaded, saving, toggle }}/></article>)}
          {filtered.length === 0 && <p className="empty">No resources match your filters.</p>}</div>
        </section>
        <footer>SC-300 Study Command Center · Private progress via Supabase</footer>
      </>}
    </main>
  </div>
}

function Blueprint({ domain, setDomain, done }) {
  return <section className="section" id="exam-blueprint">
    <div className="section-title"><h2>Exam objectives</h2><Link url={examGuide}>Official exam guide</Link></div>
    <p className="muted">Effective {effectiveDate} · Verified {verifiedDate}</p>
    <div className="domains">{domains.map(d => {
      const items = resources.filter(item => item.domain === d.id)
      const n = items.filter(item => done[item.id]).length
      return <button key={d.id} aria-pressed={domain === d.id} className={'domain ' + (domain === d.id ? 'selected' : '')}
        onClick={() => setDomain(domain === d.id ? 'all' : d.id)}>
        <small>{d.weight}</small><strong>{d.name}</strong><p>{d.summary}</p><progress aria-label={d.name + ' progress'} value={n} max={items.length}/><small>{n}/{items.length} complete</small>
      </button>
    })}</div>
    <p className="muted">{weightingNote}</p>
    {curriculum.filter(group => domain === 'all' || domain === group.domain).map(group => <details key={group.domain} className="objective-list">
      <summary>{domains.find(d => d.id === group.domain).name}</summary>
      <Link url={group.path}>Official Microsoft Learn path</Link>
      {group.groups.map(skill => <div key={skill.title}><h3>{skill.title}</h3><p className="muted">Roadmap {skill.days.map(day => 'Day ' + day).join(', ')}</p><ul>{skill.skills.map(text => <li key={text}>{text}</li>)}</ul></div>)}
    </details>)}
  </section>
}

function Completion({ item, done, loaded, saving, toggle }) {
  return <button className={'complete ' + (done[item.id] ? 'checked' : '')} aria-pressed={Boolean(done[item.id])}
    disabled={!loaded || Boolean(saving)} onClick={() => toggle(item)}>{saving === item.id ? 'Saving…' : done[item.id] ? '✓ Completed' : 'Mark done'}</button>
}

function Video({ video }) {
  return <><Link url={video.url}>{video.title}</Link> <span className="muted">({video.duration}{video.timestamp ? ', starts at ' + video.timestamp : ''})</span>
    {video.chapters.length > 0 && <details><summary>Chapters</summary><ul>{video.chapters.map(([time, label]) => <li key={time}><Link url={chapterUrl(video, time)}>{time} {label}</Link></li>)}</ul></details>}</>
}

function Day({ day, selected, onSelect, done, loaded, saving, toggle, onLab, onFocus, onPrompt, state }) {
  const completed = [day.lab, day.read].filter(item => done[item.id]).length
  const extra = labsForDay(labs, day.day)
  const reading = supplementalReading(day.day)
  const udemy = udemyForDay(day)
  return <article id={'day-' + day.day} className={'day-card ' + (selected ? 'expanded' : '')}>
    <button className="day-head" aria-expanded={selected} onClick={onSelect}><span className="day-number">DAY {String(day.day).padStart(2, '0')}</span>
      <span className="day-head-label"><strong>{day.title}</strong><small>{completed}/2 core tasks completed</small></span><span aria-hidden="true">{selected ? '−' : '+'}</span>
    </button>
    {selected && <div className="day-body"><p>{day.goal}</p>
      <div className="day-task-row">{[day.lab, day.read].map(item => <div className="day-task" key={item.id}>
        <span>{item.kind === 'Lab' ? 'Primary lab' : item.kind === 'Read' ? 'Microsoft Learn reading' : 'Practice assessment'} · {item.mins} min</span>
        <Link url={item.url}>{item.title}</Link>
        <div className="actions"><Completion {...{ item, done, loaded, saving, toggle }}/>
          {item.kind === 'Lab' && <button onClick={() => onLab(labForItem(labs, item))}>Start or repeat lab</button>}
          <button onClick={() => onFocus(item)}>Focus</button>
        </div>
      </div>)}</div>
      <p className="day-note">{day.note}</p>
      <div className="day-video"><strong>Microsoft video</strong><br/><Video video={day.video}/></div>
      <div className="day-video"><strong>John Christopher · Udemy</strong><p>{udemy.title} <span className="muted">({udemy.verified ? 'public syllabus topic' : 'suggested topic, exact lesson unverified'})</span></p>
        {udemy.simulation && <p>Simulation topic: {udemy.simulation}</p>}<Link url={udemyCourseURL}>Open Udemy Course</Link></div>
      {(reading.length > 0 || extra.length > 0) && <details className="day-video"><summary>Optional labs and reading</summary>
        <ul>{extra.map(lab => <li key={lab.id}><Link url={lab.url}>{lab.title}</Link> <button onClick={() => onLab(lab)}>Lab history</button></li>)}
          {reading.map(item => <li key={item.url}><Link url={item.url}>{item.title}</Link></li>)}</ul>
      </details>}
      <KnowledgeCheck day={day} state={state}/>
      <div className="actions"><button onClick={() => onPrompt(day.lab, day)}>Study Prompt</button></div>
    </div>}
  </article>
}

function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'soft-white')
  const appearance = <Appearance theme={theme} onChange={setTheme}/>
  const [session, setSession] = useState(null)
  const [booting, setBooting] = useState(configured)
  const [password, setPassword] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supabase) return
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, current) => {
      if (!active) return
      setSession(current)
      setBooting(false)
      if (event === 'PASSWORD_RECOVERY') setPassword(true)
      if (event === 'SIGNED_OUT') setPassword(false)
    })
    supabase.auth.getSession().then(({ error: failure }) => {
      if (active && failure) { setError(failure.message); setBooting(false) }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  if (!configured) return <main className="login"><p>Supabase configuration missing. Check the Vite environment variables.</p></main>
  if (booting) return <main className="login"><p>Signing you in…</p></main>
  return <>{error && <p role="alert" className="error">{error}</p>}
    {session ? <>
      <div hidden={password}><Dashboard key={session.user.id} session={session} onPassword={() => setPassword(true)} appearance={appearance}/></div>
      {password && <AuthForm setup onClose={() => setPassword(false)} appearance={appearance}/>}
    </> : <AuthForm appearance={appearance}/>}</>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
