'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AdminButton, AdminField, AdminPageHeader, AdminSection, AdminSkeleton } from '@/components/admin/ui'
import { AdminCounter, AdminSaveBar, AdminSwitch, AdminTabs } from '@/components/admin/kit'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { BarChart3, Globe, Mail, Shield, Trash2, User, Wrench } from 'lucide-react'
import { DEFAULT_SITE_OPS, asSiteOps, type SiteOps } from '@/lib/site-ops'

interface ProfileSettings {
  name: string
  role: string
  headline: string
  bio: string
  location: string
  timezone: string
  status: string
  email: string
  whatsapp: string
  github: string
  linkedin: string
  stats: Array<{ label: string; value: string }>
}

type TabId = 'profile' | 'contact' | 'highlights' | 'site'

const EMPTY_PROFILE: ProfileSettings = {
  name: '',
  role: '',
  headline: '',
  bio: '',
  location: '',
  timezone: '',
  status: '',
  email: '',
  whatsapp: '',
  github: '',
  linkedin: '',
  stats: [
    { label: 'Projects shipped', value: '10+' },
    { label: 'Years experience', value: '4+' },
    { label: 'ML model accuracy', value: '94%' },
    { label: 'Students mentored', value: '60+' },
  ],
}

const looksLikeUrl = (v: string) => !v || /^https?:\/\/\S+$/i.test(v.trim())

