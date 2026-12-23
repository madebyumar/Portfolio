'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AdminButton, AdminEmpty, AdminField, AdminPageHeader, AdminSection, AdminSkeleton, RelativeTime } from '@/components/admin/ui'
import { AdminCounter, AdminSaveBar, AdminSwitch, AdminTabs } from '@/components/admin/kit'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { asChatbotSettings, DEFAULT_CHATBOT_SETTINGS, type ChatProvider, type ChatbotSettings } from '@/lib/chatbot/types'
import { Bot, KeyRound, MessageSquareText, MessagesSquare, Plus, Power, RefreshCw, Route, Save, Trash2, X } from 'lucide-react'

interface ConversationRow {
  id: string
  session_id: string
  visitor_ip: string | null
  message_count: number
  last_provider: string | null
  created_at: string
  updated_at: string
}

interface MessageRow {
  id: string
  role: 'user' | 'assistant'
  content: string
  provider: string | null
  created_at: string
}

type Tab = 'settings' | 'conversations'

interface EditableApiKey {
  id: string
  label: string
  keyInput: string
  keyMasked: string
  hasKey: boolean
  enabled: boolean
  isNew?: boolean
}

interface KeyStatus {
  geminiConfigured: boolean
  groqConfigured: boolean
  geminiCount: number
  groqCount: number
  geminiAdminCount: number
  groqAdminCount: number
  geminiEnvCount: number
  groqEnvCount: number
}

function newEditableKey(labelPrefix: string): EditableApiKey {
  return {
    id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: labelPrefix,
    keyInput: '',
    keyMasked: '',
    hasKey: false,
    enabled: true,
    isNew: true,
  }
}

function mapMaskedKeys(
  list: Array<{ id: string; label: string; keyMasked: string; enabled: boolean; hasKey: boolean }> | undefined,
  fallbackLabel: string
): EditableApiKey[] {
  if (!list || list.length === 0) return []
  return list.map((item, index) => ({
    id: item.id,
    label: item.label || `${fallbackLabel} ${index + 1}`,
    keyInput: '',
    keyMasked: item.keyMasked,
    hasKey: item.hasKey,
    enabled: item.enabled,
  }))
}

const keysSignature = (rows: EditableApiKey[]) => JSON.stringify(rows.map((r) => [r.id, r.label, r.enabled, r.keyInput]))

