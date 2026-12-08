import { generateText } from 'ai'
import { createGroq } from '@ai-sdk/groq'
import { GoogleGenAI } from '@google/genai'
import { getProviderApiKeys, getProviderKeyCounts } from '@/lib/chatbot/keys'
import type { ChatMessage, ChatProvider, ChatbotSettings } from '@/lib/chatbot/types'

export async function getProviderKeyStatus() {
  return getProviderKeyCounts()
}

/**
 * Groq chat models that are live (checked Dec 2026). The admin-selected model is tried first;
 * if Groq retires it, these keep the bot answering instead of failing.
 */
export const GROQ_FALLBACK_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']
const GEMINI_FALLBACK_MODELS = ['gemini-3.6-flash', 'gemini-2.5-flash']

/** Whole-request budget. The route's maxDuration is 30s; leave room for context + logging. */
const TOTAL_BUDGET_MS = 22_000
const ATTEMPT_TIMEOUT_MS = 9_000
const MAX_OUTPUT_TOKENS = 900

function providerOrder(settings: ChatbotSettings): ChatProvider[] {
  const primary = settings.primaryProvider
  const secondary: ChatProvider = primary === 'gemini' ? 'groq' : 'gemini'
  return settings.fallbackEnabled ? [primary, secondary] : [primary]
}

function unique(list: string[]): string[] {
  const out: string[] = []
  for (const item of list) {
    const trimmed = item.trim()
    if (trimmed && !out.includes(trimmed)) out.push(trimmed)
  }
  return out
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message
  return typeof error === 'string' ? error : 'Unknown provider error'
}

function statusOf(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const err = error as { statusCode?: number; status?: number }
  return err.statusCode ?? err.status
}

/** The model id is gone or wrong: try the next model with the same key. */
function isModelUnavailable(error: unknown): boolean {
  const code = statusOf(error)
  const message = errorText(error)
  return (
    code === 404 ||
    /model_not_found|decommissioned|does not exist|no longer available|not found for API version|is not found|not supported/i.test(
      message
    )
  )
}

function isRateLimited(error: unknown): boolean {
  return statusOf(error) === 429 || /rate limit|rate_limit|quota|resource_exhausted|429/i.test(errorText(error))
}

/** The visitor's message was refused for content reasons: other keys won't change that. */
function isContentRefusal(error: unknown): boolean {
  return /safety|blocked|content policy/i.test(errorText(error))
}

class Deadline {
  private readonly end: number
  constructor(ms: number) {
    this.end = Date.now() + ms
  }
  remaining(): number {
    return this.end - Date.now()
  }
  /** Signal for one attempt: whichever is sooner, the per-attempt cap or the overall budget. */
  signal(): AbortSignal {
    return AbortSignal.timeout(Math.max(1_000, Math.min(ATTEMPT_TIMEOUT_MS, this.remaining())))
  }
  expired(): boolean {
    return this.remaining() < 1_500
  }
}

/** Resolve or reject when the signal fires, even if an SDK ignores abort. */
function withSignal<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new Error('Timed out waiting for the AI provider'))
    if (signal.aborted) return onAbort()
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      }
    )
  })
}

/* ----------------------------------------------------------------------------- Groq */

function groqProviderOptions(model: string) {
  // Reasoning models think before answering; keep that short so replies stay fast,
  // and never send the reasoning text to the visitor.
  if (model.startsWith('openai/gpt-oss')) {
    return { groq: { reasoningEffort: 'low' as const } }
  }
  if (/qwen3|qwq|deepseek-r1/i.test(model)) {
    return { groq: { reasoningFormat: 'hidden' as const } }
  }
  return undefined
}

async function generateWithGroq(
  apiKey: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  signal: AbortSignal
): Promise<string> {
  const groq = createGroq({ apiKey })
  const result = await withSignal(
    generateText({
      model: groq(model),
      system,
      messages,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      temperature: 0.5,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions: groqProviderOptions(model),
    }),
    signal
  )
  return stripThinking(result.text)
}

