"use client"

import * as React from "react"
import "@fontsource/instrument-serif/400.css"
import "@fontsource/geist/400.css"
import "@fontsource/geist/500.css"
import "@fontsource/geist/600.css"

// Capsule hero (adapted from the "Pestle" pharmacy hero). One sequence on one clock:
//   1. a count runs while the two capsule pictures and the font load;
//   2. the closed capsule drops into the room and lands on the floor;
//   3. it pulls open: the cap slides off the base and floats up behind the word;
//   4. the word rises letter by letter between the two halves;
//   5. the copy and the buttons arrive last.
// The two halves are the same two elements from the first frame to the last.
// Any click, key or wheel skips to the end; reduced motion shows the end at once.

export interface CapsuleHeroProps {
  height?: string
  word?: string
  copy?: string
  ctaLabel?: string
  ctaHref?: string
  secondLabel?: string
  secondHref?: string
  intro?: boolean
  className?: string
}

// #region timeline
/** Measured on the two pictures, as fractions of each picture's box. */
export const CAP = { pivot: [0.0957, 0.7199], sleeve: 130 / 760, length: 722.5 / 760, turn: 28.07 }
export const BASE = { mouth: [786 / 983, 287 / 486] }
export const T = {
  countMin: 600,
  countFade: [0, 240],
  drop: [0, 540],
  settle: [540, 740],
  split: [680, 1380],
  clipEnd: 0.42,
  swap: 0.62,
  word: [1100, 1740],
  letter: 62,
  letterDur: 520,
  ui: [1580, 2280],
  name: [1500, 2450],
  nameLetter: 55,
  nameDur: 700,
  uiStep: 110,
  uiDur: 480,
}
export const TOTAL = Math.max(T.ui[1], T.name[1] + 400)

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const win = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const easeIn = (x: number) => x * x

export interface Geo {
  W: number; H: number; F: number
  bl: number; bt: number; bw: number; bh: number
  cl: number; ct: number; cw: number; ch: number
}

/** The whole scene at time t (ms after the gate opens). Offsets are px from each part's resting place. */
export function pose(t: number, g: Geo, letterCount = 8, uiCount = 4, nameCount = 0) {
  const bo = { x: BASE.mouth[0] * g.bw, y: BASE.mouth[1] * g.bh }
  const co = { x: CAP.pivot[0] * g.cw, y: CAP.pivot[1] * g.ch }
  const mouth = { x: g.bl + bo.x, y: g.bt + bo.y }
  const pivotRest = { x: g.cl + co.x, y: g.ct + co.y }
  const sleeve = CAP.sleeve * g.cw
  const capLen = (CAP.length - CAP.sleeve) * g.cw

  const lift = mouth.y + 0.45 * g.bh
  const d = win(t, T.drop[0], T.drop[1])
  const s = win(t, T.settle[0], T.settle[1])
  const bounce = Math.sin(Math.PI * s) * 0.06 * g.F * (1 - s)
  const y = -lift * (1 - easeIn(d)) - (d >= 1 ? bounce : 0)
  const r = -16 * (1 - easeOut(d)) + (d >= 1 ? 2.2 * Math.sin(Math.PI * s) * (1 - s) : 0)
  const rad = (r * Math.PI) / 180
  const W = { x: mouth.x, y: mouth.y + y }

  const q = easeInOut(win(t, T.split[0], T.split[1]))
  const closedPivot = { x: W.x - sleeve * Math.cos(rad), y: W.y - sleeve * Math.sin(rad) }
  const ctrl = { x: Math.max(closedPivot.x, pivotRest.x) + 0.25 * g.cw, y: closedPivot.y - 0.05 * g.F }
  const bez = (a: number, b: number, c: number) => (1 - q) * (1 - q) * a + 2 * (1 - q) * q * b + q * q * c
  const pv = { x: bez(closedPivot.x, ctrl.x, pivotRest.x), y: bez(closedPivot.y, ctrl.y, pivotRest.y) }
  const capR = (r + CAP.turn) * (1 - q)
  const clip = q >= T.clipEnd ? 0 : sleeve * (1 - q / T.clipEnd)

  const near = clamp01(1 + y / (0.9 * g.F))
  const letters = Array.from({ length: letterCount }, (_, i) => easeOut(win(t, T.word[0] + i * T.letter, T.word[0] + i * T.letter + T.letterDur)))
  const ui = Array.from({ length: uiCount }, (_, i) => easeOut(win(t, T.ui[0] + i * T.uiStep, T.ui[0] + i * T.uiStep + T.uiDur)))
  const names = Array.from({ length: nameCount }, (_, i) => easeOut(win(t, T.name[0] + i * T.nameLetter, T.name[0] + i * T.nameLetter + T.nameDur)))
  return {
    names,
    base: { x: W.x - mouth.x, y: W.y - mouth.y, r, ox: bo.x, oy: bo.y },
    cap: { x: pv.x - pivotRest.x, y: pv.y - pivotRest.y, r: capR, ox: co.x, oy: co.y, clip, front: q < T.swap },
    contact: near * near,
    contactWide: capLen * (1 - q),
    capShadow: q,
    count: 1 - easeOut(win(t, T.countFade[0], T.countFade[1])),
    letters,
    ui,
  }
}

