'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'

import type { Project } from '@/lib/data/types'
import { SplitWords } from '../shared/SplitText'
import { MediaImage } from '../shared/MediaImage'

export type ProjectItem = Project

interface SelectedWorkProps {
  projects: Project[]
}

export function SelectedWork({ projects }: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const previewImgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const sec = sectionRef.current
    const preview = previewRef.current
    const previewImg = previewImgRef.current
    if (!sec || !preview || !previewImg) return

    let lx: number | null = null
    let ly: number | null = null
    let raf: number | null = null

    const handleMouseMove = (e: MouseEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = null
        const x = e.clientX
        const y = e.clientY
        const dx = x - (lx ?? x)
        const dy = y - (ly ?? y)
        lx = x
        ly = y

        const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v))
        const ry = clamp(dx * 1.4, 22)
        const rx = clamp(-dy * 1.4, 22)

        preview.style.transform = `translate(${x + 34}px, ${y - 150}px)`
        previewImg.style.transform = `perspective(900px) rotateY(${ry}deg) rotateX(${rx}deg)`
      })
    }

    const handleMouseLeave = () => {
      preview.style.opacity = '0'
      lx = null
      ly = null
    }

    // Warm the preview images once the page is idle so hovering a row never shows a blank frame.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const warm = () => projects.forEach((p) => p.img && (new Image().src = p.img))
    const warmId = fine ? window.setTimeout(warm, 2500) : 0

    sec.addEventListener('mousemove', handleMouseMove)
    sec.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      sec.removeEventListener('mousemove', handleMouseMove)
      sec.removeEventListener('mouseleave', handleMouseLeave)
      if (raf) cancelAnimationFrame(raf)
      window.clearTimeout(warmId)
    }
  }, [projects])

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-screen-label="Projects"
      style={{
        padding: '130px 0 0',
        position: 'relative',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '24px',
          margin: '0 40px 60px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '24px' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              color: 'var(--accent)',
            }}
          >
            (02)
          </span>
          <h2
            data-reveal
            className="split"
            aria-label="Selected work"
            style={{
              margin: 0,
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(44px, 6vw, 84px)',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 1,
            }}
          >
            <SplitWords text="Selected work" />
          </h2>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '12.5px',
            color: 'var(--ink-55)',
          }}
        >
          EACH ROW OPENS A CASE STUDY
        </span>
      </div>

      <div id="projects-list" style={{ borderTop: '1px solid var(--line)' }}>
        {projects.map((p, idx) => {
          const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`
          return (
            <Link
              key={p.slug}
              href={`/project/${encodeURIComponent(p.slug)}`}
              data-reveal
              data-hover-bg
              onMouseEnter={() => {
                if (previewImgRef.current && p.img) {
                  previewImgRef.current.src = p.img
                }
                if (previewRef.current) {
                  previewRef.current.style.opacity = '1'
                  previewRef.current.style.scale = '1'
                }
              }}
              onMouseLeave={() => {
                if (previewRef.current) {
                  previewRef.current.style.opacity = '0'
                  previewRef.current.style.scale = '0.86'
                }
              }}
              style={{
                display: 'grid',
                gridTemplateColumns: '90px 1fr auto auto',
                alignItems: 'center',
                gap: '28px',
                padding: '38px 40px',
                borderBottom: '1px solid var(--line)',
                color: 'var(--ink)',
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)',
              }}
              className="project-row-responsive"
            >
              <span
                className="pr-num"
                style={{
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: '13px',
                  color: 'inherit',
                  opacity: 0.6,
                }}
              >
                {num}
              </span>
              {p.img ? (
                <span className="project-row-thumb" aria-hidden="true">
                  <MediaImage src={p.img} alt="" width={112} height={72} sizes="112px" style={{ objectFit: 'cover' }} />
                </span>
              ) : null}
              <span
                style={{
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 700,
                  fontSize: 'clamp(22px, 2.6vw, 36px)',
                  lineHeight: 1.1,
                  letterSpacing: '-0.01em',
                  color: 'inherit',
                }}
              >
                {p.title}
              </span>
              <span
                className="pr-cat"
                style={{
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: '12px',
                  letterSpacing: '0.06em',
                  color: 'inherit',
                  opacity: 0.65,
                  textTransform: 'uppercase',
                }}
              >
                {p.category}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 700,
                  fontSize: '26px',
                  color: 'inherit',
                }}
              >
                ↗
              </span>
            </Link>
          )
        })}
      </div>

      <div style={{ marginTop: '36px' }}>
        <Link href="/work" className="case-link">
          VIEW ALL WORK →
        </Link>
      </div>

      <div
        ref={previewRef}
        id="hover-preview"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 60,
          pointerEvents: 'none',
          opacity: 0,
          scale: '0.86',
          transition: 'opacity var(--dur-fast) var(--ease-out), scale var(--dur) var(--ease-out)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={previewImgRef}
          id="hover-preview-img"
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"
          alt=""
          aria-hidden="true"
          decoding="async"
          style={{
            width: '420px',
            height: '270px',
            objectFit: 'cover',
            display: 'block',
            border: '1px solid var(--line-30)',
            boxShadow: '0 50px 90px rgba(0,0,0,0.65)',
            transition: 'transform var(--dur-fast) var(--ease-out)',
            willChange: 'transform',
          }}
        />
      </div>
    </section>
  )
}
