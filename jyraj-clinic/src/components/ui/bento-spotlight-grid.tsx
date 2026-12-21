"use client"

import * as React from "react"

/*
 * Bento spotlight grid: cards of different sizes whose borders glow as the cursor
 * gets near (the closer, the brighter), with a soft light inside the hovered card
 * and a subtle 3D tilt. Cards can be large or small, with a photo or a flat colour.
 * Plain React + CSS (rebuilt from the Framer "Bento Spotlight Grid" idea).
 */

export type BentoTone = "dark" | "light" | "red"
export type BentoSize = "sm" | "lg" | "xl"

export type BentoCard = {
  id: string
  /** Small pill label, e.g. the speciality name. */
  label: string
  /** Index number shown top right. */
  number: string
  heading: string
  body: string
  /** sm: photo above text. lg: half-width, photo beside text. xl: full width, photo beside text. */
  size?: BentoSize
  /** Put the photo on the right in lg/xl cards. */
  flip?: boolean
  tone?: BentoTone
  /** Photo of the offer. */
  image?: string
  focus?: string
  footer?: React.ReactNode
  href?: string
}

export type BentoSpotlightGridProps = {
  eyebrow?: string
  title?: React.ReactNode
  description?: string
  cards: BentoCard[]
  className?: string
}

export default function BentoSpotlightGrid({ eyebrow, title, description, cards, className = "" }: BentoSpotlightGridProps) {
  const grid = React.useRef(null as HTMLDivElement | null)

  React.useEffect(() => {
    const el = grid.current
    if (!el) return
    if (matchMedia("(hover: none)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const items = Array.from(el.querySelectorAll(".bsg-card")) as HTMLElement[]
    let raf = 0, px = 0, py = 0, inside = false
    const paint = () => {
      raf = 0
      for (const c of items) {
        const r = c.getBoundingClientRect()
        const dx = Math.max(r.left - px, 0, px - r.right)
        const dy = Math.max(r.top - py, 0, py - r.bottom)
        const d = Math.hypot(dx, dy)
        c.style.setProperty("--mx", (px - r.left).toFixed(1) + "px")
        c.style.setProperty("--my", (py - r.top).toFixed(1) + "px")
        c.style.setProperty("--p", inside ? Math.max(0, 1 - d / 280).toFixed(3) : "0")
      }
    }
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; inside = true; if (!raf) raf = requestAnimationFrame(paint) }
    const leave = () => { inside = false; if (!raf) raf = requestAnimationFrame(paint) }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave) }
  }, [])

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const c = e.currentTarget
    const r = c.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    c.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateZ(0)`
  }
  const untilt = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = "" }

  return (
    <div className={"bsg " + className}>
      {(eyebrow || title || description) && (
        <header className="bsg-head">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          {title ? <h2 className="big">{title}</h2> : null}
          {description ? <p className="lead">{description}</p> : null}
        </header>
      )}
      <div className="bsg-grid" ref={grid}>
        {cards.map((c) => {
          const Tag: any = c.href ? "a" : "article"
          return (
            <Tag
              key={c.id}
              href={c.href}
              className={["bsg-card", "s-" + (c.size || "sm"), c.flip ? "flip" : "", "tone-" + (c.tone || "light")].join(" ").trim()}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="bsg-media">
                {c.image ? <img className="bsg-img" src={c.image} alt={c.label} loading="lazy" style={{ objectPosition: c.focus || "50% 40%" }} /> : null}
                <span className="bsg-label">{c.label}</span>
                <span className="bsg-num">{c.number}</span>
              </div>
              <div className="bsg-body">
                <h3>{c.heading}</h3>
                <p>{c.body}</p>
                {c.footer ? <div className="bsg-foot">{c.footer}</div> : null}
              </div>
            </Tag>
          )
        })}
      </div>
    </div>
  )
}
