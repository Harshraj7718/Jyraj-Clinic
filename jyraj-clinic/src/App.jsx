import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import CapsuleHero from './components/ui/capsule-hero'
import { DotPattern } from './components/ui/dot-pattern'
import BentoSpotlightGrid from './components/ui/bento-spotlight-grid'
import AppointmentForm from './AppointmentForm.jsx'
import SideWidget from './SideWidget.jsx'
import { MedFloat, EcgLine, OfferArt } from './components/MedicalFX.jsx'
const lz = (n) => lazy(() => import('./pages.jsx').then((m) => ({ default: m[n] })))
const AboutPage = lz('AboutPage'), SpecialityPage = lz('SpecialityPage'), SpecialityDetail = lz('SpecialityDetail'), DoctorPage = lz('DoctorPage'), ContactPage = lz('ContactPage'), GalleryPage = lz('GalleryPage')
import { specialityPages } from './specialityData.js'
import { FAQ } from './faq.js'
import ParticleFXFooter from './components/ui/particle-fx-footer.jsx'
import { PHONE, EMAIL, EMERGENCY, doctors, reviews, offerings, media, serviceOptions, specialities, stats, CONTACT } from './data.js'

const WA = '919407618500'
const LINES = [
  { id: 'women', label: 'Women & Fetal Care', tag: 'Your pregnancy, protected.', switchTo: 'Explore bone, joint & sports care' },
  { id: 'ortho', label: 'Ortho & Sports Medicine', tag: 'Move freely, again.', switchTo: 'Explore pregnancy & fetal medicine' },
]
const MENU = [
  ['Home', '/'], ['About us', '/about'], ['Speciality', '/speciality'],
  ['Gallery', '/gallery'], ['Reviews', '/#stories'], ['Contact', '/contact'],
]
const NAV = [['Home', '/'], ['About', '/about'], ['Specialities', '/speciality'], ['Gallery', '/gallery'], ['Contact', '/contact']]
const TITLES = {
  '/': 'Jyraj Clinic – Multi Speciality Clinic in Noida',
  '/about': 'About us – Jyraj Clinic, Noida',
  '/speciality': 'Speciality – Jyraj Clinic, Noida',
  '/contact': 'Contact us – Jyraj Clinic, Noida',
  '/gallery': 'Gallery – Jyraj Clinic, Noida',
}
const PAGES = { '/about': AboutPage, '/speciality': SpecialityPage, '/contact': ContactPage, '/gallery': GalleryPage }

function useRoute(ssrPath) {
  const norm = () => (typeof location === 'undefined' ? '/' : location.pathname.replace(/\/+$/, '') || '/')
  const [path, setPath] = useState(() => ssrPath || norm())
  useEffect(() => {
    const pop = () => setPath(norm())
    const click = (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const l = e.target.closest && e.target.closest('a')
      if (!l || l.target || l.hasAttribute('download')) return
      const u = new URL(l.href, location.href)
      if (u.origin !== location.origin || (u.pathname.replace(/\/+$/, '') || '/') === norm()) return
      e.preventDefault()
      history.pushState(null, '', u.pathname + u.search + u.hash)
      setPath(norm())
    }
    addEventListener('popstate', pop); document.addEventListener('click', click)
    return () => { removeEventListener('popstate', pop); document.removeEventListener('click', click) }
  }, [])
  useEffect(() => {
    import('./seo.js').then((m) => m.applyHead(path))
    const id = location.hash.slice(1)
    const go = () => { const el = id && document.getElementById(id); if (el) el.scrollIntoView(); else scrollTo(0, 0) }
    requestAnimationFrame(() => requestAnimationFrame(go))
  }, [path])
  return path
}

function Logo({ size = 64, className = '' }) {
  return <img className={'logo ' + className} src="/img/logo.webp" alt="Jyraj Clinic, Noida (U.P.)" width={size} height={size} />
}

function Mark({ size = 34 }) {
  const dots = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const on = (x === 2) || (y === 2)
    if (on) dots.push(<circle key={x + '-' + y} cx={4 + x * 6} cy={4 + y * 6} r={y === 2 && x === 2 ? 2.4 : 1.7} />)
  }
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">{dots}</svg>
}

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.15 })
    document.querySelectorAll('.rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
}

