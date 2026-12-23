'use client'

import React, { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [shakeKey, setShakeKey] = useState(0)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const fail = (message: string) => {
    setErrorMsg(message)
    setShakeKey((k) => k + 1)
    setLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return fail(error.message)
      if (data.session) {
        const check = await fetch('/api/admin/check')
        if (!check.ok) {
          await supabase.auth.signOut()
          return fail('This account is not authorized for admin access.')
        }
        router.push('/admin')
        router.refresh()
      }
    } catch (err: unknown) {
      fail(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  return (
    <div className="admin-root admin-login">
      <span className="admin-login-orb is-a" aria-hidden="true" />
      <span className="admin-login-orb is-b" aria-hidden="true" />

      <div key={shakeKey} className={['admin-login-card', shakeKey ? 'is-shake' : ''].join(' ')}>
        <div className="admin-login-brand">
          <div className="admin-login-logo">
            <span className="admin-live-dot" />
            UMAR<span>.</span>
          </div>
          <div className="admin-login-sub">
            <ShieldCheck size={14} color="var(--admin-accent)" />
            ADMIN SIGN IN
          </div>
        </div>

        {errorMsg ? (
          <div className="admin-alert admin-alert-err" role="alert" style={{ marginBottom: 18 }}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <form onSubmit={handleLogin} style={{ display: 'grid', gap: 16 }}>
          <div className="admin-field">
            <div className="admin-field-head">
              <label htmlFor="admin-email">Email</label>
            </div>
            <div className="admin-login-input">
              <Mail size={15} />
              <input
                id="admin-email"
                name="email"
                className="admin-input"
                autoComplete="username"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="admin-field">
            <div className="admin-field-head">
              <label htmlFor="admin-password">Password</label>
            </div>
            <div className="admin-login-input">
              <Lock size={15} />
              <input
                id="admin-password"
                name="password"
                className="admin-input"
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" className="admin-btn admin-btn-primary admin-login-submit" disabled={loading}>
            {loading ? <span className="admin-spinner" aria-hidden="true" /> : null}
            {loading ? 'Signing in…' : 'Sign in to dashboard'}
            {loading ? null : <ArrowRight size={15} />}
          </button>
        </form>

        <div style={{ textAlign: 'center' }}>
          <Link href="/" className="admin-login-back">
            <ArrowLeft size={13} />
            Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  )
}
