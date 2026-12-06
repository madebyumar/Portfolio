import Link from 'next/link'

export function MaintenanceGate() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background: '#0e0e0c',
        color: '#f5f5f0',
        fontFamily: 'Archivo, system-ui, sans-serif',
        textAlign: 'center',
      }}
    >
      <div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 42, fontWeight: 800, marginBottom: 12 }}>
          umar<span style={{ color: '#d4ff3f' }}>.</span>
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, margin: '0 0 10px' }}>Under maintenance</h1>
        <p style={{ margin: '0 0 18px', opacity: 0.7, maxWidth: 420 }}>
          The portfolio is briefly offline for updates. Please check back soon.
        </p>
        <p style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, opacity: 0.5 }}>
          <Link href="/admin" style={{ color: '#d4ff3f' }}>
            Admin access
          </Link>
        </p>
      </div>
    </main>
  )
}
