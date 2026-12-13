import React, { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const redirectTo = () => new URL(import.meta.env.BASE_URL, window.location.origin).href

export function AuthForm({ setup = false, onClose, appearance }) {
  const [mode, setMode] = useState('password')
  const [email, setEmail] = useState(() => localStorage.getItem('sc300-email') || '')
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem('sc300-email')))
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState(null)
  const needsPassword = setup || mode === 'password'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setStatus(null)
    const address = email.trim()
    try {
      if (!setup) {
        if (remember) localStorage.setItem('sc300-email', address)
        else localStorage.removeItem('sc300-email')
      }
      let result
      if (setup) result = await supabase.auth.updateUser({ password })
      else if (mode === 'password') result = await supabase.auth.signInWithPassword({ email: address, password })
      else if (mode === 'reset') result = await supabase.auth.resetPasswordForEmail(address, { redirectTo: redirectTo() })
      else result = await supabase.auth.signInWithOtp({ email: address, options: { shouldCreateUser: false, emailRedirectTo: redirectTo() } })
      if (result.error) throw result.error
      setPassword('')
      setStatus({ text: setup ? 'Password saved.' : 'Check your email for a link for your existing account.' })
    } catch (error) {
      setStatus({ error: true, text: error.message })
    } finally {
      setBusy(false)
    }
  }

  return <main className="login"><div className="login-card">
    {appearance}
    <h1>{setup ? 'Set your password' : 'Study Command Center'}</h1>
    <form onSubmit={submit}>
      {!setup && <>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
        <label className="check"><input type="checkbox" checked={remember} onChange={e => { setRemember(e.target.checked); if (!e.target.checked) localStorage.removeItem('sc300-email') }} /> Remember email</label>
      </>}
      {needsPassword && <>
        <label htmlFor="password">{setup ? 'New password' : 'Password'}</label>
        <input id="password" type={visible ? 'text' : 'password'} minLength={setup ? 12 : undefined} autoComplete={setup ? 'new-password' : 'current-password'} required value={password} onChange={e => setPassword(e.target.value)} />
        <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Hide password' : 'Show password'}</button>
        {setup && <small>Use at least 12 characters.</small>}
      </>}
      <button className="primary" disabled={busy}>{busy ? 'Please wait…' : setup ? 'Save password' : mode === 'password' ? 'Sign in' : mode === 'reset' ? 'Send recovery link' : 'Send setup sign-in link'}</button>
    </form>
    {status && <p role="status" className={status.error ? 'error' : 'notice'}>{status.text}</p>}
    {setup ? <button onClick={onClose}>Back to dashboard</button> :
      <div className="actions">
        {mode !== 'password' && <button onClick={() => { setMode('password'); setStatus(null) }}>Password sign-in</button>}
        {mode !== 'reset' && <button onClick={() => { setMode('reset'); setPassword(''); setStatus(null) }}>Forgot or set password</button>}
        {mode !== 'link' && <button onClick={() => { setMode('link'); setPassword(''); setStatus(null) }}>Use setup sign-in link</button>}
      </div>}
  </div></main>
}
