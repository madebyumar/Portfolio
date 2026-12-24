import React from 'react'
import { SplitWords } from '../shared/SplitText'

const STEPS = [
  {
    title: 'Discover',
    time: 'Week 0',
    body: 'A short call to understand the goal, users and constraints. You get a written scope, timeline and fixed quote within 48 hours.',
  },
  {
    title: 'Build',
    time: 'Weekly sprints',
    body: 'Working software from the first week, on a staging link you can click through. Written progress updates every week, no surprises.',
  },
  {
    title: 'Launch',
    time: 'Go-live',
    body: 'Deployment, monitoring, backups and a hand-over doc. Your team owns the code, the accounts and the infrastructure.',
  },
  {
    title: 'Support',
    time: '30 days included',
    body: 'Bug fixes are free for a month after launch, then optional monthly care for updates, new features and performance work.',
  },
]

/** "How I work": four steps that light up in sequence as the section scrolls in. */
export function ProcessSection() {
  return (
    <section id="process" className="process" data-screen-label="Process">
      <div className="process-head">
        <span>PROCESS</span>
        <h2 data-reveal className="split" aria-label="How I work">
          <SplitWords text="How I work" />
        </h2>
      </div>
      <div className="process-track" data-scroll-line>
        <span className="process-line" aria-hidden="true" />
        <ol className="process-steps">
        {STEPS.map((step, i) => (
          <li key={step.title} data-reveal data-reveal-delay={i * 120}>
            <span className="process-num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{step.title}</h3>
            <small>{step.time}</small>
            <p>{step.body}</p>
          </li>
        ))}
        </ol>
      </div>
    </section>
  )
}
