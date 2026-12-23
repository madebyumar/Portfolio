'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AdminBadge, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import { AdminSaveBar } from '@/components/admin/kit'
import { adminToast } from '@/components/admin/feedback'
import { THEME_PALETTES, DEFAULT_PALETTE_ID, getPalette, type ThemePalette } from '@/lib/theme/palettes'
import { Check } from 'lucide-react'

function paletteVars(pal: ThemePalette): React.CSSProperties {
  return {
    '--pal': pal.dark.accent,
    '--pal-bg': pal.dark.bg,
    '--pal-card': pal.dark.card,
    '--pal-ink': pal.dark.accentInk,
    '--pal-dim': pal.dark.accentDim,
  } as React.CSSProperties
}

export default function AdminAppearancePage() {
  const supabase = useMemo(() => createClient(), [])
  const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE_ID)
  const [savedId, setSavedId] = useState(DEFAULT_PALETTE_ID)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const fetchTheme = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'theme').single()
    const value = data?.value as { paletteId?: string } | null
    const id = value?.paletteId && getPalette(value.paletteId).id === value.paletteId ? value.paletteId : DEFAULT_PALETTE_ID
    setPaletteId(id)
    setSavedId(id)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void fetchTheme(), 0)
    return () => clearTimeout(t)
  }, [fetchTheme])

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'theme', value: { paletteId }, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    if (error) {
      adminToast(error.message, 'err')
      setSaving(false)
      return
    }
    try {
      await fetch('/api/admin/revalidate', { method: 'POST' })
    } catch {
      // The save worked even if clearing the cache failed.
    }
    setSavedId(paletteId)
    setSaving(false)
    window.dispatchEvent(new CustomEvent('admin:palette-changed', { detail: paletteId }))
    adminToast(`${getPalette(paletteId).name} is now live on your site`)
  }

  const active = getPalette(paletteId)
  const saved = getPalette(savedId)
  const dirty = paletteId !== savedId

  return (
    <div>
      <AdminPageHeader
        title="Appearance"
        description="Pick a color palette. Click to preview it on the right, then save to publish it to your site."
        actions={
          <AdminBadge tone="ok">
            Live: {saved.name}
          </AdminBadge>
        }
      />

      {loading ? (
        <AdminSkeleton variant="cards" rows={6} />
      ) : (
        <div className="admin-appearance">
          <div className="admin-pal-grid">
            {THEME_PALETTES.map((pal, i) => {
              const selected = pal.id === paletteId
              return (
                <button
                  key={pal.id}
                  type="button"
                  className={['admin-pal-card', selected ? 'is-selected' : ''].join(' ')}
                  style={{ ...paletteVars(pal), animationDelay: `${Math.min(i, 16) * 25}ms` }}
                  onClick={() => setPaletteId(pal.id)}
                  aria-pressed={selected}
                >
                  <span className="admin-pal-mini" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="admin-pal-name">
                    <span className="admin-pal-dot" />
                    <span>{pal.name}</span>
                    {pal.id === savedId ? <AdminBadge tone="ok">live</AdminBadge> : pal.badge ? <AdminBadge>{pal.badge}</AdminBadge> : null}
                  </span>
                  {selected ? (
                    <span className="admin-pal-check" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="admin-site-mock" style={paletteVars(active)} aria-label={`Preview of ${active.name}`}>
            <div className="admin-site-mock-bar">
              <i />
              <i />
              <i />
              <small>yoursite.com</small>
            </div>
            <div className="admin-site-mock-nav">
              <span>
                Portfolio<b>.</b>
              </span>
              <small>Work · Blog · Contact</small>
            </div>
            <div className="admin-site-mock-hero">
              <span className="admin-site-mock-pill">Available for work</span>
              <h3>
                I build fast, <em>beautiful</em> web apps.
              </h3>
              <p>This is how your homepage accent color, buttons and cards will look with {active.name}.</p>
              <div className="admin-site-mock-btns">
                <span>View projects</span>
                <span>Contact</span>
              </div>
            </div>
            <div className="admin-site-mock-cards">
              <div>
                <strong>40+</strong>
                <small>projects shipped</small>
              </div>
              <div>
                <strong>5 yrs</strong>
                <small>experience</small>
              </div>
            </div>
          </div>
        </div>
      )}

      <AdminSaveBar
        dirty={dirty}
        saving={saving}
        onSave={() => void handleSave()}
        onReset={() => setPaletteId(savedId)}
        label={`Previewing ${active.name}, not saved yet`}
      />
    </div>
  )
}