function useParallax() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = [...document.querySelectorAll('[data-speed]')]
    let raf
    const run = () => {
      raf = 0
      const vh = innerHeight
      els.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) return
        const c = (r.top + r.height / 2 - vh / 2) / vh
        el.style.transform = `translate3d(0,${(-c * parseFloat(el.dataset.speed) * 100).toFixed(1)}px,0) scale(1.12)`
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); run()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
}

function Words({ text }) {
  const ref = useRef(null)
  const words = text.split(' ')
  useEffect(() => {
    const el = ref.current, spans = [...el.children]
    const run = () => {
      const r = el.getBoundingClientRect(), vh = innerHeight
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)))
      spans.forEach((s, i) => s.classList.toggle('lit', i / spans.length < p * 1.15))
    }
    addEventListener('scroll', run, { passive: true }); run()
    return () => removeEventListener('scroll', run)
  }, [])
  return <p ref={ref} className="words">{words.map((w, i) => <span key={i}>{w} </span>)}</p>
}

function Header({ onMenu, path }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(path !== '/' || scrollY > innerHeight * .7)
    addEventListener('scroll', f, { passive: true }); f()
    return () => removeEventListener('scroll', f)
  }, [path])
  return (
    <header className={'top' + (solid ? ' solid' : '')}>
      <a href="/" className="mini-brand" aria-label="Jyraj Clinic"><Logo size={38} /><span>JYRAJ CLINIC</span></a>
      <a className="pill" target="_blank" rel="noopener" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hello, I would like to learn more about Jyraj Clinic treatments.')}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.100-1.300A10 10 0 1 0 12 2zm5.200 14c-.2.600-1.200 1.100-1.700 1.200-.5.100-1 .1-1.700-.100-3-1.200-5-4.300-5.100-4.500-.2-.2-1.200-1.600-1.200-3s.8-2.100 1-2.400c.3-.3.600-.3.800-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.400 0 .500l-.4.600-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.100 1 2.100 1.300 2.400 1.400.3.200.5.100.6-.1l.8-1c.2-.3.400-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.300z" /></svg>
        <span className="pill-t">WhatsApp us</span>
      </a>
      <nav className="navbar" aria-label="Main">
        {NAV.map(([l, h]) => {
          const on = h === '/speciality' ? path.startsWith('/speciality') : h === path
          if (h !== '/speciality') return <a key={l} href={h} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{l}</a>
          return (
            <div className="has-dd" key={l}>
              <a href={h} className={on ? 'on' : ''} aria-haspopup="true">{l}<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 4l4 4 4-4" /></svg></a>
              <ul className="dd">
                {specialityPages.map((x) => <li key={x.slug}><a href={'/speciality/' + x.slug} className={path === '/speciality/' + x.slug ? 'cur' : ''}>{x.title}</a></li>)}
              </ul>
            </div>
          )
        })}
        <a className="nav-book" href="/contact#book">Book appointment</a>
      </nav>
      <button className="burger" onClick={onMenu} aria-label="Open menu"><i /><i /></button>
    </header>
  )
}

