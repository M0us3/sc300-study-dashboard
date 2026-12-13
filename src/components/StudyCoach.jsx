import React from 'react'

const actions = {
  session: ['Resume Session', 'Pick up your saved focus session.'],
  attempt: ['Resume Lab', 'Continue your open practice attempt.'],
  scheduled: ['Start Studying', 'Continue your roadmap with this unfinished activity.'],
  review: ['Review lesson', 'Revisit this topic and try its knowledge check again.'],
  repeat: ['Repeat Lab', 'Reinforce a completed lab by repeating it from memory.'],
  practice: ['Browse lab', 'Choose a practical exercise to reinforce the curriculum.'],
}

export function StudyCoach({ recommendation, loaded, onFocus, onLab, onReview, onPrompt }) {
  const { type, item, day } = recommendation
  const [label, guidance] = actions[type]
  function start() {
    if (type === 'review') onReview(day)
    else if (['attempt', 'repeat', 'practice'].includes(type)) onLab(item)
    else onFocus()
  }

  return <section className="focus" id="study-coach" aria-label="Rule-based Study Coach">
    <div>
      <h2>Study Coach</h2>
      <p className="muted">Rule-based study assistant</p>
      <h3>{loaded ? item?.title || 'Choose an activity' : 'Loading your progress…'}</h3>
      {loaded && item && <p>{guidance}</p>}
    </div>
    <div className="actions">
      {loaded && item && <button className="primary" onClick={start}>{label}</button>}
      {loaded && item && !['session', 'scheduled'].includes(type) && <button onClick={() => onFocus(item)}>Start Studying</button>}
      <button onClick={() => onPrompt(item, day)}>Study Prompt Generator</button>
    </div>
  </section>
}