/** The count shown while the gate is closed: time-led, but it holds at 92 until the pictures are in. */
export function countAt(elapsed: number, loaded: boolean): number {
  const p = clamp01(elapsed / T.countMin)
  return Math.floor(100 * (loaded ? p : Math.min(p, 0.92)))
}

/** Clip polygon (px, in the cap's own box) that hides everything closer than `k` to its open end. */
export function capClip(k: number, cw: number, ch: number): string {
  if (k <= 0) return "none"
  const th = (-CAP.turn * Math.PI) / 180
  const u = { x: Math.cos(th), y: Math.sin(th) }
  const n = { x: -u.y, y: u.x }
  const p = { x: CAP.pivot[0] * cw + u.x * k, y: CAP.pivot[1] * ch + u.y * k }
  const L = 4 * (cw + ch)
  const pts = [
    [p.x + n.x * L, p.y + n.y * L],
    [p.x - n.x * L, p.y - n.y * L],
    [p.x - n.x * L + u.x * L, p.y - n.y * L + u.y * L],
    [p.x + n.x * L + u.x * L, p.y + n.y * L + u.y * L],
  ]
  return "polygon(" + pts.map(([x, y]) => x.toFixed(1) + "px " + y.toFixed(1) + "px").join(",") + ")"
}
// #endregion

const SERIF = "'Instrument Serif', ui-serif, Georgia, serif"
const NAME_TEXT = "Jyraj Clinic"
const SANS = "'Geist', ui-sans-serif, system-ui, sans-serif"