function MenuOverlay({ open, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    if (open) { addEventListener('keydown', k); document.body.style.overflow = 'hidden' }
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  return (
    <div className={'menu' + (open ? ' open' : '')} aria-hidden={!open}>
      <button className="menu-x" onClick={onClose} aria-label="Close menu" tabIndex={open ? 0 : -1}>Close ✕</button>
      <Logo size={72} className="menu-logo" />
      <ol>
        {MENU.map(([l, h], i) => (
          <li key={l} style={{ '--i': i }}><a href={h} tabIndex={open ? 0 : -1} onClick={onClose}><small>0{i + 1}</small>{l}</a>
            {h === '/speciality' ? <ul className="menu-sub">{specialityPages.map((x) => <li key={x.slug}><a href={'/speciality/' + x.slug} tabIndex={open ? 0 : -1} onClick={onClose}>{x.title}</a></li>)}</ul> : null}</li>
        ))}
      </ol>
      <p className="menu-foot">{PHONE} · {EMAIL}</p>
    </div>
  )
}

const Svg = ({ children }) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const ICONS = {
  scan: <Svg><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4M7 10h3l1-2 2 4 1-2h3" /></Svg>,
  xray: <Svg><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></Svg>,
  pill: <Svg><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)" /><path d="M9.5 8.5l6 6" /></Svg>,
  flask: <Svg><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" /><path d="M8 15h8" /></Svg>,
  heart: <Svg><path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z" /></Svg>,
  clock: <Svg><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>,
  file: <Svg><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h7" /></Svg>,
  phone: <Svg><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Svg>,
  doc: <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6M9 15v3a3 3 0 0 0 6 0" /></Svg>,
  layers: <Svg><path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /></Svg>,
  cal: <Svg><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>,
  check: <Svg><path d="M5 12l5 5 9-10" /></Svg>,
}

const VIDEO = { id: 'LJ1nnf3A8X0', title: 'Arthroscopic ACL Reconstruction of a 22 yr old male badminton player', by: 'Dr Rajesh Prasad Gupta' }

