'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { contactHref } from '@/lib/contact-link'

type Need = 'web' | 'api' | 'ai' | 'automation' | 'fix'
type Stage = 'idea' | 'spec' | 'live'
type When = 'ASAP' | '1 – 3 months' | 'Flexible'

const NEEDS: { id: Need; label: string; type: string; service: { href: string; label: string } }[] = [
  { id: 'web', label: 'A web app or SaaS', type: 'Web app', service: { href: '/services/web-development', label: 'Web development' } },
  { id: 'api', label: 'An API or backend', type: 'API / backend', service: { href: '/services/backend-development', label: 'Backend & API development' } },
  { id: 'ai', label: 'An AI chatbot or AI feature', type: 'AI integration', service: { href: '/services/ai-chatbot-development', label: 'AI chatbot development' } },
  { id: 'automation', label: 'Automation between my tools', type: 'AI integration', service: { href: '/services/ai-automation', label: 'AI automation' } },
  { id: 'fix', label: 'Fixes or features on an existing app', type: 'Fix / improve', service: { href: '/services/full-stack-development', label: 'Full-stack development' } },
]

const STAGES: { id: Stage; label: string }[] = [
  { id: 'idea', label: 'Just an idea' },
  { id: 'spec', label: 'I have designs or a spec' },
  { id: 'live', label: 'It is already live' },
]

const WHEN: { id: When; label: string }[] = [
  { id: 'ASAP', label: 'As soon as possible' },
  { id: '1 – 3 months', label: 'In the next 1–3 months' },
  { id: 'Flexible', label: 'Flexible' },
]

function recommend(need: Need, stage: Stage): { pkg: 'Launch' | 'Product' | 'Care'; why: string } {
  if (need === 'fix' || stage === 'live')
    return { pkg: 'Care', why: 'You already have something running, so a monthly block of hours for features, fixes and upgrades fits best.' }
  if (stage === 'idea' || need === 'automation')
    return { pkg: 'Launch', why: 'Start small: one focused build with a scoping call and written plan, so you can test the idea before committing to more.' }
  return { pkg: 'Product', why: 'You know what you want, so a full build with admin, auth and integrations, delivered in reviewed milestones, fits best.' }
}

/** Three quick questions that point a visitor to a package and a pre-filled contact form. */
export function HireQuiz() {
  const [need, setNeed] = useState<Need | null>(null)
  const [stage, setStage] = useState<Stage | null>(null)
  const [when, setWhen] = useState<When | null>(null)
  const step = !need ? 0 : !stage ? 1 : !when ? 2 : 3

  const reset = () => {
    setNeed(null)
    setStage(null)
    setWhen(null)
  }

  const option = (active: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" className={`quiz-option${active ? ' is-active' : ''}`} aria-pressed={active} onClick={onClick}>
      {label}
    </button>
  )

  const needDef = NEEDS.find((n) => n.id === need)
  const result = need && stage ? recommend(need, stage) : null

  return (
    <div className="hire-quiz" aria-live="polite">
      <div className="quiz-progress" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={i < step ? 'is-done' : i === step ? 'is-current' : ''} />
        ))}
      </div>

      {step === 0 && (
        <fieldset>
          <legend>1 / 3 · What do you need?</legend>
          <div className="quiz-options">{NEEDS.map((n) => option(need === n.id, n.label, () => setNeed(n.id)))}</div>
        </fieldset>
      )}
      {step === 1 && (
        <fieldset>
          <legend>2 / 3 · Where is the project now?</legend>
          <div className="quiz-options">{STAGES.map((s) => option(stage === s.id, s.label, () => setStage(s.id)))}</div>
          <button type="button" className="quiz-back" onClick={() => setNeed(null)}>← Back</button>
        </fieldset>
      )}
      {step === 2 && (
        <fieldset>
          <legend>3 / 3 · When do you want to start?</legend>
          <div className="quiz-options">{WHEN.map((w) => option(when === w.id, w.label, () => setWhen(w.id)))}</div>
          <button type="button" className="quiz-back" onClick={() => setStage(null)}>← Back</button>
        </fieldset>
      )}
      {step === 3 && result && needDef && (
        <div className="quiz-result">
          <p className="quiz-result-eyebrow">SUGGESTED STARTING POINT</p>
          <h3>{result.pkg} package</h3>
          <p>{result.why}</p>
          <p className="quiz-result-service">
            Related service: <Link href={needDef.service.href}>{needDef.service.label} →</Link>
          </p>
          <div className="quiz-result-actions">
            <Link
              href={contactHref({
                type: needDef.type,
                subject: `${result.pkg} package: ${needDef.label.toLowerCase()}`,
                timeline: when === '1 – 3 months' ? '1 – 3 months' : when || undefined,
                message: `Stage: ${STAGES.find((s) => s.id === stage)?.label}.\n\nWhat I'd like to build:\n`,
              })}
              className="case-link is-primary"
              data-track="hire_cta"
              data-track-source="hire-quiz"
            >
              SEND MY BRIEF →
            </Link>
            <a href="#packages" className="case-link">
              COMPARE PACKAGES
            </a>
            <button type="button" className="quiz-back" onClick={reset}>
              Start over
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