export default function AdminChatbotPage() {
  const supabase = useMemo(() => createClient(), [])
  const [tab, setTab] = useState<Tab>('settings')
  const [settings, setSettings] = useState<ChatbotSettings>({ ...DEFAULT_CHATBOT_SETTINGS })
  const [snapshot, setSnapshot] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingKeys, setSavingKeys] = useState(false)
  const [keyStatus, setKeyStatus] = useState<KeyStatus | null>(null)
  const [geminiKeys, setGeminiKeys] = useState<EditableApiKey[]>([])
  const [groqKeys, setGroqKeys] = useState<EditableApiKey[]>([])
  const [keysSnapshot, setKeysSnapshot] = useState('')

  const [conversations, setConversations] = useState<ConversationRow[] | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [loadingThread, setLoadingThread] = useState(false)
  const threadRef = useRef<HTMLDivElement>(null)

  const loadSettings = useCallback(async () => {
    const [{ data }, statusRes, keysRes] = await Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'chatbot').single(),
      fetch('/api/admin/chatbot/status').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/admin/chatbot/keys').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
    const next = data?.value ? asChatbotSettings(data.value) : { ...DEFAULT_CHATBOT_SETTINGS }
    setSettings(next)
    setSnapshot(JSON.stringify(next))
    if (statusRes) setKeyStatus(statusRes as KeyStatus)
    if (keysRes?.keys) {
      const g = mapMaskedKeys(keysRes.keys.gemini, 'Gemini')
      const q = mapMaskedKeys(keysRes.keys.groq, 'Groq')
      setGeminiKeys(g)
      setGroqKeys(q)
      setKeysSnapshot(keysSignature([...g, ...q]))
    }
    setLoading(false)
  }, [supabase])

  const loadConversations = useCallback(async () => {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select('id, session_id, visitor_ip, message_count, last_provider, created_at, updated_at')
      .order('updated_at', { ascending: false })
      .limit(100)
    if (error) adminToast(error.message, 'err')
    setConversations((data as ConversationRow[]) || [])
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void loadSettings(), 0)
    return () => clearTimeout(t)
  }, [loadSettings])

  useEffect(() => {
    if (tab !== 'conversations') return
    const t = setTimeout(() => void loadConversations(), 0)
    return () => clearTimeout(t)
  }, [tab, loadConversations])

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight })
  }, [messages])

  const openConversation = async (id: string) => {
    setSelectedId(id)
    setLoadingThread(true)
    const { data } = await supabase
      .from('chat_messages')
      .select('id, role, content, provider, created_at')
      .eq('conversation_id', id)
      .order('created_at', { ascending: true })
    setMessages((data as MessageRow[]) || [])
    setLoadingThread(false)
  }

  const dirty = !loading && JSON.stringify(settings) !== snapshot
  const keysDirty = !loading && keysSignature([...geminiKeys, ...groqKeys]) !== keysSnapshot

  const patch = (p: Partial<ChatbotSettings>) => setSettings((s) => ({ ...s, ...p }))

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    const cleaned: ChatbotSettings = {
      ...settings,
      suggestedQuestions: settings.suggestedQuestions.map((q) => q.trim()).filter(Boolean).slice(0, 6),
    }
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'chatbot', value: cleaned, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    setSettings(cleaned)
    setSnapshot(JSON.stringify(cleaned))
    adminToast('Chatbot settings saved')
  }

  const handleDeleteConversation = async (id: string) => {
    if (!(await adminConfirm('Delete this conversation and all its messages?', { danger: true, confirmLabel: 'Delete' }))) return
    const { error } = await supabase.from('chat_conversations').delete().eq('id', id)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    setConversations((prev) => (prev || []).filter((c) => c.id !== id))
    adminToast('Conversation deleted')
    if (selectedId === id) {
      setSelectedId(null)
      setMessages([])
    }
  }

  const updateSuggested = (index: number, value: string) =>
    setSettings((s) => {
      const next = [...s.suggestedQuestions]
      next[index] = value
      return { ...s, suggestedQuestions: next }
    })

  const keySetter = (provider: 'gemini' | 'groq') => (provider === 'gemini' ? setGeminiKeys : setGroqKeys)
  const updateKeyRow = (provider: 'gemini' | 'groq', id: string, p: Partial<EditableApiKey>) =>
    keySetter(provider)((prev) => prev.map((row) => (row.id === id ? { ...row, ...p } : row)))
  const removeKeyRow = (provider: 'gemini' | 'groq', id: string) => keySetter(provider)((prev) => prev.filter((row) => row.id !== id))
  const addKeyRow = (provider: 'gemini' | 'groq') => {
    const label = provider === 'gemini' ? 'Gemini' : 'Groq'
    keySetter(provider)((prev) => (prev.length >= 20 ? prev : [...prev, newEditableKey(`${label} ${prev.length + 1}`)]))
  }

  const handleSaveKeys = async () => {
    setSavingKeys(true)
    const serialize = (rows: EditableApiKey[]) =>
      rows.map((row) => ({
        id: row.isNew ? undefined : row.id,
        label: row.label,
        enabled: row.enabled,
        key: row.keyInput.trim() || undefined,
        clear: row.isNew ? true : undefined,
      }))
    try {
      const res = await fetch('/api/admin/chatbot/keys', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gemini: serialize(geminiKeys), groq: serialize(groqKeys) }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        adminToast(data.error || 'Unable to save API keys', 'err')
      } else {
        const g = mapMaskedKeys(data.keys?.gemini, 'Gemini')
        const q = mapMaskedKeys(data.keys?.groq, 'Groq')
        setGeminiKeys(g)
        setGroqKeys(q)
        setKeysSnapshot(keysSignature([...g, ...q]))
        const statusRes = await fetch('/api/admin/chatbot/status').then((r) => (r.ok ? r.json() : null))
        if (statusRes) setKeyStatus(statusRes as KeyStatus)
        adminToast('API keys saved. The chatbot rotates through them on failures.')
      }
    } catch {
      adminToast('Unable to save API keys', 'err')
    }
    setSavingKeys(false)
  }

  const selected = conversations?.find((c) => c.id === selectedId) || null

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto' }}>
      <AdminPageHeader
        title="Chatbot"
        description="Control the public assistant, its providers and prompt, and review conversations."
        actions={
          !loading ? (
            <span className={['admin-badge', settings.enabled ? 'admin-badge-ok' : 'admin-badge-danger'].join(' ')}>
              {settings.enabled ? <span className="admin-live-dot" /> : null}
              {settings.enabled ? 'Live on site' : 'Hidden'}
            </span>
          ) : null
        }
      />

      <AdminTabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'settings', label: 'Settings', icon: <Bot size={14} /> },
          {
            id: 'conversations',
            label: 'Conversations',
            icon: <MessagesSquare size={14} />,
            badge: conversations ? <span className="admin-chip-count">{conversations.length}</span> : undefined,
          },
        ]}
      />

      <div className="admin-tab-panel" key={tab}>
        {tab === 'settings' ? (
          loading ? (
            <AdminSkeleton variant="form" rows={5} />
          ) : (
            <div className="admin-stack">
              <AdminSection title="Availability" icon={<Power size={15} />}>
                <AdminSwitch
                  checked={settings.enabled}
                  onChange={(v) => patch({ enabled: v })}
                  label="Show the chatbot widget on the public site"
                  description="Turn this off to hide the chat bubble for all visitors."
                />
              </AdminSection>

              <AdminSection
                title="API keys"
                icon={<KeyRound size={15} />}
                description="Up to 20 keys per provider. Keys are encrypted at rest; leave a key field blank to keep the saved secret."
                actions={
                  <AdminButton variant={keysDirty ? 'primary' : undefined} onClick={() => void handleSaveKeys()} disabled={savingKeys}>
                    {savingKeys ? <span className="admin-spinner" aria-hidden="true" /> : <Save size={13} />}
                    {savingKeys ? 'Saving keys…' : 'Save API keys'}
                  </AdminButton>
                }
              >
                <div className="admin-form-grid" style={{ marginBottom: 16 }}>
                  <StatusPill
                    label="Gemini"
                    ok={Boolean(keyStatus?.geminiConfigured)}
                    hint={`${keyStatus?.geminiCount ?? 0} active · admin ${keyStatus?.geminiAdminCount ?? 0} · env ${keyStatus?.geminiEnvCount ?? 0}`}
                  />
                  <StatusPill
                    label="Groq"
                    ok={Boolean(keyStatus?.groqConfigured)}
                    hint={`${keyStatus?.groqCount ?? 0} active · admin ${keyStatus?.groqAdminCount ?? 0} · env ${keyStatus?.groqEnvCount ?? 0}`}
                  />
                </div>
                <p className="admin-field-hint" style={{ margin: '0 0 16px', lineHeight: 1.6 }}>
                  The primary provider is tried first: each key in order, and on Groq each live model in turn if one is rate-limited or retired. Then
                  the other provider is tried. Every attempt is time-boxed. Google AI Studio keys work in both the legacy AIza… and the new AQ.… format.
                </p>
                <div className="admin-form-grid">
                  <KeyListEditor
                    title="Gemini keys"
                    rows={geminiKeys}
                    onChange={(id, p) => updateKeyRow('gemini', id, p)}
                    onRemove={(id) => removeKeyRow('gemini', id)}
                    onAdd={() => addKeyRow('gemini')}
                    placeholder="AIza… or AQ.…"
                  />
                  <KeyListEditor
                    title="Groq keys"
                    rows={groqKeys}
                    onChange={(id, p) => updateKeyRow('groq', id, p)}
                    onRemove={(id) => removeKeyRow('groq', id)}
                    onAdd={() => addKeyRow('groq')}
                    placeholder="gsk_…"
                  />
                </div>
              </AdminSection>

              <AdminSection title="Provider routing" icon={<Route size={15} />}>
                <div className="admin-form-grid">
                  <AdminField label="Primary provider">
                    <select className="admin-select" value={settings.primaryProvider} onChange={(e) => patch({ primaryProvider: e.target.value as ChatProvider })}>
                      <option value="groq">Groq (recommended, fastest)</option>
                      <option value="gemini">Gemini</option>
                    </select>
                  </AdminField>
                  <AdminField label="Provider fallback">
                    <AdminSwitch
                      size="sm"
                      checked={settings.fallbackEnabled}
                      onChange={(v) => patch({ fallbackEnabled: v })}
                      label="Switch provider after all its keys fail"
                    />
                  </AdminField>
                  <AdminField label="Gemini model">
                    <input
                      className="admin-input"
                      value={settings.geminiModel}
                      onChange={(e) => patch({ geminiModel: e.target.value })}
                      placeholder="gemini-3.6-flash"
                      list="gemini-model-options"
                    />
                    <datalist id="gemini-model-options">
                      <option value="gemini-3.6-flash" />
                      <option value="gemini-2.5-flash" />
                    </datalist>
                  </AdminField>
                  <AdminField label="Groq model" hint="Any id from console.groq.com/docs/models. Other live models are tried if it fails.">
                    <input
                      className="admin-input"
                      value={settings.groqModel}
                      onChange={(e) => patch({ groqModel: e.target.value })}
                      placeholder="openai/gpt-oss-120b"
                      list="groq-model-options"
                    />
                    <datalist id="groq-model-options">
                      <option value="openai/gpt-oss-120b">Smartest (default)</option>
                      <option value="qwen/qwen3.8-27b">Fastest</option>
                      <option value="openai/gpt-oss-20b">Light</option>
                    </datalist>
                  </AdminField>
                  <AdminField label="Max history messages" hint="4 to 24">
                    <input
                      type="number"
                      className="admin-input"
                      min={4}
                      max={24}
                      value={settings.maxHistoryMessages}
                      onChange={(e) => patch({ maxHistoryMessages: Number(e.target.value) || 12 })}
                    />
                  </AdminField>
                  <AdminField label="Rate limit per minute per IP" hint="3 to 60">
                    <input
                      type="number"
                      className="admin-input"
                      min={3}
                      max={60}
                      value={settings.rateLimitPerMinute}
                      onChange={(e) => patch({ rateLimitPerMinute: Number(e.target.value) || 10 })}
                    />
                  </AdminField>
                </div>
              </AdminSection>

              <AdminSection title="Widget copy" icon={<MessageSquareText size={15} />} description="What visitors see when they open the chat.">
                <div className="admin-form-grid">
                  <AdminField label="Widget title">
                    <input className="admin-input" value={settings.widgetTitle} onChange={(e) => patch({ widgetTitle: e.target.value })} />
                  </AdminField>
                  <AdminField label="Input placeholder">
                    <input className="admin-input" value={settings.placeholder} onChange={(e) => patch({ placeholder: e.target.value })} />
                  </AdminField>
                  <AdminField label="Welcome message" className="admin-col-span">
                    <textarea className="admin-textarea" rows={3} value={settings.welcomeMessage} onChange={(e) => patch({ welcomeMessage: e.target.value })} />
                  </AdminField>
                  <AdminField label="Suggested questions" className="admin-col-span" aside={<span className="admin-counter">{settings.suggestedQuestions.length} / 6</span>}>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {settings.suggestedQuestions.map((q, idx) => (
                        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                          <input className="admin-input" value={q} onChange={(e) => updateSuggested(idx, e.target.value)} placeholder="e.g. What services do you offer?" />
                          <AdminButton
                            className="admin-btn-icon"
                            aria-label="Remove suggestion"
                            onClick={() => patch({ suggestedQuestions: settings.suggestedQuestions.filter((_, i) => i !== idx) })}
                          >
                            <X size={14} />
                          </AdminButton>
                        </div>
                      ))}
                      {settings.suggestedQuestions.length < 6 ? (
                        <AdminButton variant="ghost" onClick={() => patch({ suggestedQuestions: [...settings.suggestedQuestions, ''] })} style={{ justifySelf: 'start' }}>
                          <Plus size={13} /> Add suggestion
                        </AdminButton>
                      ) : null}
                    </div>
                  </AdminField>
                </div>
              </AdminSection>

              <AdminSection
                title="System prompt"
                icon={<Bot size={15} />}
                description="Live portfolio data (profile, projects, skills, services, experience) is appended automatically to every reply."
              >
                <AdminField label="Instructions" aside={<AdminCounter value={settings.systemPrompt} max={6000} />}>
                  <textarea
                    className="admin-textarea admin-textarea-code"
                    rows={10}
                    value={settings.systemPrompt}
                    onChange={(e) => patch({ systemPrompt: e.target.value })}
                  />
                </AdminField>
              </AdminSection>
            </div>
          )
        ) : (
          <div className="admin-chat-layout">
            <div className="admin-card" style={{ padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="admin-label">Recent chats</span>
                <button type="button" className="admin-icon-btn" aria-label="Refresh" onClick={() => void loadConversations()}>
                  <RefreshCw size={13} />
                </button>
              </div>
              {conversations === null ? (
                <div style={{ display: 'grid', gap: 8 }}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="admin-shimmer" style={{ height: 52, borderRadius: 8 }} />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <AdminEmpty icon={<MessagesSquare size={20} />}>No conversations yet.</AdminEmpty>
              ) : (
                <div className="admin-chat-list">
                  {conversations.map((c, i) => (
                    <button
                      key={c.id}
                      type="button"
                      className={['admin-chat-item', selectedId === c.id ? 'is-active' : ''].join(' ')}
                      style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
                      onClick={() => void openConversation(c.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12.5 }}>
                        <strong>{c.message_count} messages</strong>
                        <span className="admin-row-sub">
                          <RelativeTime iso={c.updated_at} />
                        </span>
                      </div>
                      <div className="admin-row-sub" style={{ marginTop: 4 }}>
                        {c.last_provider || 'unknown'} · {c.visitor_ip || 'ip hidden'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-card" style={{ minHeight: 420, display: 'flex', flexDirection: 'column' }}>
              {!selected ? (
                <AdminEmpty icon={<MessagesSquare size={20} />}>Select a conversation to read it.</AdminEmpty>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div>
                      <div className="admin-row-title">Conversation {selected.id.slice(0, 8)}</div>
                      <div className="admin-row-sub">
                        Started {new Date(selected.created_at).toLocaleString()} · {selected.last_provider || 'unknown'}
                      </div>
                    </div>
                    <AdminButton variant="danger" className="admin-btn-sm" onClick={() => void handleDeleteConversation(selected.id)}>
                      <Trash2 size={12} /> Delete
                    </AdminButton>
                  </div>
                  {loadingThread ? (
                    <div style={{ display: 'grid', gap: 10 }}>
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="admin-shimmer" style={{ height: 44, width: i % 2 ? '60%' : '75%', justifySelf: i % 2 ? 'end' : 'start', borderRadius: 14 }} />
                      ))}
                    </div>
                  ) : (
                    <div className="admin-chat-thread" ref={threadRef}>
                      {messages.map((m, i) => (
                        <div key={m.id} className={['admin-bubble', m.role === 'user' ? 'is-user' : 'is-assistant'].join(' ')} style={{ animationDelay: `${Math.min(i, 10) * 30}ms` }}>
                          <div className="admin-bubble-meta">
                            {m.role === 'user' ? 'Visitor' : 'Assistant'}
                            {m.provider ? ` · ${m.provider}` : ''} · {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {m.content}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <AdminSaveBar dirty={dirty} saving={saving} onSave={() => void handleSave()} onReset={() => setSettings(JSON.parse(snapshot) as ChatbotSettings)} />
    </div>
  )
}

function StatusPill({ label, ok, hint }: { label: string; ok: boolean; hint: string }) {
  return (
    <div className={['admin-status-pill', ok ? '' : 'is-off'].join(' ')}>
      <strong>
        {ok ? <span className="admin-live-dot" /> : null}
        {label}: {ok ? 'Configured' : 'Missing'}
      </strong>
      <span>{hint}</span>
    </div>
  )
}

function KeyListEditor({
  title,
  rows,
  onChange,
  onRemove,
  onAdd,
  placeholder,
}: {
  title: string
  rows: EditableApiKey[]
  onChange: (id: string, patch: Partial<EditableApiKey>) => void
  onRemove: (id: string) => void
  onAdd: () => void
  placeholder: string
}) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span className="admin-label">
          {title} · {rows.length}
        </span>
        <AdminButton variant="ghost" className="admin-btn-sm" onClick={onAdd} disabled={rows.length >= 20}>
          <Plus size={12} /> Add key
        </AdminButton>
      </div>
      {rows.length === 0 ? (
        <div className="admin-field-hint" style={{ padding: 14, border: '1px dashed var(--admin-border-strong)', borderRadius: 10 }}>
          No keys yet. Click “Add key” to paste one.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {rows.map((row, index) => (
            <div key={row.id} className="admin-key-row" style={{ opacity: row.enabled ? 1 : 0.6 }}>
              <div className="admin-key-row-top">
                <input className="admin-input" value={row.label} onChange={(e) => onChange(row.id, { label: e.target.value })} placeholder={`Key ${index + 1}`} />
                <AdminSwitch size="sm" checked={row.enabled} onChange={(v) => onChange(row.id, { enabled: v })} />
                <button type="button" className="admin-icon-btn" aria-label="Remove key" onClick={() => onRemove(row.id)} style={{ color: '#ff8f8f' }}>
                  <Trash2 size={14} />
                </button>
              </div>
              <input
                type="password"
                className="admin-input"
                value={row.keyInput}
                onChange={(e) => onChange(row.id, { keyInput: e.target.value })}
                placeholder={row.hasKey ? `Saved: ${row.keyMasked} (leave blank to keep)` : placeholder}
                autoComplete="off"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
