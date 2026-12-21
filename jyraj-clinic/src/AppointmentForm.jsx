import { useMemo, useState } from 'react'
import { serviceOptions } from './data.js'

const WA = '919407618500'
const OPTIONS = [...serviceOptions, 'General & Laparoscopic Surgeon', 'General enquiry']
const TIMES = ['Morning (10:00 AM – 1:00 PM)', 'Afternoon (1:00 PM – 5:00 PM)', 'Evening (5:00 PM – 8:30 PM)']
export const SERVICE_BY_SLUG = {
  'high-risk-pregnancy': 'High Risk Pregnancy',
  'pre-pregnancy-genetic-counseling': 'Pre-Pregnancy & Genetic Counseling',
  'advanced-fetal-diagnostics': 'Fetal Diagnostics',
  'arthroscopy-sports-medicine': 'Arthroscopy & Sports Medicine',
  'trauma-complex-procedures': 'Trauma & Complex Procedures',
  'joint-replacements': 'Joint Replacement',
  'general-laparoscopic-surgeon': 'General & Laparoscopic Surgeon',
  'physiotherapy': 'Physiotherapy',
  'dietition': 'Dietitian',
}

export default function AppointmentForm({ id, eyebrow = 'Contact form', title }) {
  const [msg, setMsg] = useState('')
  const [link, setLink] = useState('')
  const today = useMemo(() => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), [])
  const preset = useMemo(() => {
    const s = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('service')
    return OPTIONS.includes(s) ? s : ''
  }, [])

  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k) => String(f.get(k) || '').trim()
    const date = get('date') ? new Date(get('date') + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''
    const rows = [
      ['Name', get('name')], ['Phone', get('phone')], ['Email', get('email')],
      ['Patient', get('patient')], ['Speciality', get('service')],
      ['Preferred date', date], ['Preferred time', get('time')], ['Message', get('message')],
    ].filter(([, v]) => v)
    const text = 'Hello Jyraj Clinic, I would like to book an appointment.\n\n' + rows.map(([k, v]) => `*${k}:* ${v}`).join('\n')
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`
    setLink(url)
    const w = window.open(url, '_blank', 'noopener')
    if (!w) location.href = url
  }

  return (
    <form id={id} className="cf rv" onSubmit={submit}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="big sm">{title || <>Book an <em>appointment</em></>}</h2>
      <div className="cf-2">
        <label><span>Full name *</span><input name="name" required autoComplete="name" placeholder="Your name" /></label>
        <label><span>Phone number *</span><input name="phone" type="tel" required autoComplete="tel" pattern="[0-9+\s\-]{10,15}" placeholder="+91 98765 43210" /></label>
      </div>
      <label><span>Email address</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" /></label>
      <div className="cf-2">
        <label><span>Speciality *</span>
          <select name="service" required defaultValue={preset}>
            <option value="" disabled>Select a speciality</option>
            {OPTIONS.map((s) => <option key={s}>{s}</option>)}
          </select></label>
        <fieldset className="cf-radio"><legend>Patient</legend>
          <label><input type="radio" name="patient" value="New patient" defaultChecked /><i>New patient</i></label>
          <label><input type="radio" name="patient" value="Follow-up visit" /><i>Follow-up</i></label>
        </fieldset>
      </div>
      <div className="cf-2">
        <label><span>Preferred date</span><input name="date" type="date" min={today} /></label>
        <label><span>Preferred time</span>
          <select name="time" defaultValue=""><option value="">Any time</option>{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
      </div>
      <label><span>Message</span><textarea name="message" rows="4" maxLength={180} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tell us briefly what you need" /><em>{msg.length} / 180</em></label>
      <button className="go" type="submit">Send message</button>
      {link
        ? <p className="cf-note ok">WhatsApp opened with your details filled in. Just press send there. Nothing happened? <a href={link} target="_blank" rel="noopener noreferrer">Open WhatsApp</a></p>
        : <p className="cf-note">Pressing “Send message” opens a WhatsApp chat with Jyraj Clinic, with all your details already filled in.</p>}
    </form>
  )
}
