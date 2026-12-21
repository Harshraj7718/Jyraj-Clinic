import { useEffect, useRef, useState } from 'react'
import { serviceOptions, EMERGENCY } from './data.js'

const WA = '919407618500'
const TEL = '+919407618500'
const ico = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export default function SideWidget() {
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState('')
  const box = useRef(null)

  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && setOpen(false)
    const c = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    addEventListener('keydown', k); document.addEventListener('pointerdown', c)
    return () => { removeEventListener('keydown', k); document.removeEventListener('pointerdown', c) }
  }, [open])

  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const g = (k) => String(f.get(k) || '').trim()
    const rows = [['Name', g('name')], ['Phone', g('phone')], ['Speciality', g('service')], ['Message', g('message')]].filter(([, v]) => v)
    const text = 'Hello Jyraj Clinic, I would like to get in touch.\n\n' + rows.map(([k, v]) => `*${k}:* ${v}`).join('\n')
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`
    setSent(url)
    if (!window.open(url, '_blank', 'noopener')) location.href = url
  }

  return (
    <div className={'sw' + (open ? ' open' : '')} ref={box}>
      <aside className="sw-panel" role="dialog" aria-label="Contact form" aria-hidden={!open}>
        <button className="sw-x" onClick={() => setOpen(false)} aria-label="Close contact form" tabIndex={open ? 0 : -1}>✕</button>
        <p className="eyebrow">Contact us</p>
        <a className="sw-em" href={'tel:' + EMERGENCY.replace(/-/g, '')} tabIndex={open ? 0 : -1}><i aria-hidden="true" /><span>Emergency? Call 24/7<b>{EMERGENCY}</b></span></a>
        <h3>How can we <em>help?</em></h3>
        <form onSubmit={submit}>
          <label><span>Name *</span><input name="name" required autoComplete="name" tabIndex={open ? 0 : -1} /></label>
          <label><span>Phone *</span><input name="phone" type="tel" required autoComplete="tel" pattern="[0-9+\s\-]{10,15}" tabIndex={open ? 0 : -1} /></label>
          <label><span>Speciality</span>
            <select name="service" defaultValue="General enquiry" tabIndex={open ? 0 : -1}>
              <option>General enquiry</option>{serviceOptions.map((s) => <option key={s}>{s}</option>)}
            </select></label>
          <label><span>Message</span><textarea name="message" rows="3" maxLength={180} tabIndex={open ? 0 : -1} /></label>
          <button type="submit" className="go" tabIndex={open ? 0 : -1}>Send message</button>
          {sent ? <p className="sw-ok">WhatsApp opened with your details. <a href={sent} target="_blank" rel="noopener noreferrer">Open again</a></p> : <p className="sw-note">Opens WhatsApp with your details filled in. <a href="/contact#book">Full appointment form</a></p>}
        </form>
      </aside>

      <nav className="sw-bar" aria-label="Quick contact">
        <a className="sw-b em" href={'tel:' + EMERGENCY.replace(/-/g, '')} aria-label={'Emergency number ' + EMERGENCY}><svg {...ico}><path d="M12 3v18M3 12h18" strokeWidth="2.4" /></svg><span>Emergency {EMERGENCY}</span></a>
        <a className="sw-b call" href={'tel:' + TEL} aria-label="Call the clinic"><svg {...ico}><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg><span>Call</span></a>
        <a className="sw-b wa" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hello, I would like to book an appointment at Jyraj Clinic.')}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><svg {...ico} fill="currentColor" stroke="none"><path d="M12 2a10 10 0 0 0-8.600 15L2 22l5.100-1.300A10 10 0 1 0 12 2zm5.200 14c-.2.600-1.200 1.100-1.700 1.200-.5.100-1 .1-1.700-.1-3-1.200-5-4.300-5.100-4.500-.2-.2-1.200-1.600-1.200-3s.8-2.100 1-2.400c.3-.3.600-.3.800-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.400 0 .5l-.4.600-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.100 1 2.100 1.300 2.400 1.400.3.200.5.100.6-.1l.8-1c.2-.3.400-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.300z" /></svg><span>WhatsApp</span></a>
        <button className="sw-b form" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Open contact form"><svg {...ico}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><span>Contact</span></button>
      </nav>
    </div>
  )
}
