import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

export function useStudyState(userId) {
  const [records, setRecords] = useState({})
  const [ready, setReady] = useState(false)
  const [issue, setIssue] = useState(null)
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const generation = useRef(0)

  const refresh = useCallback(async () => {
    const request = ++generation.current
    const all = {}
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase.from('study_records')
        .select('id, kind, value, revision, updated_at').eq('user_id', userId)
        .order('id').range(offset, offset + 499)
      if (request !== generation.current) return
      if (error) {
        setIssue(current => current || { text: 'Study state could not sync. Refresh to retry.' })
        return
      }
      for (const row of data) all[row.id] = row
      if (data.length < 500) break
    }
    setRecords(all)
    setReady(true)
    setIssue(current => current?.retry ? current : null)
  }, [userId])

  useEffect(() => {
    refresh()
    const onReturn = () => { if (!document.hidden && !pending.current) refresh() }
    document.addEventListener('visibilitychange', onReturn)
    window.addEventListener('focus', onReturn)
    return () => {
      generation.current++
      document.removeEventListener('visibilitychange', onReturn)
      window.removeEventListener('focus', onReturn)
    }
  }, [refresh])

  async function save(id, kind, value, previous = records[id]) {
    if (!ready || pending.current) return false
    pending.current = true
    generation.current++
    setBusy(true)
    setIssue(null)
    try {
      const table = supabase.from('study_records')
      const query = previous
        ? table.update({ value, revision: previous.revision + 1 })
          .eq('user_id', userId).eq('id', id).eq('revision', previous.revision)
        : table.insert({ user_id: userId, id, kind, value })
      const { data, error } = await query.select('id, kind, value, revision, updated_at').maybeSingle()
      if (error && error.code !== '23505') throw error
      if (!data) {
        await refresh()
        setIssue({ text: 'Another device saved first. The latest state is loaded. Review it before trying again.' })
        return false
      }
      setRecords(current => ({ ...current, [id]: data }))
      return true
    } catch {
      setIssue({ text: 'Save failed.', retry: () => save(id, kind, value, previous) })
      return false
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return { records, ready, issue, busy, save, refresh }
}

export function remainingMs(timer, now = Date.now()) {
  return Math.max(0, timer.endsAt ? timer.endsAt - now : timer.remaining)
}
