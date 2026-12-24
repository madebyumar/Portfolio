'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { Download, Mail, Trash2 } from 'lucide-react'
import { AdminBadge, AdminButton, AdminEmpty, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'

interface Subscriber {
  id: string
  email: string
  source: string | null
  created_at: string
}

const MIGRATION = 'supabase/migrations/20261224_public_site_extras.sql'

export default function AdminSubscribersPage() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [missingTable, setMissingTable] = useState(false)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      if (error.code === '42P01' || error.code === 'PGRST205' || /does not exist|schema cache/i.test(error.message)) {
        setMissingTable(true)
      } else {
        adminToast(error.message, 'err')
      }
    }
    setRows((data as Subscriber[]) || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void load(), 0)
    return () => clearTimeout(t)
  }, [load])

  const shown = rows.filter((r) => !query || r.email.includes(query.trim().toLowerCase()))

  const remove = async (row: Subscriber) => {
    const ok = await adminConfirm(`Remove ${row.email} from the newsletter list?`, { confirmLabel: 'Remove' })
    if (!ok) return
    const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', row.id)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    setRows((list) => list.filter((r) => r.id !== row.id))
    adminToast(`Removed ${row.email}`)
  }

  const exportCsv = () => {
    const lines = ['email,source,subscribed_at', ...rows.map((r) => `${r.email},${(r.source || '').replace(/,/g, ' ')},${r.created_at}`)]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <AdminPageHeader
        title="Subscribers"
        description="People who signed up for new articles from the blog."
        actions={
          rows.length > 0 ? (
            <AdminButton onClick={exportCsv}>
              <Download size={14} /> Export CSV
            </AdminButton>
          ) : null
        }
      />

      {loading ? (
        <AdminSkeleton />
      ) : missingTable ? (
        <AdminEmpty icon={<Mail size={22} />}>
          The subscribers table doesn&apos;t exist yet. Run <code>{MIGRATION}</code> in the Supabase SQL editor. Until then,
          signups arrive in Inquiries as “Newsletter subscription”.
        </AdminEmpty>
      ) : rows.length === 0 ? (
        <AdminEmpty icon={<Mail size={22} />}>No subscribers yet. The signup form is on /blog and at the end of every article.</AdminEmpty>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14 }}>
            <input
              className="admin-input"
              style={{ maxWidth: 320 }}
              placeholder="Search emails…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <AdminBadge tone="ok">{rows.length} total</AdminBadge>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table is-responsive">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Signed up from</th>
                  <th>Date</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Email">
                      <a href={`mailto:${row.email}`}>{row.email}</a>
                    </td>
                    <td data-label="Source">{row.source || '—'}</td>
                    <td data-label="Date">{new Date(row.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <AdminButton variant="danger" className="admin-btn-sm" onClick={() => void remove(row)} aria-label={`Remove ${row.email}`}>
                        <Trash2 size={13} />
                      </AdminButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
