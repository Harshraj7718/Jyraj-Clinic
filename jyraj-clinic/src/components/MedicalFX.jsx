import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ART = {
  plus: <><rect x="20" y="8" width="16" height="40" rx="5" {...S} /><rect x="8" y="20" width="40" height="16" rx="5" {...S} /></>,
  pill: <g transform="rotate(-35 28 28)"><rect x="6" y="18" width="44" height="20" rx="10" {...S} /><path d="M28 18v20" {...S} /><path d="M12 25h6" {...S} /></g>,
  heart: <><path d="M28 47C10 35 6 24 11 16c4-6 13-6 17 1 4-7 13-7 17-1 5 8 1 19-17 31z" {...S} /><path d="M12 28h9l3-6 5 11 3-5h10" {...S} /></>,
  bone: <g transform="rotate(-40 28 28)"><path d="M16 22a6 6 0 1 1 5-8h14a6 6 0 1 1 5 8v12a6 6 0 1 1-5 8H21a6 6 0 1 1-5-8z" {...S} transform="rotate(90 28 28) scale(.8) translate(7 7)" /></g>,
  syringe: <g transform="rotate(40 28 28)"><rect x="18" y="16" width="20" height="24" rx="3" {...S} /><path d="M28 40v10M28 16V8M22 8h12M18 24h6M18 30h6M18 36h6" {...S} /></g>,
  steth: <><path d="M14 8v14a10 10 0 0 0 20 0V8" {...S} /><path d="M24 32v4a10 10 0 0 0 20 0v-3" {...S} /><circle cx="44" cy="28" r="4" {...S} /></>,
  dna: <><path d="M16 6c0 14 24 18 24 44M40 6c0 14-24 18-24 44" {...S} /><path d="M19 16h18M22 28h12M22 40h14" {...S} /></>,
}
const SETS = {
  intro: [['heart', '6%', '12%', 64], ['plus', '90%', '20%', 46], ['pill', '82%', '78%', 58]],
  offer: [['syringe', '4%', '70%', 62], ['pill', '93%', '14%', 54], ['plus', '50%', '3%', 38]],
  doctors: [['steth', '5%', '14%', 70], ['plus', '93%', '60%', 44], ['heart', '88%', '8%', 52]],
  spec: [['bone', '3%', '30%', 66], ['dna', '95%', '46%', 60], ['plus', '70%', '4%', 40], ['heart', '8%', '88%', 50]],
  page: [['heart', '82%', '22%', 80], ['plus', '70%', '62%', 44], ['pill', '92%', '58%', 58]],
  contact: [['plus', '7%', '20%', 50], ['pill', '92%', '72%', 56]],
}

export function MedFloat({ kind }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.mfx-i').forEach((n, i) => {
        gsap.to(n.firstChild, { y: gsap.utils.random(-18, 18), rotation: gsap.utils.random(-14, 14), duration: gsap.utils.random(3.5, 6), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * 0.4 })
        gsap.fromTo(n, { y: 60 }, { y: -60 * (i % 2 ? 1 : -1.4), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } })
      })
      gsap.from('.mfx-i', { scale: 0.4, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'back.out(1.7)', scrollTrigger: { trigger: el.parentElement, start: 'top 75%' } })
    }, el)
    return () => ctx.revert()
  }, [])
  return (
    <div className="mfx" ref={ref} aria-hidden="true">
      {SETS[kind].map(([k, x, y, s], i) => (
        <span className="mfx-i" key={i} style={{ left: x, top: y, width: s, height: s }}>
          <svg viewBox="0 0 56 56" width="100%" height="100%">{ART[k]}</svg>
        </span>
      ))}
    </div>
  )
}

export function EcgLine({ label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const path = el.querySelector('.hb-p')
    const dot = el.querySelector('.hb-dot')
    const len = path.getTotalLength()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gsap.set(path, { strokeDasharray: 'none' }); return }
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: {
          trigger: el, start: 'top 85%', end: 'top 30%', scrub: 0.6,
          onUpdate: (st) => { const pt = path.getPointAtLength(len * st.progress); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y) },
        },
      })
      gsap.from('.hb-label', { opacity: 0, y: 12, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 80%' } })
    }, el)
    return () => ctx.revert()
  }, [])
  const beat = (x) => `L${x} 50 L${x + 14} 50 L${x + 22} 30 L${x + 34} 82 L${x + 46} 8 L${x + 58} 64 L${x + 66} 50 L${x + 90} 50`
  let d = 'M0 50'
  for (let x = 40; x < 1200; x += 240) d += beat(x) + ' L' + (x + 240) + ' 50'
  return (
    <div className="hb" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
        <path d={d} className="hb-ghost" />
        <path d={d} className="hb-p" />
        <circle className="hb-dot" r="5" cx="0" cy="50" />
      </svg>
      {label ? <span className="hb-label">{label}</span> : null}
    </div>
  )
}

