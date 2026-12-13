import React, { useId } from 'react'

export function Appearance({ theme, onChange }) {
  const id = useId()

  function changeTheme(event) {
    const next = event.target.value
    document.documentElement.dataset.theme = next
    onChange(next)
    try {
      localStorage.setItem('sc300-theme', next)
    } catch {
      // Apply the theme for this page even if browser storage is unavailable.
    }
  }

  return <div className="appearance">
    <label htmlFor={id}>Appearance</label>
    <select id={id} value={theme} onChange={changeTheme}>
      <option value="soft-white">Soft White</option>
      <option value="warm-charcoal">Warm Charcoal</option>
    </select>
  </div>
}