const CSS =
  ".pph-root{--pph-wall:#EDF2F1;--pph-floor:#dde7e4;--pph-light:rgba(255,255,255,.8);--pph-green:#16211D;--pph-text:#16211D;--pph-on:#EDF2F1;--pph-shade:22,33,29;position:relative;width:100%;overflow:hidden;container-type:size;container-name:pph;isolation:isolate;background:var(--pph-wall);color:var(--pph-text);font-family:" + SANS + "}" +
  ".pph-in{position:absolute;inset:0;--g:clamp(20px,4cqw,72px);--nav:clamp(76px,9cqh,96px);--F:min(calc((100cqw - 2 * var(--g)) * 0.86 / 3.6),calc((100cqh - var(--nav) - 190px) / 1.6));--rk:1.75;--wk:1.39;--floor:calc(100cqh - 0.1 * var(--F));--rw:calc(var(--rk) * var(--F));--rh:calc(var(--rw) * 0.4944);--rx:calc(var(--g) + 0.6 * var(--F));--base:calc(var(--floor) - var(--rh) + 0.2 * var(--F));--wt:calc(var(--base) - 0.84 * var(--F));--ww:calc(var(--wk) * var(--F));--wh:calc(var(--ww) * 0.8974);--wx:calc(var(--rx) + var(--rw) - 0.1 * var(--ww));--wy:max(calc(var(--nav) + 12px),calc(var(--wt) + 0.3 * var(--F) - var(--wh)));--lg:calc(0.5 * var(--F))}" +
  ".pph-room{position:absolute;inset:0;z-index:0;background:radial-gradient(60% 75% at 6% 0%,var(--pph-light),transparent 70%),linear-gradient(to bottom,var(--pph-wall) 0,var(--pph-wall) calc(var(--floor) - 0.45 * var(--F)),var(--pph-floor) calc(var(--floor) - 0.05 * var(--F)),var(--pph-floor) 100%)}" +
  ".pph-root a:focus-visible{outline:2px solid var(--pph-green);outline-offset:4px;border-radius:2px}" +
  ".pph-copy{position:absolute;left:var(--g);top:calc(var(--nav) + 0.06 * var(--F) + 16px);width:min(28em,calc(var(--wx) - var(--g) - 0.3 * var(--F)));z-index:5;font-size:clamp(14px,calc(var(--F) * 0.05),18px)}" +
  ".pph-copy .pph-kick{margin:0 0 1em;font-size:.72em;letter-spacing:.26em;text-transform:uppercase;font-weight:500;opacity:.7}" +
  ".pph-copy p{margin:0;line-height:1.55;max-width:26em}" +
  ".pph-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.8em 1.4em;margin-top:1.1em}" +
  ".pph-cta{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 1.5em;border-radius:999px;background:var(--pph-green);color:var(--pph-on);text-decoration:none;font-weight:600;font-size:1em;line-height:1;transition:transform .2s ease,box-shadow .2s ease}" +
  ".pph-cta:hover{transform:translateY(-2px);box-shadow:0 12px 22px -14px rgba(var(--pph-shade),.9)}" +
  ".pph-second{color:var(--pph-green);text-decoration:none;font-weight:500;padding:6px 0;background:linear-gradient(currentColor,currentColor) 0 100%/100% 1px no-repeat;transition:background-size .25s ease}" +
  ".pph-second:hover{background-size:0 1px}" +
  ".pph-word{position:absolute;left:var(--g);top:var(--wt);margin:0;z-index:3;font-family:" + SERIF + ";font-weight:400;font-size:var(--F);line-height:1;letter-spacing:-0.02em;color:var(--pph-green);white-space:nowrap}" +
  ".pph-l{display:inline-block}" +
  ".pph-name{position:absolute;right:var(--g);--nx:calc(var(--rx) + 1.13 * var(--rw));top:calc(var(--floor) - 0.5 * var(--rh) - 0.6em);margin:0;margin-right:-0.3em;z-index:3;font-family:" + SANS + ";font-weight:400;font-size:min(calc(0.15 * var(--F)),calc((100cqw - var(--g) - var(--nx)) / 11.2));line-height:1.1;letter-spacing:0.3em;text-transform:uppercase;color:var(--pph-green);white-space:pre}" +
  ".pph-name .pph-nl{display:inline-block}" +
  ".pph-namesub{position:absolute;right:var(--g);top:calc(var(--floor) - 0.5 * var(--rh) + 0.115 * var(--F));margin:0;z-index:3;font-size:clamp(10px,calc(var(--F) * 0.034),13px);letter-spacing:.3em;text-transform:uppercase;font-weight:500;opacity:.6;white-space:nowrap;text-align:right}" +  ".pph-part{position:absolute;margin:0;pointer-events:none}" +
  ".pph-part img{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;object-fit:contain}" +
  ".pph-cap{left:var(--wx);top:var(--wy);width:var(--ww);height:var(--wh);z-index:2}" +
  ".pph-base{left:var(--rx);top:calc(var(--floor) - var(--rh));width:var(--rw);height:var(--rh);z-index:4}" +
  ".pph-shadow{position:absolute;pointer-events:none;z-index:1}" +
  ".pph-contact{left:calc(var(--rx) + 0.03 * var(--rw));width:calc(0.98 * var(--rw));top:calc(var(--floor) - 0.035 * var(--F));height:calc(0.07 * var(--F));background:radial-gradient(closest-side,rgba(var(--pph-shade),.62),rgba(var(--pph-shade),.28) 55%,rgba(var(--pph-shade),0))}" +
  ".pph-cast{left:calc(var(--rx) + 0.12 * var(--rw));width:calc(1.08 * var(--rw));top:calc(var(--floor) - 0.06 * var(--F));height:calc(0.2 * var(--F));background:radial-gradient(closest-side,rgba(var(--pph-shade),.2),rgba(var(--pph-shade),0))}" +
  ".pph-capshadow{left:calc(var(--wx) + 0.3 * var(--ww));width:calc(0.85 * var(--ww));top:calc(var(--floor) - 0.05 * var(--F));height:calc(0.13 * var(--F));background:radial-gradient(closest-side,rgba(var(--pph-shade),.16),rgba(var(--pph-shade),0))}" +
  ".pph-logo2{position:absolute;right:calc(var(--g) + 36px);top:calc(var(--floor) - 0.5 * var(--rh) - 0.6 * 0.15 * var(--F) - var(--lg) - 14px);width:var(--lg);height:auto;aspect-ratio:1;z-index:5;object-fit:contain;filter:drop-shadow(0 14px 26px rgba(var(--pph-shade),.28));animation:pphFloat 6s ease-in-out infinite}" +
  "@keyframes pphFloat{50%{translate:0 -10px}}" +
  ".pph-count{position:absolute;left:0;right:0;top:50%;z-index:7;margin:0;text-align:center;font-family:" + SERIF + ";font-size:clamp(28px,3cqw,44px);line-height:1;color:var(--pph-green);font-variant-numeric:tabular-nums;pointer-events:none}" +
  ".pph-root[data-intro=wait] .pph-l,.pph-root[data-intro=wait] .pph-nl,.pph-root[data-intro=wait] .pph-ui{opacity:0}" +
  ".pph-root[data-intro=wait] .pph-part{transform:translateY(-200cqh)}" +
  ".pph-root[data-intro=wait] .pph-shadow{opacity:0}" +
  ".pph-root[data-intro=done] .pph-count{display:none}" +
  "@container pph (max-width:700px) or (max-aspect-ratio:1/1){" +
  ".pph-in{--g:20px;--nav:max(84px,calc(50svh - 88px - 1.3 * (100vw - 40px) * 0.2389));--F:calc((100cqw - 2 * var(--g)) * 0.86 / 3.6);--floor:calc(var(--nav) + 2.5 * var(--F));--lg:max(calc(0.5 * var(--F)),46px)}" +
  ".pph-name{font-size:max(10px,min(calc(0.15 * var(--F)),calc((100cqw - var(--g) - var(--nx)) / 11.2)))}" +
  ".pph-namesub{display:none}" +
  ".pph-logo2{right:var(--g)}" +
  ".pph-copy{left:var(--g);right:var(--g);width:auto;max-width:34em;top:calc(var(--floor) + 0.1 * var(--F) + 22px);bottom:auto;font-size:15px}" +
  "}" +
  "@media (max-width:700px),(max-aspect-ratio:1/1){.pph-root{height:max(100svh,calc(84px + 2.6 * (100vw - 40px) * 0.2389 + 260px))!important}}" +
  "@media (prefers-reduced-motion: reduce){.pph-logo2{animation:none}.pph-cta,.pph-second{transition:none}.pph-cta:hover{transform:none}}"