export default function AdminSettingsPage() {
  const supabase = useMemo(() => createClient(), [])
  const [settings, setSettings] = useState<ProfileSettings>(EMPTY_PROFILE)
  const [ops, setOps] = useState<SiteOps>({ ...DEFAULT_SITE_OPS })
  const [snapshot, setSnapshot] = useState('')
  const [tab, setTab] = useState<TabId>('profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [purging, setPurging] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function loadSettings() {
      const [{ data }, { data: opsData }] = await Promise.all([
        supabase.from('site_settings').select('value').eq('key', 'profile').maybeSingle(),
        supabase.from('site_settings').select('value').eq('key', 'site_ops').maybeSingle(),
      ])
      if (cancelled) return
      const profile = data?.value ? { ...EMPTY_PROFILE, ...(data.value as Partial<ProfileSettings>) } : EMPTY_PROFILE
      const siteOps = opsData?.value ? asSiteOps(opsData.value) : { ...DEFAULT_SITE_OPS }
      setSettings(profile)
      setOps(siteOps)
      setSnapshot(JSON.stringify({ profile, siteOps }))
      setLoading(false)
    }
    void loadSettings()
    return () => {
      cancelled = true
    }
  }, [supabase])

  const dirty = !loading && JSON.stringify({ profile: settings, siteOps: ops }) !== snapshot

  const set = <K extends keyof ProfileSettings>(key: K, value: ProfileSettings[K]) => setSettings((s) => ({ ...s, [key]: value }))
  const setOp = <K extends keyof SiteOps>(key: K, value: SiteOps[K]) => setOps((o) => ({ ...o, [key]: value }))

  const handleStatChange = (index: number, field: 'label' | 'value', val: string) => {
    setSettings((s) => {
      const stats = [...(s.stats || [])]
      stats[index] = { ...stats[index], [field]: val }
      return { ...s, stats }
    })
  }

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    const now = new Date().toISOString()
    const [{ error }, { error: opsError }] = await Promise.all([
      supabase.from('site_settings').upsert({ key: 'profile', value: settings, updated_at: now }, { onConflict: 'key' }),
      supabase.from('site_settings').upsert({ key: 'site_ops', value: ops, updated_at: now }, { onConflict: 'key' }),
    ])
    setSaving(false)
    if (error || opsError) {
      adminToast(error?.message || opsError?.message || 'Save failed', 'err')
      return
    }
    setSnapshot(JSON.stringify({ profile: settings, siteOps: ops }))
    adminToast('Settings saved')
    void fetch('/api/admin/revalidate', { method: 'POST' })
  }

  const handleReset = () => {
    if (!snapshot) return
    const { profile, siteOps } = JSON.parse(snapshot) as { profile: ProfileSettings; siteOps: SiteOps }
    setSettings(profile)
    setOps(siteOps)
  }

  const handlePurge = async () => {
    if (!(await adminConfirm(`Delete analytics older than ${ops.analyticsRetentionDays} days? This cannot be undone.`, { danger: true, confirmLabel: 'Purge' }))) return
    setPurging(true)
    try {
      const res = await fetch('/api/admin/retention', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Purge failed')
      adminToast(`Purged analytics older than ${data.cutoff}`)
    } catch (err) {
      adminToast(err instanceof Error ? err.message : 'Purge failed', 'err')
    } finally {
      setPurging(false)
    }
  }

  const urlHint = (v: string) => (looksLikeUrl(v) ? undefined : <span style={{ color: '#ffb86b' }}>Should start with https://</span>)

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <AdminPageHeader title="Settings" description="Your public profile, contact links, homepage highlights and site options." />

      {loading ? (
        <AdminSkeleton variant="form" rows={6} />
      ) : (
        <>
          <AdminTabs<TabId>
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'profile', label: 'Profile', icon: <User size={14} /> },
              { id: 'contact', label: 'Contact & socials', icon: <Mail size={14} /> },
              { id: 'highlights', label: 'Highlights', icon: <BarChart3 size={14} /> },
              { id: 'site', label: 'Site & analytics', icon: <Shield size={14} /> },
            ]}
          />

          <div className="admin-tab-panel admin-stack" key={tab}>
            {tab === 'profile' ? (
              <>
                <AdminSection title="Identity" icon={<User size={15} />} description="Shown in the hero, about section and search results.">
                  <div className="admin-form-grid">
                    <AdminField label="Full name" required>
                      <input className="admin-input" value={settings.name} onChange={(e) => set('name', e.target.value)} />
                    </AdminField>
                    <AdminField label="Title / role">
                      <input className="admin-input" value={settings.role} onChange={(e) => set('role', e.target.value)} />
                    </AdminField>
                    <AdminField label="About headline" className="admin-col-span" aside={<AdminCounter value={settings.headline} max={90} />}>
                      <input className="admin-input" value={settings.headline} onChange={(e) => set('headline', e.target.value)} />
                    </AdminField>
                    <AdminField label="Bio" className="admin-col-span" aside={<AdminCounter value={settings.bio} max={400} />}>
                      <textarea className="admin-textarea" rows={4} value={settings.bio} onChange={(e) => set('bio', e.target.value)} />
                    </AdminField>
                  </div>
                </AdminSection>

                <AdminSection title="Status & location" icon={<Globe size={15} />} description="The availability badge visitors see on the homepage.">
                  <div className="admin-form-grid-3">
                    <AdminField label="Availability status" hint="e.g. Available for freelance">
                      <input className="admin-input" style={{ color: 'var(--admin-accent)', fontWeight: 700 }} value={settings.status} onChange={(e) => set('status', e.target.value)} />
                    </AdminField>
                    <AdminField label="Location">
                      <input className="admin-input" value={settings.location} onChange={(e) => set('location', e.target.value)} />
                    </AdminField>
                    <AdminField label="Timezone">
                      <input className="admin-input" value={settings.timezone} onChange={(e) => set('timezone', e.target.value)} />
                    </AdminField>
                  </div>
                </AdminSection>
              </>
            ) : null}

            {tab === 'contact' ? (
              <AdminSection title="Contact & social links" icon={<Mail size={15} />} description="Used in the footer, contact section and structured data.">
                <div className="admin-form-grid">
                  <AdminField label="Email">
                    <input type="email" className="admin-input" value={settings.email} onChange={(e) => set('email', e.target.value)} />
                  </AdminField>
                  <AdminField label="WhatsApp URL" hint={urlHint(settings.whatsapp)}>
                    <input className="admin-input" placeholder="https://wa.me/…" value={settings.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
                  </AdminField>
                  <AdminField label="GitHub URL" hint={urlHint(settings.github)}>
                    <input className="admin-input" placeholder="https://github.com/…" value={settings.github} onChange={(e) => set('github', e.target.value)} />
                  </AdminField>
                  <AdminField label="LinkedIn URL" hint={urlHint(settings.linkedin)}>
                    <input className="admin-input" placeholder="https://linkedin.com/in/…" value={settings.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
                  </AdminField>
                </div>
              </AdminSection>
            ) : null}

            {tab === 'highlights' ? (
              <AdminSection title="Key metric highlights" icon={<BarChart3 size={15} />} description="The big numbers shown on your homepage.">
                <div className="admin-stat-editor">
                  {(settings.stats || []).map((st, idx) => (
                    <div key={idx}>
                      <input className="admin-input is-big" aria-label={`Stat ${idx + 1} value`} value={st.value} onChange={(e) => handleStatChange(idx, 'value', e.target.value)} />
                      <input className="admin-input" aria-label={`Stat ${idx + 1} label`} value={st.label} onChange={(e) => handleStatChange(idx, 'label', e.target.value)} />
                    </div>
                  ))}
                </div>
              </AdminSection>
            ) : null}

            {tab === 'site' ? (
              <>
                <AdminSection title="Maintenance" icon={<Wrench size={15} />}>
                  <AdminSwitch
                    checked={ops.maintenanceMode}
                    onChange={(v) => setOp('maintenanceMode', v)}
                    label="Maintenance mode"
                    description="The public site shows an offline page. /admin keeps working."
                  />
                </AdminSection>

                <AdminSection title="Analytics & links" icon={<Shield size={15} />} description="GA and Plausible scripts load only after cookie consent. Turnstile, Resend and Sentry use env vars.">
                  <div className="admin-form-grid">
                    <AdminField label="GA4 measurement ID">
                      <input className="admin-input" placeholder="G-XXXXXXXX" value={ops.gaMeasurementId} onChange={(e) => setOp('gaMeasurementId', e.target.value)} />
                    </AdminField>
                    <AdminField label="Plausible domain">
                      <input className="admin-input" placeholder="example.com" value={ops.plausibleDomain} onChange={(e) => setOp('plausibleDomain', e.target.value)} />
                    </AdminField>
                    <AdminField label="Booking URL (Cal.com)" hint={urlHint(ops.bookingUrl)}>
                      <input className="admin-input" placeholder="https://cal.com/…" value={ops.bookingUrl} onChange={(e) => setOp('bookingUrl', e.target.value)} />
                    </AdminField>
                    <AdminField label="CV / resume URL" hint={urlHint(ops.cvUrl)}>
                      <input className="admin-input" placeholder="https://…/cv.pdf" value={ops.cvUrl} onChange={(e) => setOp('cvUrl', e.target.value)} />
                    </AdminField>
                  </div>
                </AdminSection>

                <AdminSection title="Trust signals" icon={<Shield size={15} />} description="Shown on the homepage hero. Leave empty to hide.">
                  <div className="admin-form-grid">
                    <AdminField label="Availability badge" hint="e.g. Available for new projects · booking from February">
                      <input className="admin-input" maxLength={80} placeholder="Available for new projects" value={ops.availability} onChange={(e) => setOp('availability', e.target.value)} />
                    </AdminField>
                    <AdminField label="Clients (“Worked with” row)" hint="One per line: Name, or Name | https://logo-url">
                      <textarea className="admin-input" rows={5} placeholder={'Acme Ltd | https://…/acme.svg\nNorthwind'} value={ops.clients} onChange={(e) => setOp('clients', e.target.value)} />
                    </AdminField>
                  </div>
                </AdminSection>

                <AdminSection
                  title="Data retention"
                  icon={<Trash2 size={15} />}
                  description="Old page-view records are deleted after this many days."
                  actions={
                    <AdminButton variant="danger" onClick={() => void handlePurge()} disabled={purging}>
                      {purging ? <span className="admin-spinner" aria-hidden="true" /> : <Trash2 size={13} />}
                      {purging ? 'Purging…' : 'Purge now'}
                    </AdminButton>
                  }
                >
                  <AdminField label="Analytics retention (days)" hint="Between 7 and 365">
                    <input
                      type="number"
                      className="admin-input"
                      style={{ maxWidth: 160 }}
                      min={7}
                      max={365}
                      value={ops.analyticsRetentionDays}
                      onChange={(e) => setOp('analyticsRetentionDays', Number(e.target.value) || 90)}
                    />
                  </AdminField>
                </AdminSection>
              </>
            ) : null}
          </div>
        </>
      )}

      <AdminSaveBar dirty={dirty} saving={saving} onSave={() => void handleSave()} onReset={handleReset} />
    </div>
  )
}
