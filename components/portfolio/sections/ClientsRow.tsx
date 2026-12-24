import React from 'react'
import type { ClientLogo } from '@/lib/site-ops'

/** "Worked with" strip under the hero. Logos when given, otherwise the name as a wordmark. */
export function ClientsRow({ clients }: { clients: ClientLogo[] }) {
  if (clients.length === 0) return null
  return (
    <section className="clients-row" aria-label="Clients I have worked with">
      <p>WORKED WITH</p>
      <ul>
        {clients.map((c, i) => (
          <li key={c.name} data-reveal data-reveal-delay={i * 60}>
            {c.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.logo} alt={c.name} loading="lazy" decoding="async" />
            ) : (
              <span>{c.name}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
