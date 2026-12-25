'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { socialLink } from '../socialLinks'
import { PROJECT_TYPES as SHARED_TYPES, whatsappWithText, type ContactPrefill } from '@/lib/contact-link'
import { TurnstileField } from '@/components/portfolio/effects/TurnstileField'
import { celebrate } from '@/lib/ui/confetti'

interface ContactSectionProps {
  email?: string
  whatsapp?: string
  bookingUrl?: string
  cvUrl?: string
}

const PROJECT_TYPES: readonly string[] = SHARED_TYPES
const BUDGETS = ['Under $1k', '$1k – $5k', '$5k – $15k', '$15k+', 'Not sure yet']
const TIMELINES = ['ASAP', 'Within a month', '1 – 3 months', 'Flexible']

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''
const DRAFT_KEY = 'contact-draft'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FieldName = 'name' | 'email' | 'message'

/** Inline checks shown under each required field once the visitor has left it. */
function fieldError(field: FieldName, value: string): string {
  const v = value.trim()
  if (field === 'name') return v.length < 2 ? 'Please add your name.' : ''
  if (field === 'email') return !v ? 'Please add your email.' : EMAIL_RE.test(v) ? '' : 'That email looks incomplete.'
  return v.length < 10 ? 'A sentence or two about the project helps (10+ characters).' : ''
}

