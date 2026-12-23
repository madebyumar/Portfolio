'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { Eye, PenLine, Crown, UserPlus, Users } from 'lucide-react'
import { AdminBadge, AdminButton, AdminCard, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import { AdminAvatar } from '@/components/admin/kit'

interface AdminUser {
  id: string
  email: string
  role: 'owner' | 'editor' | 'viewer'
  created_at: string
}

const ROLES: Array<{ id: AdminUser['role']; icon: React.ReactNode; text: string }> = [
  { id: 'owner', icon: <Crown size={14} />, text: 'Everything, including users and settings' },
  { id: 'editor', icon: <PenLine size={14} />, text: 'Projects, blogs and other content' },
  { id: 'viewer', icon: <Eye size={14} />, text: 'Read-only access to the panel' },
]

export default function AdminUsersPage() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<AdminUser[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AdminUser['role']>('editor')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('admin_users').select('*').order('created_at', { ascending: true })
    if (error) adminToast(error.message, 'err')
    setRows((data as AdminUser[]) || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void load(), 0)
    return () => clearTimeout(t)
  }, [load])

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  const addUser = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const trimmed = email.trim().toLowerCase()
    if (!validEmail || saving) return
    setSaving(true)
    const exists = rows.some((r) => r.email === trimmed)
    const { error } = await supabase.from('admin_users').upsert({ email: trimmed, role, updated_at: new Date().toISOString() }, { onConflict: 'email' })
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    setEmail('')
    adminToast(exists ? `Updated ${trimmed} to ${role}` : `Added ${trimmed} as ${role}`)
    await load()
  }

  const removeUser = async (row: AdminUser) => {
    if (!(await adminConfirm(`Remove ${row.email}? They will lose access to the admin panel.`, { danger: true, confirmLabel: 'Remove' }))) return
    const { error } = await supabase.from('admin_users').delete().eq('id', row.id)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    setRows((list) => list.filter((r) => r.id !== row.id))
    adminToast('Access removed')
  }

  return (
    <div>
      <AdminPageHeader title="Users & roles" description="Invite people to help manage the site and choose what they can do." />

      <AdminCard title="Add or update an admin" icon={<UserPlus size={15} />}>
        <div className="admin-role-grid" role="radiogroup" aria-label="Role">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={role === r.id}
              className={['admin-role-card', role === r.id ? 'is-active' : ''].join(' ')}
              onClick={() => setRole(r.id)}
            >
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {r.icon} {r.id}
              </strong>
              <span>{r.text}</span>
            </button>
          ))}
        </div>
        <form onSubmit={(e) => void addUser(e)} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10, alignItems: 'end' }}>
          <AdminField label="Email" hint="If the email already exists, its role is updated.">
            <input className="admin-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@domain.com" />
          </AdminField>
          <AdminButton type="submit" variant="primary" disabled={!validEmail || saving} style={{ marginBottom: 22 }}>
            {saving ? <span className="admin-spinner" aria-hidden="true" /> : <UserPlus size={14} />}
            Add as {role}
          </AdminButton>
        </form>
      </AdminCard>

      <div style={{ height: 16 }} />

      {loading ? (
        <AdminSkeleton />
      ) : rows.length === 0 ? (
        <AdminEmpty icon={<Users size={22} />}>No admin users yet.</AdminEmpty>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table is-responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Added</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td data-label="User">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <AdminAvatar name={row.email} initials={row.email.slice(0, 2).toUpperCase()} />
                      {row.email}
                    </span>
                  </td>
                  <td data-label="Role">
                    <AdminBadge tone={row.role === 'owner' ? 'ok' : row.role === 'editor' ? 'warn' : 'default'}>{row.role}</AdminBadge>
                  </td>
                  <td data-label="Added">{new Date(row.created_at).toLocaleDateString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    <AdminButton variant="danger" className="admin-btn-sm" onClick={() => void removeUser(row)}>
                      Remove
                    </AdminButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