/* --------------------------------------------------------------------------- Gemini */

function buildGeminiContents(messages: ChatMessage[]) {
  return messages.map((msg) => ({
    role: msg.role === 'assistant' ? ('model' as const) : ('user' as const),
    parts: [{ text: msg.content }],
  }))
}

async function generateWithGemini(
  apiKey: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  signal: AbortSignal
): Promise<string> {
  try {
    return await callGemini(apiKey, model, system, messages, signal, false)
  } catch (error) {
    // AQ. keys from Google AI Studio can be bound to Vertex Express instead of the Developer API.
    const isAuthKey = apiKey.trim().startsWith('AQ.')
    if (!isAuthKey || signal.aborted || isModelUnavailable(error)) throw error
    return callGemini(apiKey, model, system, messages, signal, true)
  }
}

async function callGemini(
  apiKey: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  signal: AbortSignal,
  vertexai: boolean
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey, vertexai })
  const response = await withSignal(
    ai.models.generateContent({
      model,
      contents: buildGeminiContents(messages),
      config: {
        systemInstruction: system,
        temperature: 0.5,
        // Gemini 3.x spends output tokens on hidden thinking; leave room for the answer.
        maxOutputTokens: MAX_OUTPUT_TOKENS * 3,
        abortSignal: signal,
      },
    }),
    signal
  )
  const text =
    (typeof response.text === 'string' && response.text) ||
    (response.candidates?.[0]?.content?.parts || [])
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
  return stripThinking(text)
}

/* ---------------------------------------------------------------------------- Shared */

/** Some models leak <think>…</think> blocks into the answer. */
function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
}

function modelsFor(provider: ChatProvider, settings: ChatbotSettings): string[] {
  return provider === 'groq'
    ? unique([settings.groqModel, ...GROQ_FALLBACK_MODELS])
    : unique([settings.geminiModel, ...GEMINI_FALLBACK_MODELS])
}

/**
 * Try providers in admin order (primary, then the other if fallback is on). For each
 * provider: every enabled key, and for each key the configured model then live fallbacks
 * (only when the model itself is unavailable). Every attempt is time-boxed so a slow or
 * hanging provider can never push the request past the serverless time limit.
 */
export async function generateChatReply(params: {
  settings: ChatbotSettings
  system: string
  messages: ChatMessage[]
}): Promise<{ text: string; provider: ChatProvider; model: string }> {
  const deadline = new Deadline(TOTAL_BUDGET_MS)
  const errors: string[] = []

  for (const provider of providerOrder(params.settings)) {
    const keys = await getProviderApiKeys(provider)
    if (keys.length === 0) {
      errors.push(`${provider}: no API keys configured`)
      continue
    }

    const models = modelsFor(provider, params.settings)

    keyLoop: for (let k = 0; k < keys.length; k++) {
      for (const model of models) {
        if (deadline.expired()) {
          errors.push(`${provider}: out of time`)
          break keyLoop
        }
        try {
          const run = provider === 'groq' ? generateWithGroq : generateWithGemini
          const text = await run(keys[k], model, params.system, params.messages, deadline.signal())
          if (!text) throw new Error('Empty model response')
          if (errors.length) {
            console.warn(`Chatbot answered via ${provider}/${model} after fallbacks: ${errors.join(' | ')}`)
          }
          return { text, provider, model }
        } catch (error) {
          errors.push(`${provider}[key ${k + 1}/${keys.length}, ${model}]: ${errorText(error)}`)
          if (isContentRefusal(error)) throw new Error(errors.join(' | '))
          // Wrong/retired model → next model on this key. Groq rate limits are per model,
          // so a 429 there also moves to the next model. Anything else (auth, timeout,
          // 5xx) is about the key or the service → next key.
          const tryNextModel =
            isModelUnavailable(error) || (provider === 'groq' && isRateLimited(error))
          if (!tryNextModel) continue keyLoop
        }
      }
    }
  }

  throw new Error(errors.join(' | ') || 'No AI provider available')
}