export function ContactSection({
  email = 'contact@umarshoaib.com',
  whatsapp = 'https://wa.me/923030890952',
  bookingUrl,
  cvUrl,
}: ContactSectionProps) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    company: '',
    projectType: '',
    budget: '',
    timeline: '',
  })
  const [turnstileToken, setTurnstileToken] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sentSuccess, setSentSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({ name: false, email: false, message: false })
  const [draftSaved, setDraftSaved] = useState(false)

  const errorFor = (f: FieldName) => (touched[f] ? fieldError(f, formData[f]) : '')
  const stateFor = (f: FieldName) => (!touched[f] ? undefined : fieldError(f, formData[f]) ? 'error' : 'ok')
  const touch = (f: FieldName) => setTouched((t) => (t[f] ? t : { ...t, [f]: true }))

  // Restore an unsent draft (typed earlier, then the tab was closed or reloaded).
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY)
        if (!raw) return
        const d = JSON.parse(raw) as Partial<typeof formData>
        if (!d || typeof d !== 'object') return
        setFormData((f) => ({
          ...f,
          name: f.name || String(d.name || ''),
          email: f.email || String(d.email || ''),
          subject: f.subject || String(d.subject || ''),
          message: f.message || String(d.message || ''),
        }))
      } catch {}
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  // Save the draft a moment after typing stops.
  useEffect(() => {
    const { name, email: mail, subject, message } = formData
    const id = window.setTimeout(() => {
      try {
        if (name || mail || subject || message) {
          localStorage.setItem(DRAFT_KEY, JSON.stringify({ name, email: mail, subject, message }))
          setDraftSaved(true)
        } else {
          localStorage.removeItem(DRAFT_KEY)
          setDraftSaved(false)
        }
      } catch {}
    }, 500)
    return () => window.clearTimeout(id)
  }, [formData])

  const onTurnstile = useCallback((token: string) => setTurnstileToken(token), [])

  // Open and pre-fill the form from ?type=&subject=… links (case studies, /hire quiz) or the
  // in-page `contact:prefill` event, then bring it into view.
  useEffect(() => {
    const apply = (p: ContactPrefill) => {
      const pick = (v: string | undefined, list: readonly string[]) => (v && list.includes(v) ? v : '')
      setFormData((f) => ({
        ...f,
        projectType: pick(p.type, PROJECT_TYPES) || f.projectType,
        budget: pick(p.budget, BUDGETS) || f.budget,
        timeline: pick(p.timeline, TIMELINES) || f.timeline,
        subject: p.subject ? p.subject.slice(0, 200) : f.subject,
        message: p.message && !f.message ? p.message.slice(0, 2000) : f.message,
      }))
      setSentSuccess(false)
      setShowForm(true)
      window.setTimeout(() => {
        document.getElementById('contact-inquiry-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        document.getElementById('contact-name')?.focus({ preventScroll: true })
      }, 350)
    }
    const params = new URLSearchParams(window.location.search)
    const fromUrl: ContactPrefill = {
      type: params.get('type') || undefined,
      subject: params.get('subject') || undefined,
      budget: params.get('budget') || undefined,
      timeline: params.get('timeline') || undefined,
      message: params.get('message') || undefined,
    }
    const t = Object.values(fromUrl).some(Boolean) ? window.setTimeout(() => apply(fromUrl), 0) : 0
    const onPrefill = (e: Event) => apply((e as CustomEvent<ContactPrefill>).detail || {})
    window.addEventListener('contact:prefill', onPrefill)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('contact:prefill', onPrefill)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Show every field's message at once and jump to the first problem instead of sending.
    const fields: FieldName[] = ['name', 'email', 'message']
    const firstBad = fields.find((f) => fieldError(f, formData[f]))
    if (firstBad) {
      setTouched({ name: true, email: true, message: true })
      document.getElementById(`contact-${firstBad}`)?.focus()
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      if (TURNSTILE_SITE_KEY && !turnstileToken) {
        setErrorMsg('Please complete the captcha.')
        setSubmitting(false)
        return
      }
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, turnstileToken }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setSentSuccess(true)
        celebrate()
        try {
          sessionStorage.setItem('contact-sent', '1') // the exit-intent card stays away after this
          localStorage.removeItem(DRAFT_KEY)
        } catch {}
        setTouched({ name: false, email: false, message: false })
        setDraftSaved(false)
        setFormData({ name: '', email: '', subject: '', message: '', company: '', projectType: '', budget: '', timeline: '' })
        setTurnstileToken('')
        void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('contact_submit'))
      } else {
        setErrorMsg(data.error || 'Failed to send message. Please try again.')
      }
    } catch {
      setErrorMsg('Network error. Please try again or use direct email.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      data-screen-label="Contact"
      style={{
        padding: '150px 40px 60px',
        boxSizing: 'border-box',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '13px',
          color: 'var(--accent)',
          marginBottom: '24px',
        }}
      >
        (07) HAVE A PROJECT IN MIND?
      </div>

      <a
        id="lets-talk"
        href={`mailto:${email}`}
        data-reveal
        style={{
          display: 'inline-block',
          fontFamily: 'var(--font-display), sans-serif',
          fontWeight: 800,
          fontSize: 'clamp(64px, 11vw, 160px)',
          lineHeight: 0.95,
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          color: 'transparent',
          WebkitTextStroke: '2px var(--ink)',
          textDecoration: 'none',
          transition: 'color var(--dur) var(--ease-out), -webkit-text-stroke-color var(--dur) var(--ease-out)',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--accent)'
          e.currentTarget.style.webkitTextStrokeColor = 'var(--accent)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'transparent'
          e.currentTarget.style.webkitTextStrokeColor = 'var(--ink)'
        }}
      >
        Let&apos;s talk ↗
      </a>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px',
          marginTop: '48px',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '13px',
        }}
      >
        <a
          id="contact-email-link"
          href={`mailto:${email}`}
          style={{
            borderBottom: '1px solid var(--line-40)',
            paddingBottom: '4px',
            color: 'var(--ink)',
            textDecoration: 'none',
          }}
        >
          {email.toUpperCase()}
        </a>

        {whatsapp && (
          <a
            id="contact-whatsapp-link"
            href={whatsappWithText(socialLink('whatsapp', whatsapp), "Hi Umar, I found your portfolio and I'd like to talk about a project.")}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              borderBottom: '1px solid var(--line-40)',
              paddingBottom: '4px',
              color: 'var(--ink)',
              textDecoration: 'none',
            }}
          >
            WHATSAPP ↗
          </a>
        )}

        {bookingUrl ? (
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-pill-link"
            onClick={() => {
              void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('booking_click', { source: 'contact' }))
            }}
          >
            BOOK A 20-MIN CALL ↗
          </a>
        ) : null}

        {cvUrl ? (
          <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="contact-pill-link">
            DOWNLOAD CV ↓
          </a>
        ) : null}

        <button
          type="button"
          aria-expanded={showForm}
          aria-controls="contact-inquiry-panel"
          onClick={() => setShowForm(!showForm)}
          style={{
            background: showForm ? 'var(--accent)' : 'transparent',
            color: showForm ? 'var(--accent-ink)' : 'var(--accent)',
            border: '1px solid var(--accent)',
            padding: '8px 18px',
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '12px',
            cursor: 'pointer',
            transition: 'all var(--dur-fast) var(--ease-out)',
          }}
        >
          {showForm ? 'CLOSE INQUIRY FORM ✕' : 'LEAVE A MESSAGE INBOX ✉'}
        </button>
      </div>

      {/* In-Page Quick Contact Form */}
      {showForm && (
        <div
          id="contact-inquiry-panel"
          style={{
            maxWidth: '560px',
            margin: '40px auto 0',
            textAlign: 'left',
            background: 'var(--card)',
            border: '1px solid var(--line-30)',
            padding: '32px',
            borderRadius: '4px',
          }}
        >
          {sentSuccess ? (
            <div role="status" className="contact-done">
              <div className="contact-done-check" aria-hidden="true">
                <svg viewBox="0 0 52 52">
                  <circle cx="26" cy="26" r="24" />
                  <path d="M15 27 l7 7 l15 -16" />
                </svg>
              </div>
              <h3>Message received!</h3>
              <p>Thanks for reaching out. Here&apos;s what happens next:</p>
              <ol>
                <li>
                  <strong>I read your brief</strong> and reply by email, usually within 24 hours.
                </li>
                <li>
                  <strong>A short call</strong> to clarify goals, scope and timeline.
                </li>
                <li>
                  <strong>A written plan and fixed quote</strong> so you know exactly what you get.
                </li>
              </ol>
              <div className="contact-done-actions">
                {bookingUrl ? (
                  <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="case-link is-primary">
                    BOOK THE CALL NOW ↗
                  </a>
                ) : null}
                <button type="button" className="case-link" onClick={() => setSentSuccess(false)}>
                  SEND ANOTHER MESSAGE
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 700,
                  fontSize: '18px',
                  marginBottom: '4px',
                  color: 'var(--ink)',
                }}
              >
                Direct Client Inquiry
              </div>

              {/* Honeypot — leave empty; hidden from users */}
              <div
                aria-hidden="true"
                style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}
              >
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  style={{
                    background: 'rgba(255, 80, 80, 0.1)',
                    border: '1px solid rgba(255, 80, 80, 0.3)',
                    color: '#ff7b7b',
                    padding: '10px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono), monospace',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-name"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono), monospace',
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    color: 'var(--ink-55)',
                    marginBottom: '6px',
                  }}
                >
                  YOUR NAME *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={120}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  onBlur={() => formData.name && touch('name')}
                  className="contact-field"
                  data-state={stateFor('name')}
                  aria-invalid={stateFor('name') === 'error' || undefined}
                  aria-describedby={errorFor('name') ? 'contact-name-error' : undefined}
                  style={{
                    width: '100%',
                    background: 'var(--bg)',
                    border: '1px solid var(--line-30)',
                    color: 'var(--ink)',
                    padding: '10px 14px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <p id="contact-name-error" className="contact-field-error" aria-live="polite" hidden={!errorFor('name')}>
                  {errorFor('name')}
                </p>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono), monospace',
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    color: 'var(--ink-55)',
                    marginBottom: '6px',
                  }}
                >
                  EMAIL ADDRESS *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  onBlur={() => formData.email && touch('email')}
                  className="contact-field"
                  data-state={stateFor('email')}
                  aria-invalid={stateFor('email') === 'error' || undefined}
                  aria-describedby={errorFor('email') ? 'contact-email-error' : undefined}
                  style={{
                    width: '100%',
                    background: 'var(--bg)',
                    border: '1px solid var(--line-30)',
                    color: 'var(--ink)',
                    padding: '10px 14px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                <p id="contact-email-error" className="contact-field-error" aria-live="polite" hidden={!errorFor('email')}>
                  {errorFor('email')}
                </p>
              </div>

              <fieldset className="contact-choices">
                <legend>WHAT DO YOU NEED?</legend>
                <div>
                  {PROJECT_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={formData.projectType === t}
                      className={formData.projectType === t ? 'is-on' : ''}
                      onClick={() => setFormData({ ...formData, projectType: formData.projectType === t ? '' : t })}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="contact-select-row">
                <label>
                  <span>BUDGET</span>
                  <select value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })}>
                    <option value="">Select…</option>
                    {BUDGETS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>TIMELINE</span>
                  <select value={formData.timeline} onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}>
                    <option value="">Select…</option>
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono), monospace',
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    color: 'var(--ink-55)',
                    marginBottom: '6px',
                  }}
                >
                  PROJECT / TOPIC
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  maxLength={200}
                  placeholder="e.g. Laravel API, AI integration, full-stack app"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  style={{
                    width: '100%',
                    background: 'var(--bg)',
                    border: '1px solid var(--line-30)',
                    color: 'var(--ink)',
                    padding: '10px 14px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono), monospace',
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    color: 'var(--ink-55)',
                    marginBottom: '6px',
                  }}
                >
                  YOUR MESSAGE *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  maxLength={5000}
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  onBlur={() => formData.message && touch('message')}
                  className="contact-field"
                  data-state={stateFor('message')}
                  aria-invalid={stateFor('message') === 'error' || undefined}
                  aria-describedby={errorFor('message') ? 'contact-message-error' : undefined}
                  style={{
                    width: '100%',
                    background: 'var(--bg)',
                    border: '1px solid var(--line-30)',
                    color: 'var(--ink)',
                    padding: '10px 14px',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
                <p id="contact-message-error" className="contact-field-error" aria-live="polite" hidden={!errorFor('message')}>
                  {errorFor('message')}
                </p>
                <div className="contact-field-meta">
                  <span aria-live="polite">{draftSaved ? 'Draft saved on this device' : ''}</span>
                  <span>{formData.message.length}/5000</span>
                </div>
              </div>

              {TURNSTILE_SITE_KEY ? (
                <TurnstileField siteKey={TURNSTILE_SITE_KEY} onToken={onTurnstile} />
              ) : null}

              <button
                type="submit"
                className="contact-submit"
                aria-busy={submitting}
                disabled={submitting}
                style={{
                  background: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  border: 'none',
                  padding: '12px 24px',
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  opacity: submitting ? 0.7 : 1,
                  marginTop: '8px',
                }}
              >
                {submitting ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" /> SENDING…
                  </>
                ) : (
                  'SEND INQUIRY ↗'
                )}
              </button>
            </form>
          )}
        </div>
      )}

      <div
        style={{
          marginTop: '28px',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '12px',
          letterSpacing: '0.1em',
          color: 'var(--ink-55)',
        }}
      >
        USUALLY REPLIES WITHIN 24 HOURS · GMT+5
      </div>
    </section>
  )
}