/* ---------- animated line-art for the "What we offer" cards ---------- */
const K = { fill: 'none', stroke: '#16211D', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const R = { fill: 'none', stroke: '#B8140F', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }

const ART_SVG = {
  scan: (
    <>
      <g className="a-arcs" fill="none" stroke="#B8140F" strokeWidth="2.4" strokeLinecap="round">
        <path d="M52 52a40 40 0 0 1 56 0" /><path d="M40 40a58 58 0 0 1 80 0" /><path d="M28 28a76 76 0 0 1 104 0" />
      </g>
      <g className="a-probe" transform="rotate(0 80 92)">
        <rect x="64" y="64" width="32" height="26" rx="9" {...K} fill="#fff" />
        <path d="M70 90v20a10 10 0 0 0 20 0V90" {...K} fill="#fff" />
        <path d="M72 76h16" {...K} />
      </g>
    </>
  ),
  xray: (
    <>
      <rect x="28" y="14" width="104" height="92" rx="10" {...K} fill="#fff" />
      <g className="a-bone" transform="rotate(-38 80 60)">
        <path d="M44 60h72" {...K} strokeWidth="8" stroke="#dde7e4" />
        <path d="M44 60h72" {...K} strokeWidth="2" />
        <circle cx="40" cy="53" r="7" {...K} fill="#fff" /><circle cx="40" cy="67" r="7" {...K} fill="#fff" />
        <circle cx="120" cy="53" r="7" {...K} fill="#fff" /><circle cx="120" cy="67" r="7" {...K} fill="#fff" />
      </g>
      <rect className="a-sweep" x="30" y="14" width="100" height="5" rx="2.500" fill="#B8140F" opacity=".85" />
    </>
  ),
  pill: (
    <>
      <g className="a-pill" transform="rotate(-35 80 60)">
        <g className="a-half-a"><path d="M80 44H58a16 16 0 0 0 0 32h22z" {...K} fill="#fff" /></g>
        <g className="a-half-b"><path d="M80 44h22a16 16 0 0 1 0 32H80z" {...R} fill="#f5d6d3" /></g>
      </g>
      <g className="a-dot" fill="#B8140F"><circle cx="30" cy="28" r="3.500" /><circle cx="132" cy="94" r="3" /><circle cx="122" cy="26" r="2.500" /></g>
      <g className="a-plus" {...K}><path d="M28 92v12M22 98h12" /></g>
    </>
  ),
  flask: (
    <>
      <defs><clipPath id="fclip"><path d="M68 18h24v34l24 46a8 8 0 0 1-7 12H51a8 8 0 0 1-7-12l24-46z" /></clipPath></defs>
      <g clipPath="url(#fclip)">
        <rect className="a-liquid" x="30" y="76" width="100" height="50" fill="#B8140F" opacity=".78" />
        <g className="a-bub" fill="#fff"><circle cx="70" cy="100" r="3" /><circle cx="88" cy="106" r="2.500" /><circle cx="80" cy="96" r="2" /><circle cx="96" cy="100" r="3.200" /></g>
      </g>
      <path d="M68 18h24v34l24 46a8 8 0 0 1-7 12H51a8 8 0 0 1-7-12l24-46z" {...K} />
      <path d="M62 18h36" {...K} />
    </>
  ),
  heart: (
    <>
      <g className="a-heart"><path d="M80 104C38 78 30 52 42 36c9-12 28-11 38 4 10-15 29-16 38-4 12 16 4 42-38 68z" {...K} fill="#f5d6d3" /></g>
      <path className="a-ecg" d="M18 62h30l8-18 12 40 12-56 12 44 8-10h34" {...R} />
    </>
  ),
}

export function OfferArt({ kind }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, paused: true })
      if (kind === 'scan') {
        gsap.set('.a-arcs path', { transformOrigin: '80px 64px' })
        tl.fromTo('.a-arcs path', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.6, stagger: 0.3, ease: 'power1.out' })
          .to('.a-arcs path', { opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.1')
        gsap.to('.a-probe', { rotation: 6, transformOrigin: '80px 100px', duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      }
      if (kind === 'xray') {
        tl.fromTo('.a-sweep', { y: 0 }, { y: 84, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: 1 })
        gsap.to('.a-bone', { rotation: -30, transformOrigin: '80px 60px', duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      }
      if (kind === 'pill') {
        tl.to('.a-half-a', { x: -9, duration: 0.7, ease: 'power2.inOut' }, 0).to('.a-half-b', { x: 9, duration: 0.7, ease: 'power2.inOut' }, 0)
          .to('.a-half-a,.a-half-b', { x: 0, duration: 0.7, ease: 'power2.inOut' }, 1.1)
        gsap.to('.a-pill', { y: -6, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
        gsap.to('.a-dot circle', { y: -8, opacity: 0.35, duration: 1.4, stagger: 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' })
        gsap.to('.a-plus', { rotation: 90, transformOrigin: '28px 98px', duration: 2.4, repeat: -1, ease: 'none' })
      }
      if (kind === 'flask') {
        tl.to('.a-liquid', { y: -7, duration: 1.1, yoyo: true, repeat: 1, ease: 'sine.inOut' })
        gsap.fromTo('.a-bub circle', { y: 0, opacity: 0.9 }, { y: -44, opacity: 0, duration: 2, stagger: { each: 0.45, repeat: -1 }, repeat: -1, ease: 'power1.in' })
      }
      if (kind === 'heart') {
        gsap.set('.a-heart', { transformOrigin: '80px 70px' })
        tl.to('.a-heart', { scale: 1.1, duration: 0.14, ease: 'power2.out' }).to('.a-heart', { scale: 1, duration: 0.14 })
          .to('.a-heart', { scale: 1.07, duration: 0.14 }).to('.a-heart', { scale: 1, duration: 0.5, ease: 'power2.out' }).to({}, { duration: 0.35 })
        const p = el.querySelector('.a-ecg'); const len = p.getTotalLength()
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
        gsap.to(p, { strokeDashoffset: 0, duration: 1.8, repeat: -1, ease: 'none' })
      }
      ScrollTrigger.create({ trigger: el, start: 'top 90%', end: 'bottom 5%', onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) })
      const card = el.closest('.oc')
      const fast = () => tl.timeScale(2.2), slow = () => tl.timeScale(1)
      card?.addEventListener('mouseenter', fast); card?.addEventListener('mouseleave', slow)
    }, el)
    return () => ctx.revert()
  }, [kind])
  return <svg ref={ref} className="oc-art" viewBox="0 0 160 120" role="img" aria-hidden="true">{ART_SVG[kind]}</svg>
}
