export function reviewFor(records, now = Date.now()) {
  const topics = new Map()
  const answers = Object.values(records).filter(row => row.kind === 'quiz' && typeof row.value.correct === 'boolean')
    .sort((a, b) => a.updated_at.localeCompare(b.updated_at))
  for (const { value, updated_at } of answers) {
    const previous = topics.get(value.topic)
    if (value.correct && (!previous || (previous.stage >= 0 && Date.parse(updated_at) < previous.due))) continue
    const stage = value.correct ? Math.min((previous?.stage ?? -1) + 1, 2) : -1
    topics.set(value.topic, { topic: value.topic, domain: value.domain, day: value.day, stage,
      due: Date.parse(updated_at) + [1, 1, 3, 7][stage + 1] * 86400000 })
  }
  return [...topics.values()].filter(row => row.due <= now || row.stage === -1)
    .sort((a, b) => Number(b.stage === -1) - Number(a.stage === -1) || a.due - b.due)
}

export function nextStudy({ records, done, labs, scheduled, allItems, review, days }) {
  const rows = Object.values(records)
  const active = rows.find(row => row.kind === 'focus' && !row.value.finishedAt)
  const interrupted = rows.filter(row => row.kind === 'attempt' && !row.value.finishedAt)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
  const resumeItem = allItems.find(item => item.id === active?.value.itemId)
  if (resumeItem) return { type: 'session', item: resumeItem, active }
  const lab = labs.find(candidate => candidate.id === interrupted?.value.labId)
  if (lab) return { type: 'attempt', item: lab, active }
  const item = scheduled.find(candidate => !done[candidate.id])
  if (item) return { type: 'scheduled', item, active }
  if (review.length) {
    const entry = review[0]
    const day = days.find(candidate => candidate.day === entry.day || candidate.title === entry.topic) ||
      days.find(candidate => candidate.domain === entry.domain)
    if (day) return { type: 'review', item: day.read, day, active }
  }

  const lastDone = new Map()
  for (const row of rows) {
    if (row.kind === 'attempt' && row.value.finishedAt) {
      const { labId, finishedAt } = row.value
      if (finishedAt > (lastDone.get(labId) || '')) lastDone.set(labId, finishedAt)
    }
  }
  const repeats = labs.map(lab => ({
    lab,
    last: [lastDone.get(lab.id), ...lab.aliases.map(id => done[id])].filter(Boolean).sort().at(-1),
  })).filter(candidate => candidate.last).sort((a, b) => a.last.localeCompare(b.last))
  const repeat = repeats[0]?.lab || labs[0]
  return { type: repeats.length ? 'repeat' : 'practice', item: repeat, active }
}