export function CapsuleHero({
  height = "100svh",
  word = "Healing.",
  copy = "Specialist care for pregnancy, fetal medicine and bone & joint health. Top-rated doctors, scans and labs on site, and appointments without the long wait, in Sector 137, Noida.",
  ctaLabel = "Book an appointment",
  ctaHref = "#begin",
  secondLabel = "Call the clinic",
  secondHref = "tel:+919407618500",
  intro = true,
  className = "",
}: CapsuleHeroProps) {
  const rootRef = React.useRef(null as HTMLElement | null)

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const q = (s: string) => root.querySelector(s) as HTMLElement
    const inner = q(".pph-in"), base = q(".pph-base"), cap = q(".pph-cap"), wordEl = q(".pph-word")
    const count = q(".pph-count"), contact = q(".pph-contact"), cast = q(".pph-cast"), capShadow = q(".pph-capshadow")
    const letters = Array.from(root.querySelectorAll(".pph-l")) as HTMLElement[]
    const ui = Array.from(root.querySelectorAll(".pph-ui")) as HTMLElement[]
    const nameLetters = Array.from(root.querySelectorAll(".pph-nl")) as HTMLElement[]
    const nameEl = q(".pph-name")
    const imgs = Array.from(root.querySelectorAll("img"))

    const finish = () => {
      for (const el of [base, cap, contact, cast, capShadow, ...letters, ...nameLetters, ...ui]) {
        el.style.transform = ""; el.style.opacity = ""; el.style.clipPath = ""; el.style.zIndex = ""; el.style.transformOrigin = ""; el.style.width = ""
      }
      root.dataset.intro = "done"
    }
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!intro || reduce) { finish(); return }

    let raf = 0, gone = false, loaded = false, gateAt = -1, skip = false
    const start = performance.now()
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    Promise.all([
      ...imgs.map((im) => (im.complete && im.naturalWidth > 0 ? Promise.resolve() : new Promise((r) => { im.addEventListener("load", r, { once: true }); im.addEventListener("error", r, { once: true }) }))),
      fonts && fonts.load ? fonts.load("400 100px 'Instrument Serif'").catch(() => undefined) : Promise.resolve(),
    ]).then(() => { loaded = true })
    const failsafe = window.setTimeout(() => { loaded = true }, 6000)
    const onSkip = () => { skip = true }
    const events = ["pointerdown", "keydown", "wheel", "touchstart"]
    for (const e of events) root.addEventListener(e, onSkip, { passive: true })

    const apply = (t: number) => {
      const F = parseFloat(getComputedStyle(wordEl).fontSize)
      const g: Geo = {
        W: inner.clientWidth, H: inner.clientHeight, F,
        bl: base.offsetLeft, bt: base.offsetTop, bw: base.offsetWidth, bh: base.offsetHeight,
        cl: cap.offsetLeft, ct: cap.offsetTop, cw: cap.offsetWidth, ch: cap.offsetHeight,
      }
      const p = pose(t, g, letters.length, ui.length, nameLetters.length)
      const move = (el: HTMLElement, x: number, y: number, r: number, ox: number, oy: number) => {
        if (Math.abs(x) < 0.05 && Math.abs(y) < 0.05 && Math.abs(r) < 0.005) { el.style.transform = ""; el.style.transformOrigin = ""; return }
        el.style.transformOrigin = ox + "px " + oy + "px"
        el.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px) rotate(" + r.toFixed(3) + "deg)"
      }
      move(base, p.base.x, p.base.y, p.base.r, p.base.ox, p.base.oy)
      move(cap, p.cap.x, p.cap.y, p.cap.r, p.cap.ox, p.cap.oy)
      const clip = capClip(p.cap.clip, g.cw, g.ch)
      cap.style.clipPath = clip === "none" ? "" : clip
      cap.style.zIndex = p.cap.front ? "5" : ""
      contact.style.opacity = p.contact >= 0.999 ? "" : String(p.contact)
      contact.style.width = p.contactWide < 0.05 ? "" : "calc(0.98 * var(--rw) + " + p.contactWide.toFixed(1) + "px)"
      cast.style.opacity = p.contact >= 0.999 ? "" : String(p.contact)
      capShadow.style.opacity = p.capShadow >= 0.999 ? "" : String(p.capShadow)
      count.style.opacity = String(p.count)
      const place = (el: HTMLElement, o: number, dy: number) => {
        if (o >= 0.999 && Math.abs(dy) < 0.05) { el.style.opacity = ""; el.style.transform = ""; return }
        el.style.opacity = String(o); el.style.transform = "translateY(" + dy.toFixed(2) + "px)"
      }
      letters.forEach((el, i) => { const v = p.letters[i]; place(el, Math.min(1, v * 1.6), (1 - v) * 0.32 * F) })
      ui.forEach((el, i) => { const v = p.ui[i]; place(el, v, (1 - v) * 14) })
      nameLetters.forEach((el, i) => {
        const v = p.names[i]
        if (v >= 0.999) { el.style.opacity = ""; el.style.transform = ""; return }
        el.style.opacity = v <= 0 ? "0" : "1"; el.style.transform = "translateX(" + (-(el.offsetLeft + nameEl.offsetLeft - (g.bl + 0.93 * g.bw)) * (1 - v)).toFixed(2) + "px) rotate(" + ((1 - v) * -14).toFixed(2) + "deg)"
      })
    }

    const tick = (now: number) => {
      if (gone) return
      const elapsed = now - start
      if (gateAt < 0) {
        if (skip) loaded = true
        count.textContent = countAt(elapsed, loaded) + "%"
        if (loaded && (skip || elapsed >= T.countMin)) { gateAt = now; root.dataset.intro = "play"; count.textContent = "100%" }
      }
      if (gateAt >= 0) {
        const t = skip ? TOTAL : now - gateAt
        if (t >= TOTAL) { finish(); return }
        apply(t)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      gone = true; cancelAnimationFrame(raf); window.clearTimeout(failsafe)
      for (const e of events) root.removeEventListener(e, onSkip)
    }
  }, [intro])

  return (
    <section ref={rootRef} id="top" className={"pph-root " + className} style={{ height }} data-intro="wait" aria-labelledby="pph-title">
      <style>{CSS}</style>
      <div className="pph-in">
        <div className="pph-room" aria-hidden="true" />

        <div className="pph-copy">
          <p className="pph-kick pph-ui">Multi Speciality Clinic · Noida</p>
          <p className="pph-ui">{copy}</p>
          <div className="pph-actions">
            <a className="pph-cta pph-ui" href={ctaHref}>{ctaLabel}</a>
            <a className="pph-second pph-ui" href={secondHref}>{secondLabel}</a>
          </div>
        </div>

        <img className="pph-logo2 pph-ui" src="/img/logo-cutout.webp" alt="Jyraj Clinic, Noida (U.P.) emblem" width={256} height={256} decoding="async" />

        <p className="pph-name" aria-hidden="true">{Array.from(NAME_TEXT).map((c, i) => <span key={i} className="pph-nl">{c}</span>)}</p>
        <p className="pph-namesub pph-ui" aria-hidden="true">Sector 137 · Noida (U.P.)</p>
        <span className="pph-shadow pph-capshadow" aria-hidden="true" />
        <span className="pph-shadow pph-cast" aria-hidden="true" />
        <span className="pph-shadow pph-contact" aria-hidden="true" />
        <figure className="pph-part pph-cap" aria-hidden="true">
          <img src="/img/capsule-white.webp" alt="" width={760} height={682} decoding="async" />
        </figure>
        <h1 id="pph-title" className="pph-word" aria-label={"Jyraj Clinic, multi speciality clinic in Noida: " + word}>
          {Array.from(word).map((c, i) => <span key={i} className="pph-l" aria-hidden="true">{c}</span>)}
        </h1>
        <figure className="pph-part pph-base">
          <img src="/img/capsule-red.webp" alt="An opened capsule: the red base lies on the floor and the white cap hovers above it" width={983} height={486} decoding="async" />
        </figure>
        <p className="pph-count" aria-hidden="true">0%</p>
      </div>
    </section>
  )
}

export default CapsuleHero