function AboutVideo() {
  const ref = useRef(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const q = `autoplay=1&mute=1&loop=1&playlist=${VIDEO.id}&playsinline=1&rel=0&modestbranding=1`
  return (
    <div className="ab-video on" ref={ref}>
      <img src={`https://i.ytimg.com/vi/${VIDEO.id}/maxresdefault.jpg`} alt="" loading="lazy" />
      {live ? <iframe src={`https://www.youtube-nocookie.com/embed/${VIDEO.id}?${q}`} title={VIDEO.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : null}
    </div>
  )
}

function Intro() {
  const ticks = ['Comfortable care', 'Trusted specialist doctors', 'Friendly staff', 'Honesty & transparency', 'High quality care', '24/7 Open Support']
  const feats = [
    ['doc', 'Expert Doctors', '20+ years of trusted care.'],
    ['layers', 'Complete Services', 'OB-GYN & Ortho under one roof.'],
    ['cal', 'Timely Appointments', 'No long waits, personal attention.'],
  ]
  return (
    <section className="intro2 wrap">
      <MedFloat kind="intro" />
      <div className="ibar rv" id="info">
        <div className="ib-cell">
          <span className="ib-ico">{ICONS.clock}</span>
          <div><small>Appointments</small><p><b>MON–SAT</b> 10:00 am – 8:30 pm<br /><b>SUN</b> 10:00 am – 1:30 pm</p></div>
        </div>
        <div className="ib-cell">
          <span className="ib-ico">{ICONS.file}</span>
          <div><small>Test Result</small><p>You can check your test results online.</p></div>
        </div>
        <div className="ib-cell ib-hot">
          <span className="ib-ico">{ICONS.phone}</span>
          <div><small>Emergency Case</small><p><a href={'tel:' + EMERGENCY.replace(/-/g, '')}>{EMERGENCY}</a></p></div>
        </div>
      </div>

      <div id="about" className="ab2">
        <div className="ab-media rv">
          <AboutVideo />
          <div className="ab-badge"><b>20+</b><span>Years<br />Experience</span></div>
          <p className="ab-cap">Multi Speciality Clinic in Noida with Top-rated Doctors</p>
        </div>

        <div className="ab-copy rv">
          <p className="eyebrow">Who we are</p>
          <h2 className="big sm">About <em>Jyraj Clinic</em></h2>
          <p>Jyraj Clinic is a super specialty clinic situated in Sector 137, Noida. It is a center of excellence committed to providing dedicated patient care, with specialists who provide comprehensive management of every ailment.</p>
          <p>We offer a wide range of services in orthopaedics, sports medicine, joint replacement, obstetrics and gynaecology, high-risk pregnancy, fetal medicine, genetics, physiotherapy and other specialities. We continuously expand the horizon of our knowledge by keeping up to date with the latest developments, and reach a wider range of people through a shared-care approach so that every patient benefits.</p>
          <div className="ab-feats">
            {feats.map(([i, t, d]) => (
              <div className="ab-feat" key={t}><span>{ICONS[i]}</span><div><h4>{t}</h4><p>{d}</p></div></div>
            ))}
          </div>
          <ul className="ab-ticks">{ticks.map((t) => <li key={t}>{ICONS.check}{t}</li>)}</ul>
          <a href="/about" className="sp-cta ab-btn">Know More <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M1 6h15M11 1l5 5-5 5" /></svg></a>
        </div>
      </div>
    </section>
  )
}

const OFFER = [
  { t: 'Ultrasound (2D, 3D, 4D)', d: 'Centre for Fetal Medicine, Pregnancy & Gynae Ultrasound, with live scans explained by your doctor.', art: 'scan' },
  { t: 'Digital X-ray', d: 'Quick, clear and accurate digital imaging.', art: 'xray' },
  { t: 'Pharmacy', d: 'On-site access to prescribed medicines.', art: 'pill' },
  { t: 'Diagnostic Lab', d: 'Essential tests with timely, trusted reports.', art: 'flask' },
  { t: 'Physiotherapy', d: 'Expert care for pain relief and mobility recovery.', art: 'heart' },
]

function Offer() {
  return (
    <section id="technology" className="offer2 wrap">
      <MedFloat kind="offer" />
      <div className="o-head">
        <div className="rv">
          <p className="eyebrow">What we offer</p>
          <h2 className="big">Comprehensive Care <em>at Jyraj Clinic</em></h2>
        </div>
        <p className="lead rv">We provide personalized healthcare services tailored to your needs. With our experienced team of specialists, you receive the best treatment and care at every stage of your journey.</p>
      </div>
      <div className="oc-grid">
        {OFFER.map((o, i) => (
          <a className="oc rv" href="/contact#book" key={o.t} style={{ '--d': i * 90 + 'ms' }} aria-label={o.t + ': book an appointment'}>
            <span className="oc-tile"><OfferArt kind={o.art} /></span>
            <h3>{o.t}</h3>
            <p>{o.d}</p>
          </a>
        ))}
      </div>
    </section>
  )
}

function Involve() {
  const steps = [
    ['phone', 'Stay connected', 'Reach our team on call or WhatsApp, and keep in touch with your doctors between visits.'],
    ['cal', 'Book timely consultations', 'Choose your doctor, pick a time, and we handle the rest. Easy, quick and hassle-free.'],
    ['file', 'Keep up with health checkups', 'Scans, X-rays, lab tests and results online, all under one roof.'],
  ]
  return (
    <section className="gi wrap">
      <div className="gi-card rv">
        <div className="gi-left">
          <p className="eyebrow">Get involved</p>
          <h2>Empower yourself with the right care, <em>at the right time.</em></h2>
          <p className="gi-p">Take the first step towards a healthier life by staying connected, booking timely consultations, and keeping up with health checkups. At Jyraj Clinic, your active participation makes all the difference in your well-being.</p>
          <div className="gi-actions">
            <a href="/contact#book" className="inv-btn dk">Make an appointment <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h15M11 1l5 5-5 5" /></svg></a>
            <a href={'tel:' + PHONE.replace(/-/g, '')} className="gi-ghost">{ICONS.phone}<span>Call {PHONE}</span></a>
          </div>
        </div>
        <ol className="gi-steps">
          {steps.map(([ic, t, d], k) => (
            <li key={t}>
              <span className="gi-ic">{ICONS[ic]}</span>
              <div><h3>{t}</h3><p>{d}</p></div>
              <span className="gi-n">0{k + 1}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export const SOCIAL_ICONS = {
  X: <path d="M4 4l6.6 8.800L4.300 20h1.900l5.300-6.100L16 20h4l-6.900-9.200L19.200 4h-1.900l-4.700 5.400L8.600 4z" />,
  Facebook: <path d="M14 8h2.5V5H14c-2.2 0-3.5 1.4-3.5 3.6V11H8v3h2.5v6h3v-6h2.4l.5-3h-2.9V9c0-.6.4-1 1-1z" />,
  YouTube: <><rect x="3" y="6" width="18" height="12" rx="3.500" /><path d="M10.500 9.500v5l4.200-2.500z" /></>,
  Instagram: <><rect x="4" y="4" width="16" height="16" rx="4.500" /><circle cx="12" cy="12" r="3.500" /><circle cx="16.800" cy="7.200" r=".6" /></>,
}

const DOC_SLUG = { 'Dr. Jyoti Gupta': 'jyoti-gupta', 'Dr. Rajesh Prasad Gupta': 'rajesh-prasad-gupta', 'Dt. Anu Pandita': 'anu-pandita', 'Dr. Anu Pandita': 'anu-pandita', 'Dr. Kashish Chaudhary': 'kashish-chaudhary' }

export function Doctors() {
  return (
    <section id="doctors" className="ed wrap">
      <MedFloat kind="doctors" />
      <header className="ed-head">
        <span className="ed-vert" aria-hidden="true">Our team</span>
        <div>
          <p className="eyebrow rv">Our specialists</p>
          <h2 className="big rv">Meet Our <em>Specialists</em></h2>
          <p className="lead rv">Discover the expertise of our top specialists.</p>
        </div>
      </header>
      <div className="ed-list">
        {doctors.map((d, i) => {
          const href = '/doctor/' + DOC_SLUG[d.name]
          return (
            <article className="ed-item rv" key={d.name}>
              <a className="ed-fig" href={href} tabIndex={-1} aria-hidden="true">
                <span className="ed-frame" />
                <span className="ed-photo"><img src={d.img} alt="" loading="lazy" /></span>
                <span className="ed-vert" aria-hidden="true">Specialist</span>
              </a>
              <div className="ed-txt">
                <span className="ed-no" aria-hidden="true">0{i + 1}</span>
                <p className="ed-role">{d.role}</p>
                <h3><a href={href}>{d.name}</a></h3>
                <p className="ed-desc">{d.text}</p>
                <div className="ed-actions">
                  <a className="ed-view" href={href}>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M2 6V2h4M14 2h4v4M18 14v4h-4M6 18H2v-4" /><circle cx="10" cy="10" r="1.6" /></svg>
                    View profile
                  </a>
                  <div className="d2-social">
                    {CONTACT.social.map(([n, u]) => (
                      <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n + ' (opens in a new tab)'}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SOCIAL_ICONS[n]}</svg>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

const SPEC_SLUGS = ['high-risk-pregnancy', 'pre-pregnancy-genetic-counseling', 'advanced-fetal-diagnostics', 'trauma-complex-procedures', 'arthroscopy-sports-medicine', 'joint-replacements', 'physiotherapy']
export const SPEC_LAYOUT = [
  { size: 'lg', image: '/img/bp-check.webp', focus: '50% 40%', who: 'Dr. Jyoti Gupta', av: '/img/dr-jyoti.webp' },
  { size: 'sm', image: '/img/pregnancy.webp', focus: '50% 45%', who: 'Dr. Jyoti Gupta', av: '/img/dr-jyoti.webp' },
  { size: 'sm', image: '/img/ultrasound.webp', focus: '62% 40%', who: 'Dr. Jyoti Gupta', av: '/img/dr-jyoti.webp' },
  { size: 'sm', image: '/img/offer-xray.webp', focus: '50% 35%', who: 'Dr. Rajesh Prasad Gupta', av: '/img/dr-rajesh.webp' },
  { size: 'sm', image: '/img/offer-physio.webp', focus: '50% 40%', who: 'Dr. Rajesh Prasad Gupta', av: '/img/dr-rajesh.webp' },
  { size: 'lg', flip: true, image: '/img/spec-hip.webp', focus: '20% 40%', who: 'Dr. Rajesh Prasad Gupta', av: '/img/dr-rajesh.webp' },
  { size: 'xl', image: '/img/spec-physio.webp', focus: '45% 50%', who: 'Dr. Kashish Chaudhary', av: '/img/dr-kashish.webp' },
]

function Specialities() {
  const cards = specialities.map((s, k) => {
    const m = SPEC_LAYOUT[k]
    return {
      id: s.title, label: s.short, number: String(k + 1).padStart(2, '0'), heading: s.title, body: s.text,
      size: m.size, flip: m.flip, image: m.image, focus: m.focus, href: '/speciality/' + SPEC_SLUGS[k],
      footer: <span className="bsg-doc"><img src={m.av} alt="" /><span><small>Led by</small>{m.who}</span><i aria-hidden="true">↗</i></span>,
    }
  })
  return (
    <section id="speciality" className="sp3 wrap">
      <MedFloat kind="spec" />
      <BentoSpotlightGrid
        eyebrow="Specialities offered"
        title={<>Care for every <em>stage of life</em></>}
        description="Seven focused services across pregnancy, fetal medicine, bone & joint health and recovery, each led by a named specialist."
        cards={cards}
      />
    </section>
  )
}

function Media() {
  return (
    <section className="media wrap">
      <p className="eyebrow rv">In the media</p>
      <h2 className="big rv">Media <em>Reviews</em></h2>
      <div className="media-grid">
        {media.map((m, i) => (
          <a key={m.url} className="mcard rv" href={m.url} target="_blank" rel="noopener noreferrer" style={{ '--d': (i % 3) * 90 + 'ms' }} aria-label={`${m.title} (opens in a new tab)`}>
            <div className="mcover">
              <img src={m.img} alt="" loading="lazy" />
              <span className="play"><svg width="16" height="16" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1l10 6-10 6z" /></svg></span>
              <span className="outlet">{m.outlet}</span>
            </div>
            <h3>{m.title}</h3>
            <p>{m.sub}</p>
          </a>
        ))}
      </div>
    </section>
  )
}

function Review({ r, dup }) {
  const [open, setOpen] = useState(false)
  const long = r.text.length > 230
  return (
    <article className="rcard" aria-hidden={dup || undefined}>
      <div className="rhead">
        <span className="avatar">{r.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
        <div><b>{r.name}</b><small>Posted on Google</small></div>
        <svg className="gmark" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.400-.2-2H12v3.800h5.600a4.800 4.800 0 0 1-2.100 3.100v2.600h3.400c2-1.800 3.100-4.500 3.100-7.500z" /><path fill="#34A853" d="M12 22c2.800 0 5.200-.9 6.900-2.500l-3.400-2.600c-.9.600-2.100 1-3.500 1-2.700 0-5-1.800-5.800-4.300H2.700v2.700A10 10 0 0 0 12 22z" /><path fill="#FBBC05" d="M6.200 13.600a6 6 0 0 1 0-3.800V7.100H2.700a10 10 0 0 0 0 9z" /><path fill="#EA4335" d="M12 6c1.500 0 2.900.5 4 1.600l3-3A10 10 0 0 0 2.700 7.100l3.500 2.700C7 7.800 9.300 6 12 6z" /></svg>
      </div>
      <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
      <p className={'rtext' + (open || !long ? ' open' : '')}>{r.text}</p>
      {long && <button className="rmore" onClick={() => setOpen(!open)} aria-expanded={open} tabIndex={dup ? -1 : undefined}>{open ? 'Show less' : 'Read more'}</button>}
    </article>
  )
}

function Stories() {
  const half = Math.ceil(reviews.length / 2)
  const rows = [reviews.slice(0, half), reviews.slice(half)]
  return (
    <section id="stories" className="stories">
      <div className="wrap">
        <div className="stories-head rv">
          <div><p className="eyebrow">Testimonials</p><h2 className="big">Patient <em>Experience</em></h2><p className="lead">Verified reviews posted on Google by our patients.</p></div>
        </div>
      </div>
      <div className="mq" aria-label="Patient reviews">
        {rows.map((row, k) => (
          <div className={'mq-row' + (k ? ' rev' : '')} key={k} style={{ '--t': 70 + k * 12 + 's' }}>
            <div className="mq-track">
              {[0, 1].map((c) => (
                <div className="mq-set" key={c} aria-hidden={c ? true : undefined}>
                  {row.map((r) => <Review key={r.name} r={r} dup={c === 1} />)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="faq wrap">
      <div className="faq-head rv">
        <p className="eyebrow">Good to know</p>
        <h2 className="big sm">Frequently asked <em>questions</em></h2>
        <p className="lead">Quick answers about Jyraj Clinic, our doctors, timings and how to book.</p>
      </div>
      <div className="faq-list">
        {FAQ.map((f, i) => (
          <details className="faq-it rv" key={f.q} style={{ '--d': i * 50 + 'ms' }}>
            <summary><span>{f.q}</span><i aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Begin() {
  return (
    <section id="begin" className="begin2 wrap">
      <div className="begin2-head rv"><p className="eyebrow">Get appointment</p><h2 className="big">Talk to a <em>specialist</em></h2>
        <p className="lead">Fill in your details and press send. WhatsApp opens with your message already written.</p></div>
      <AppointmentForm eyebrow="Appointment details" title={<>Book your <em>visit</em></>} />
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="contact wrap">
      <MedFloat kind="contact" />
      <div className="contact-info rv">
        <p className="eyebrow">Contact us</p>
        <h2 className="big sm">Find <em>Jyraj Clinic</em></h2>
        <p className="lead2">Easy. Quick. Hassle-free. Choose your doctor, pick a time, and we’ll handle the rest.</p>
        <ul className="clist">
          <li><span>Address</span><p>{CONTACT.address}</p></li>
          <li><span>Phone</span><p><a href={'tel:' + CONTACT.phoneIntl.replace(/-/g, '')}>{CONTACT.phone}</a> · <a href={'tel:' + CONTACT.tel}>Tel {CONTACT.tel}</a></p></li>
          <li><span>Email</span><p>{CONTACT.emails.map((m) => <a key={m} href={'mailto:' + m}>{m}</a>)}</p></li>
          <li><span>Hours</span><p>Mon – Sat: 10:00 AM to 8:30 PM<br />Sunday: 10:00 AM to 1:30 PM</p></li>
        </ul>
        <div className="cbtns">
          <a className="solid-btn" href={CONTACT.mapLink} target="_blank" rel="noopener noreferrer">Get directions</a>
          <div className="social">{CONTACT.social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</div>
        </div>
      </div>
      <div className="map rv">
        <iframe title="Jyraj Clinic location on Google Maps" src={CONTACT.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="foot pfx-foot">
      <div className="ft wrap">
        <div className="ft-cta">
          <div><p className="eyebrow">Need care?</p><h3>Book your visit at <em>Jyraj Clinic</em></h3></div>
          <div className="ft-cta-btns">
            <a className="ft-btn" href="/contact#book">Book appointment <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h15M11 1l5 5-5 5" /></svg></a>
            <a className="ft-btn ghost" href={'tel:' + EMERGENCY.replace(/-/g, '')}><i aria-hidden="true" />Emergency {EMERGENCY}</a>
          </div>
        </div>

        <div className="ft-grid">
          <div className="ft-col ft-brand">
            <a href="/" className="ft-logo" aria-label="Jyraj Clinic home"><img src="/img/logo.webp" alt="" width="56" height="56" /><span>JYRAJ CLINIC</span></a>
            <p>Jyraj Clinic is a super speciality clinic situated in Noida, which has the absolute best specialists and medical care experts in Noida.</p>
            <div className="ft-social">
              {CONTACT.social.map(([n, u]) => (
                <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n + ' (opens in a new tab)'}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SOCIAL_ICONS[n]}</svg>
                </a>
              ))}
              <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp (opens in a new tab)">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15L2 22l5.100-1.300A10 10 0 1 0 12 2zm5.200 14c-.2.600-1.200 1.100-1.700 1.200-.5.100-1 .1-1.700-.1-3-1.200-5-4.300-5.100-4.500-.2-.2-1.200-1.600-1.200-3s.8-2.100 1-2.400c.3-.3.600-.3.800-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.400 0 .5l-.4.600-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.100 1 2.100 1.300 2.400 1.400.3.200.5.100.6-.1l.8-1c.2-.3.400-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.300z" /></svg>
              </a>
            </div>
          </div>

          <nav className="ft-col" aria-label="Our company">
            <h4>Our Company</h4>
            <ul>{[['Home', '/'], ['About us', '/about'], ['Speciality', '/speciality'], ['Gallery', '/gallery'], ['Contact', '/contact']].map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </nav>

          <nav className="ft-col" aria-label="Speciality">
            <h4>Speciality</h4>
            <ul>{specialityPages.map((x) => <li key={x.slug}><a href={'/speciality/' + x.slug}>{x.title}</a></li>)}</ul>
          </nav>

          <div className="ft-col ft-contact">
            <h4>Contact Info</h4>
            <address>
              <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.500" /></svg><span>Shop No. 13, Ground Floor, Tower Florence Plaza, Paramount Shopping Complex, Floraville, Sector-137, Noida – 201305 (U.P.)</span></p>
              <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg><span><a href={'tel:' + PHONE.replace(/-/g, '')}>{PHONE}</a><br /><a href="tel:01204146049">Tel : 1204146049</a></span></p>
              <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><span><a href={'mailto:' + EMAIL}>{EMAIL}</a></span></p>
              <p><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><span>Mon – Sat: 10:00 AM – 8:30 PM<br />Sunday: 10:00 AM – 1:30 PM</span></p>
            </address>
          </div>
        </div>
      </div>
      <ParticleFXFooter
        wordmark="Jyraj Clinic"
        items={[]}
        copyright={'© ' + new Date().getFullYear() + ' Jyraj Clinic, Noida'}
        showClock
        city="Noida"
        timeZone="Asia/Kolkata"
        background="#16211D"
        textColor="#e4ece9"
        linkColor="rgba(234, 244, 255, 0.68)"
        mutedColor="rgba(234, 244, 255, 0.42)"
        dividerColor="rgba(234, 244, 255, 0.13)"
        accentColor="#D2332B"
        particleColor="#e3ebe8"
        accentMix={0.35}
        imageColors={false}
        padding="72px 48px 28px 48px"
        gap={56}
        columnWidth={160}
        stageRatio={0.34}
        phoneRatio={0.62}
        dotSize={2.4}
        density={5}
        dust={40}
        cursorForce={50}
        touchAutoplay
        autoplayInterval={3}
        speed={1}
        wordmarkFont={{ fontFamily: '"Geist", system-ui, sans-serif', fontWeight: 500 }}
        linkFont={{ fontFamily: '"Geist", system-ui, sans-serif', fontWeight: 400, fontSize: 17, lineHeight: '1.5em', letterSpacing: '-0.01em' }}
        labelFont={{ fontFamily: '"Geist", system-ui, sans-serif', fontWeight: 500, fontSize: 11, lineHeight: '1.4em', letterSpacing: '0.1em' }}
        style={{ width: '100%' }}
      />
    </footer>
  )
}

function Home() {
  return (
    <>
      <CapsuleHero />
      <div className="dotted">
        <DotPattern cx={1} cy={1} cr={1} className="dotted-bg" />
        <Intro />
        <EcgLine label="Caring for every heartbeat" />
        <Offer />
        <Involve />
        <Doctors />
        <Specialities />
        <EcgLine label="Trusted by patients across Noida" />
        <Media />
        <Stories />
        <Faq />
        <Begin />
        <Contact />
      </div>
    </>
  )
}

export default function App({ ssrPath }) {
  const [menu, setMenu] = useState(false)
  const path = useRoute(ssrPath)
  useReveal(); useParallax()
  const Page = PAGES[path] || (path.startsWith('/speciality/') ? () => <SpecialityDetail slug={path.slice(12)} /> : path.startsWith('/doctor/') ? () => <DoctorPage slug={path.slice(8)} /> : null)
  return (
    <>
      <SideWidget />
      <Header onMenu={() => setMenu(true)} path={path} />
      <MenuOverlay open={menu} onClose={() => setMenu(false)} />
      <main>{Page ? <Suspense fallback={<div className="route-load" aria-busy="true" />}><Page /></Suspense> : <Home />}</main>
      <Footer />
    </>
  )
}
