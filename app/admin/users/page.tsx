'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { Users } from 'lucide-react'
import { AdminButton, AdminCard, AdminField, AdminPageHeader, AdminBadge, AdminSkeleton } from '@/components/admin/ui'

interface AdminUser {
  id: string
  email: string
  role: 'owner' | 'editor' | 'viewer'
  created_at: string
}

export default function AdminUsersPage() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<AdminUser[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<AdminUser['role']>('editor')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from('admin_users').select('*').order('created_at', { ascending: true })
    if (error) setMessage(error.message)
    setRows((data as AdminUser[]) || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void load(), 0)
    return () => clearTimeout(t)
  }, [load])

  const addUser = async () => {
    const trimmed = email.trim().toLowerCase()
    if (!trimmed) return
    const { error } = await supabase.from('admin_users').upsert({ email: trimmed, role, updated_at: new Date().toISOString() }, { onConflict: 'email' })
    if (error) setMessage(error.message)
    else {
      setEmail('')
      setMessage('Saved')
      await load()
    }
  }

  const removeUser = async (id: string) => {
    if (!(await adminConfirm('Remove this admin user?'))) return
    await supabase.from('admin_users').delete().eq('id', id)
    await load()
    adminToast('Deleted')
  }

  return (
    <div>
      <AdminPageHeader
        title="Users & roles"
        description="Owner can manage everything. Editor manages content. Viewer is read-only."
      />

      <AdminCard title="Add admin" icon={<Users size={15} />}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: 10 }}>
          <AdminField label="Email">
            <input className="admin-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@domain.com" />
          </AdminField>
          <AdminField label="Role">
            <select className="admin-select" value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'])}>
              <option value="owner">Owner</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </AdminField>
          <div style={{ alignSelf: 'end' }}>
            <AdminButton variant="primary" onClick={() => void addUser()}>
              Save
            </AdminButton>
          </div>
        </div>
        {message ? <p style={{ margin: '10px 0 0', fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>{message}</p> : null}
      </AdminCard>

      <div style={{ height: 16 }} />

      {loading ? (
        <AdminSkeleton />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Added</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.email}</td>
                  <td>
                    <AdminBadge tone={row.role === 'owner' ? 'ok' : 'default'}>{row.role}</AdminBadge>
                  </td>
                  <td>{new Date(row.created_at).toLocaleDateString()}</td>
                  <td>
                    <AdminButton variant="danger" onClick={() => void removeUser(row.id)}>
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
