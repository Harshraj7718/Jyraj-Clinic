import { useEffect, useRef, useState } from 'react'
import { DotPattern } from './components/ui/dot-pattern'
import { MedFloat, EcgLine } from './components/MedicalFX.jsx'
import { Doctors, SPEC_LAYOUT, SOCIAL_ICONS } from './App.jsx'
import { specialities, CONTACT, EMAIL, PHONE } from './data.js'
import { specialityPages } from './specialityData.js'
import { doctorPages } from './doctorData.js'
import gsap from 'gsap'
import AppointmentForm, { SERVICE_BY_SLUG } from './AppointmentForm.jsx'

const WA = '919407618500'
const Arrow = () => <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h15M11 1l5 5-5 5" /></svg>

function Shell({ children }) {
  return (
    <div className="dotted page">
      <DotPattern cx={1} cy={1} cr={1} className="dotted-bg" />
      {children}
    </div>
  )
}

function PageHero({ crumb, trail, title, lead, kind = 'page' }) {
  return (
    <section className="ph wrap">
      <MedFloat kind={kind} />
      <nav className="crumb rv" aria-label="Breadcrumb"><a href="/">Home</a><i>/</i>{trail || <span>{crumb}</span>}</nav>
      <h1 className="big rv">{title}</h1>
      {lead ? <p className="lead rv">{lead}</p> : null}
    </section>
  )
}

function CtaBand({ title = <>Book an appointment <em>today</em></>, text = 'Tell us what you need and our team will reply on WhatsApp within the working day.' }) {
  return (
    <section className="cta wrap rv">
      <div className="cta-in">
        <div><h2 className="big sm">{title}</h2><p>{text}</p></div>
        <div className="cta-btns">
          <a className="inv-btn" href="/contact#book">Get appointment <Arrow /></a>
          <a className="cta-ghost" href={'tel:' + CONTACT.phoneIntl.replace(/-/g, '')}>Call {CONTACT.phone}</a>
        </div>
      </div>
    </section>
  )
}

