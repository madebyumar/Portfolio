import React from 'react'
import { Brain, Code2, Database, Monitor, Network, Server, Wrench, type LucideIcon } from 'lucide-react'
import { SplitWords } from '../shared/SplitText'

/** Icon for a skill category, matched loosely on its name. */
function iconFor(category: string): LucideIcon {
  const c = category.toLowerCase()
  if (/front|ui|web/.test(c)) return Monitor
  if (/back|api|server/.test(c)) return Server
  if (/data|db|sql/.test(c)) return Database
  if (/ai|ml|machine|vision|llm/.test(c)) return Brain
  if (/tool|devops|ops|cloud|deploy/.test(c)) return Wrench
  if (/arch|system|design/.test(c)) return Network
  return Code2
}

/** "React · Vue, Blade / HTML" -> ['React', 'Vue', 'Blade / HTML'] (keeps "HTML / CSS" together). */
function splitSkills(list: string): string[] {
  return list
    .split(/\s*[·•,|]\s*/)
    .map((x) => x.trim())
    .filter(Boolean)
}

export interface SkillCategory {
  category: string
  name: string
  display_order?: number
}

interface CapabilitiesSectionProps {
  skills?: SkillCategory[]
}

const DEFAULT_SKILLS: SkillCategory[] = [
  {
    category: 'Frontend',
    name: 'React.js · Vue.js · React Native · Blade · JavaScript · HTML / CSS',
  },
  {
    category: 'Backend',
    name: 'Laravel · Node.js · Express.js · FastAPI · Flask · PHP · RESTful APIs · SOLID',
  },
  {
    category: 'Databases',
    name: 'MySQL · PostgreSQL · MongoDB · Redis · Firebase · Supabase',
  },
  {
    category: 'AI / ML',
    name: 'Python · TensorFlow · Keras · YOLO · OpenAI API · Computer Vision · LLMs',
  },
  {
    category: 'Tools / DevOps',
    name: 'Git · Docker · Linux · n8n · Postman · Vercel',
  },
  {
    category: 'Architecture',
    name: 'MVC · Clean Architecture · Microservices · API-first Design',
  },
]

export function CapabilitiesSection({ skills }: CapabilitiesSectionProps) {
  const items = skills && skills.length > 0 ? skills : DEFAULT_SKILLS
  const techs = Array.from(
    new Set(items.flatMap((s) => String(s.name || '').split(/[,·|/]/).map((t) => t.trim())).filter((t) => t && t.length < 28))
  ).slice(0, 30)

  return (
    <section
      id="skills"
      data-screen-label="Skills"
      style={{
        padding: '130px 40px 0',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '24px',
          marginBottom: '60px',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '13px',
            color: 'var(--accent)',
          }}
        >
          (03)
        </span>
        <h2
          data-reveal
          className="split"
          aria-label="Capabilities"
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
          <SplitWords text="Capabilities" />
        </h2>
      </div>

      <div
        id="skills-grid"
        style={{
          borderTop: '1px solid var(--line)',
          perspective: '1400px',
        }}
      >
        {items.map((s, idx) => {
          const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`
          const delay = idx * 70
          const Icon = iconFor(s.category)
          return (
            <div
              key={idx}
              data-reveal
              data-reveal-delay={delay}
              style={{
                display: 'grid',
                gridTemplateColumns: '70px minmax(0, 1fr) minmax(0, 1.5fr)',
                gap: '32px',
                padding: '34px 8px',
                borderBottom: '1px solid var(--line)',
                alignItems: 'baseline',
                transformOrigin: '50% 100%',
              }}
              className="skills-row-responsive"
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: '13px',
                  color: 'var(--ink-45)',
                }}
              >
                {num}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 800,
                  fontSize: 'clamp(20px, 2.2vw, 32px)',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.01em',
                  overflowWrap: 'break-word',
                }}
              >
                <Icon className="skill-icon" aria-hidden="true" size={20} strokeWidth={1.75} />
                {s.category}
              </span>
              <ul className="skill-chips" aria-label={`${s.category} skills`}>
                {splitSkills(s.name).map((skill, i) => (
                  <li key={skill} style={{ '--i': i } as React.CSSProperties}>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {techs.length > 0 && (
        <div className="tech-marquee">
          <div className="tech-marquee-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {techs.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