/* ---------------- About ---------------- */
export function AboutPage() {
  const pillars = [
    ['01', 'Evidence-based', 'Advanced, evidence-based treatment delivered by experienced specialists.'],
    ['02', 'Compassionate', 'Patient-first care that is personalized, ethical and comfortable.'],
    ['03', 'Multidisciplinary', 'Open communication and a team approach, so you understand every step of your care.'],
  ]
  return (
    <Shell>
      <PageHero crumb="About us" title={<>About <em>Jyraj Clinic</em></>} lead="Multi Speciality Clinic in Noida with Top-rated Doctors" />
      <section className="ab-pg wrap">
        <div className="ab-pg-img rv">
          <img className="a" src="/img/pregnancy.webp" alt="Mother-to-be receiving care at Jyraj Clinic" />
          <img className="b" src="/img/ultrasound.webp" alt="Ultrasound scan at Jyraj Clinic" />
          <span className="ab-pg-tag"><b>Sector-137</b>Noida</span>
        </div>
        <div className="ab-pg-txt rv">
          <p className="eyebrow">Welcome to Jyraj Clinic</p>
          <h2 className="big sm">A trusted multi-speciality healthcare destination</h2>
          <p>Welcome to <b>JYRAJ CLINIC</b>, a trusted multi-speciality healthcare destination located in <b>Sector-137, Noida</b>. We are committed to offering personalized, ethical, and high-quality medical care in a clean, safe, and comfortable environment.</p>
          <p>Founded with the vision of providing expert consultation and treatment across a range of medical specialties, our clinic brings together highly experienced specialists under one roof to ensure integrated, patient-centered care. Whether you’re visiting for a routine check-up or a specialized procedure, our team is here to guide you every step of the way.</p>
          <a className="inv-btn dk" href="/contact#book">Book an Appointment Today <Arrow /></a>
        </div>
      </section>
      <EcgLine label="Our mission" />
      <section className="ms wrap rv">
        <div className="ms-card">
          <div className="ms-left">
            <p className="eyebrow">Our mission</p>
            <svg className="ms-q" width="46" height="36" viewBox="0 0 46 36" fill="currentColor" aria-hidden="true"><path d="M0 36V20C0 8 6 1.500 18 0v7c-6 1.200-8.500 4.500-8.500 9H18v20zM26 36V20C26 8 32 1.500 44 0v7c-6 1.200-8.500 4.500-8.500 9H44v20z" /></svg>
            <p className="ms-quote">To provide advanced, evidence-based, and compassionate healthcare through expert professionals and patient-first care.</p>
            <p className="ms-sub">We believe in a multidisciplinary approach, open communication, and empowering patients with the knowledge they need for their well-being.</p>
          </div>
          <ul className="ms-pillars">{pillars.map(([n, t, d]) => <li key={n}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul>
        </div>
      </section>
      <Doctors />
      <CtaBand />
    </Shell>
  )
}

/* ---------------- Speciality ---------------- */
export function SpecialityPage() {
  const SLUGS = ['high-risk-pregnancy', 'pre-pregnancy-genetic-counseling', 'advanced-fetal-diagnostics', 'trauma-complex-procedures', 'arthroscopy-sports-medicine', 'joint-replacements', 'physiotherapy']
  const more = [['General & Laparoscopic Surgeon', 'general-laparoscopic-surgeon'], ['Dietitian', 'dietition']]
  return (
    <Shell>
      <PageHero crumb="Speciality" title={<>Our <em>specialities</em></>} lead="Expert care across pregnancy, fetal medicine, bone and joint health and recovery, each service led by a named specialist." />
      <section className="spp wrap">
        <nav className="spp-jump rv" aria-label="Jump to speciality">
          {specialities.map((s, k) => <a key={s.title} href={'#sp' + k}><b>{String(k + 1).padStart(2, '0')}</b>{s.short}</a>)}
        </nav>
        {specialities.map((s, k) => {
          const m = SPEC_LAYOUT[k]
          return (
            <article key={s.title} id={'sp' + k} className={'spp-row rv' + (k % 2 ? ' flip' : '')}>
              <div className="spp-img"><img src={m.image} alt={s.title} loading="lazy" style={{ objectPosition: m.focus }} /><span>{String(k + 1).padStart(2, '0')}</span></div>
              <div className="spp-txt">
                <p className="eyebrow">{s.short}</p>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <div className="spp-doc"><img src={m.av} alt="" /><span><small>Led by</small>{m.who}</span></div>
                <a className="inv-btn dk" href={'/speciality/' + SLUGS[k]}>Know More <Arrow /></a>
              </div>
            </article>
          )
        })}
        <div className="spp-more rv">
          <h3>Also at Jyraj Clinic</h3>
          <ul>{more.map(([x, sl]) => <li key={x}><a href={'/speciality/' + sl}>{x}</a></li>)}</ul>
        </div>
      </section>
      <CtaBand />
    </Shell>
  )
}

/* ---------------- Contact ---------------- */
export function ContactPage() {
  const cards = [
    ['24/7 Service', 'Call us on', <><a href="tel:01204146049">Tel : 1204146049</a><a href="tel:+919407618500">Mob : +91-9407618500</a></>, <path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />],
    ['Drop a mail', 'Mail address', <a href={'mailto:' + EMAIL}>{EMAIL}</a>, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>],
    ['Location', 'Visit us at', <span>Shop No. 13, Ground Floor, Tower Florence Plaza, Paramount Shopping Complex, Floraville, Sector-137, Noida – 201305, U.P.</span>, <><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.500" /></>],
    ['Office hours', 'Opening time', <span>Monday – Saturday: 10:00 AM to 8:30 PM<br />Sunday: 10:00 AM to 1:30 PM</span>, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>],
  ]
  return (
    <Shell>
      <PageHero crumb="Contact" title={<>Contact <em>us</em></>} lead="Reach out to us for appointments, queries, or more information. We’re just a call or visit away." />
      <section className="cpg wrap">
        <div className="cpg-cards">
          {cards.map(([h, s, body, ico], i) => (
            <div className="cpg-card rv" key={h} style={{ '--d': i * 80 + 'ms' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ico}</svg>
              <h3>{h}</h3><small>{s}</small><div>{body}</div>
            </div>
          ))}
        </div>
        <div className="cpg-social rv">
          <span>Follow us on social media</span>
          {[...CONTACT.social, ['WhatsApp', `https://wa.me/${WA}`]].map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}
        </div>
        <div className="cpg-main">
          <AppointmentForm id="book" />
          <div className="cpg-map rv"><iframe title="Jyraj Clinic location on Google Maps" src={CONTACT.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
        </div>
      </section>
    </Shell>
  )
}

/* ---------------- Gallery ---------------- */
const G1 = ['g01', 'g02', 'g03', 'g04', 'g05', 'g06', 'g07', 'g08']
const G2 = ['g09', 'g10', 'g11']
function Lightbox({ list, i, setI }) {
  useEffect(() => {
    if (i == null) return
    const k = (e) => {
      if (e.key === 'Escape') setI(null)
      if (e.key === 'ArrowRight') setI((i + 1) % list.length)
      if (e.key === 'ArrowLeft') setI((i - 1 + list.length) % list.length)
    }
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [i, list, setI])
  if (i == null) return null
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setI(null)}>
      <button className="lb-x" onClick={() => setI(null)} aria-label="Close">✕</button>
      <button className="lb-n prev" onClick={(e) => { e.stopPropagation(); setI((i - 1 + list.length) % list.length) }} aria-label="Previous">‹</button>
      <img src={`/img/gallery/${list[i]}.webp`} alt="" onClick={(e) => e.stopPropagation()} />
      <button className="lb-n next" onClick={(e) => { e.stopPropagation(); setI((i + 1) % list.length) }} aria-label="Next">›</button>
      <span className="lb-c">{i + 1} / {list.length}</span>
    </div>
  )
}
function GGroup({ eyebrow, title, text, files, cls, open }) {
  return (
    <section className="gal wrap">
      <div className="gal-head rv">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="big sm">{title}</h2>
        <p className="lead">{text}</p>
      </div>
      <div className={'gal-grid ' + cls}>
        {files.map((f, i) => (
          <button key={f} className="gal-it rv" style={{ '--d': (i % 4) * 70 + 'ms' }} onClick={() => open(f)} aria-label={`Open photo ${i + 1}`}>
            <img src={`/img/gallery/${f}.webp`} alt={title + ', photo ' + (i + 1)} loading="lazy" />
            <span aria-hidden="true">+</span>
          </button>
        ))}
      </div>
    </section>
  )
}
export function GalleryPage() {
  const [lb, setLb] = useState(null)
  const all = [...G1, ...G2]
  return (
    <Shell>
      <PageHero crumb="Gallery" title={<>Our <em>gallery</em></>} lead="Moments from the clinic and the community events our doctors take part in." />
      <GGroup eyebrow="Lovely Professional University, Punjab" title="29th Junior National Sepak Takraw Championship"
        text="Invited as chief guest at Lovely Professional University, Jalandhar, for the closing ceremony of the 29th Junior National Sepak Takraw Championship. Thanks to the Federation for inviting us."
        files={G1} cls="g-a" open={(f) => setLb(all.indexOf(f))} />
      <EcgLine label="Media coverage" />
      <GGroup eyebrow="Media coverage" title="Physiotherapy Support at 29th Junior National Sepak Takraw Championship"
        text="Invited as chief guest at Lovely Professional University, Jalandhar, for the closing ceremony of the 29th Junior National Sepak Takraw Championship. Thanks to the Federation for inviting us."
        files={G2} cls="g-b" open={(f) => setLb(all.indexOf(f))} />
      <Lightbox list={all} i={lb} setI={setLb} />
      <CtaBand />
    </Shell>
  )
}

const DOC_LINK = { 'Dr. Jyoti Gupta': 'jyoti-gupta', 'Dr. Rajesh Prasad Gupta': 'rajesh-prasad-gupta', 'Dt. Anu Pandita': 'anu-pandita', 'Dr. Kashish Chaudhary': 'kashish-chaudhary' }

/* ---------------- Speciality detail ---------------- */
function Item({ t }) {
  const m = t.match(/^(.{3,48}?)(?::| –) (.+)$/)
  return <li>{m ? <><b>{m[1]}</b> <span>{m[2]}</span></> : t}</li>
}
function Blocks({ list }) {
  return list.map((b, i) => {
    if (b.t === 'p') return <p key={i}>{b.x}</p>
    if (b.t === 'ul') return <ul key={i} className={b.chips ? 'sd-chips' : 'sd-ticks' + (b.items.every((x) => x.length < 62) ? ' two' : '')}>{b.items.map((x) => b.chips ? <li key={x}>{x}</li> : <Item key={x} t={x} />)}</ul>
    return null
  })
}
export function SpecialityDetail({ slug }) {
  const pg = specialityPages.find((x) => x.slug === slug)
  if (!pg) return <SpecialityPage />
  const d = pg.doctor
  const intro = []
  const secs = []
  for (const b of pg.blocks) {
    if (b.t === 'h') secs.push({ h: b.x, list: [] })
    else (secs.length ? secs[secs.length - 1].list : intro).push(b)
  }
  const initials = d.name.replace(/^(Dr|Dt)\.?\s*/, '').split(' ').map((w) => w[0]).slice(0, 2).join('')
  return (
    <Shell>
      <PageHero trail={<><a href="/speciality">Speciality</a><i>/</i><span>{pg.title}</span></>} title={pg.title} lead={pg.desc} />
      {pg.banner ? <div className="sd-banner wrap rv"><img src={pg.banner} alt={pg.title} /></div> : null}
      <section className="sd wrap">
        <div className="sd-main">
          {intro.length ? <div className="sd-intro rv"><Blocks list={intro} /></div> : null}
          {secs.map((s, i) => (
            <article key={i} className="sd-card rv">
              <h2>{s.h}</h2>
              <Blocks list={s.list} />
            </article>
          ))}
        </div>
        <aside className="sd-side">
          <div className="sd-doc rv">
            {d.img ? <img src={d.img} alt={d.name} /> : <span className="sd-mono">{initials}</span>}
            <p className="eyebrow">Your specialist</p>
            <h3>{DOC_LINK[d.name] ? <a href={'/doctor/' + DOC_LINK[d.name]}>{d.name}</a> : d.name}</h3>
            <p className="sd-role">{d.role}</p>
            <ul>{d.quals.map((q) => <li key={q}>{q}</li>)}</ul>
            {d.note ? <p className="sd-note">{d.note}</p> : null}
            <a className="inv-btn dk" href={'/contact?service=' + encodeURIComponent(SERVICE_BY_SLUG[slug] || '') + '#book'}>Book Appointment <Arrow /></a>
            <a className="sd-call" href={'tel:' + CONTACT.phoneIntl.replace(/-/g, '')}>Call {CONTACT.phone}</a>
          </div>
          <nav className="sd-other rv" aria-label="Other specialities">
            <h4>Other specialities</h4>
            <ul>{specialityPages.filter((x) => x.slug !== slug).map((x) => <li key={x.slug}><a href={'/speciality/' + x.slug}>{x.title}</a></li>)}</ul>
          </nav>
        </aside>
      </section>
      <CtaBand title={<>Talk to <em>{d.name.replace(/^(Dr|Dt)\.?\s*/, '')}</em></>} text={'Book a consultation for ' + pg.title.toLowerCase() + ' at Jyraj Clinic, Sector-137, Noida.'} />
    </Shell>
  )
}

/* ---------------- Doctor profile ---------------- */
function ListBlock({ items }) {
  const [all, setAll] = useState(false)
  const long = items.length > 7
  const shown = long && !all ? items.slice(0, 5) : items
  return (
    <>
      <ul className={'sd-ticks' + (items.every((x) => x.length < 62) ? ' two' : '')}>{shown.map((x) => <Item key={x} t={x} />)}</ul>
      {long ? <button type="button" className="dr-more" onClick={() => setAll(!all)} aria-expanded={all}>{all ? 'Show less' : `Show all ${items.length}`}</button> : null}
    </>
  )
}
function DocBlocks({ list }) {
  return list.map((b, i) => b.t === 'p' ? <p key={i}>{b.x}</p> : <ListBlock key={i} items={b.items} />)
}

export function DoctorPage({ slug }) {
  const d = doctorPages.find((x) => x.slug === slug)
  if (!d) return <AboutPage />
  const ref = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.to('.dr-fact', { y: -8, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.35 })
      gsap.from('.dr-photo', { scale: 0.94, opacity: 0, duration: 1, ease: 'power3.out' })
      gsap.from('.dr-ring', { scale: 0.6, opacity: 0, duration: 1.4, ease: 'power3.out', delay: 0.1 })
      gsap.to('.dr-ring', { rotation: 360, duration: 40, ease: 'none', repeat: -1, transformOrigin: '50% 50%' })
    }, ref)
    return () => ctx.revert()
  }, [slug])
  const paras = d.intro.filter((b) => b.t === 'p')
  const about = d.intro.slice(0, 7)
  const more = d.intro.slice(7)
  const initials = d.name.replace(/^(Dr|Dt)\.?\s*/, '').split(' ').map((w) => w[0]).slice(0, 2).join('')
  return (
    <Shell>
      <div ref={ref}>
        <PageHero trail={<><a href="/#doctors">Our specialists</a><i>/</i><span>{d.name}</span></>} title={d.name} lead={d.role + '. ' + d.line} />
        <section className="dr wrap">
          <div className="dr-media rv">
            <span className="dr-ring" aria-hidden="true" />
            <div className="dr-photo">{d.img ? <img src={d.img} alt={d.name} /> : <b>{initials}</b>}</div>
            {d.facts.map(([a, b], i) => <span key={a} className={'dr-fact dr-f' + i}><b>{a}</b>{b}</span>)}
          </div>
          <div className="dr-info rv">
            <p className="eyebrow">{d.role}</p>
            <h2 className="dr-line">{d.line}</h2>
            <ul className="dr-quals">{d.quals.map((q) => <li key={q}>{q}</li>)}</ul>
            <div className="dr-actions">
              <a className="inv-btn dk" href="/contact#book">Book Appointment <Arrow /></a>
              <a className="cta-ghost" href={'tel:' + CONTACT.phoneIntl.replace(/-/g, '')}>Call {CONTACT.phone}</a>
            </div>
            {slug === 'rajesh-prasad-gupta' ? (
              <div className="dr-social">
                <span>Follow Dr. Rajesh</span>
                {CONTACT.social.map(([n, u]) => (
                  <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={n + ' (opens in a new tab)'}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SOCIAL_ICONS[n]}</svg>
                    <b>{n}</b>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </section>
        <EcgLine label={'About ' + d.name} />
        <section className="sd wrap dr-body">
          <div className="sd-main">
            <article className="sd-card rv"><h2>About {d.name}</h2><DocBlocks list={about} /></article>
            {more.length ? <article className="sd-card rv"><h2>Roles &amp; assignments</h2><ListBlock items={more.filter((b) => b.t === 'p').map((b) => b.x)} /></article> : null}
            {d.sections.map((s) => <article className="sd-card rv" key={s.h}><h2>{s.h}</h2><DocBlocks list={s.blocks} /></article>)}
          </div>
          <aside className="sd-side">
            <nav className="sd-other rv" aria-label="Services">
              <h4>Services by {d.name.replace(/^(Dr|Dt)\.?\s*/, '').split(' ')[0]}</h4>
              <ul>{d.services.map((sl) => { const sp = specialityPages.find((x) => x.slug === sl); return sp ? <li key={sl}><a href={'/speciality/' + sl}>{sp.title}</a></li> : null })}</ul>
            </nav>
            <nav className="sd-other rv" aria-label="Other doctors">
              <h4>Our other specialists</h4>
              <ul>{doctorPages.filter((x) => x.slug !== slug).map((x) => <li key={x.slug}><a href={'/doctor/' + x.slug}>{x.name}<small>{x.role}</small></a></li>)}</ul>
            </nav>
          </aside>
        </section>
        <CtaBand title={<>Consult <em>{d.name.replace(/^(Dr|Dt)\.?\s*/, '')}</em></>} text={`Book a consultation with ${d.name} at Jyraj Clinic, Sector-137, Noida.`} />
      </div>
    </Shell>
  )
}
