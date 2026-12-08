---
slug: laravel-ai-chatbot-openai-streaming
title: "Build an AI Chatbot in Laravel with OpenAI Streaming"
category: Laravel · AI
date: December 7, 2026
excerpt: Add an AI chatbot to a Laravel app with the OpenAI Responses API — streamed replies over SSE, conversation history in your database, rate limits, token budgets and deployment tips.
tags: Laravel, OpenAI, AI Chatbot, Streaming, SSE
meta_title: "Add an AI Chatbot to Laravel with OpenAI Streaming"
meta_description: "Add an AI chatbot to your Laravel app: OpenAI Responses API, streamed replies over SSE, conversation history in MySQL, rate limits and cost caps."
cover_img: /images/blog/laravel-ai-chatbot-openai-streaming.svg
---
To add an AI chatbot to a Laravel app, keep the conversation in your own database, send the recent history to the OpenAI Responses API with `createStreamed`, and relay each text delta to the browser as a server-sent event with `response()->eventStream()`. Put rate limits and a per-user token budget in front of it, and the same code runs safely in production.

This guide builds that end to end on Laravel 12/13 and PHP 8.3+: migrations, a service class, a streaming controller, a small JavaScript client, cost controls and the server settings that make streaming actually stream. If you have never called OpenAI from Laravel, read [Laravel OpenAI integration](/blog/openai-api-laravel-integration) first; this post picks up where that one stops.

## Architecture: how a Laravel chatbot fits together

A Laravel ChatGPT integration has four moving parts:

1. **Browser** — sends the user's message with `fetch` and renders the reply token by token.
2. **Controller** — authorises the request, saves the user message and returns an SSE stream.
3. **ChatService** — loads the last N messages, calls OpenAI and yields text deltas.
4. **Database** — the source of truth for conversation history and token usage.

I keep history in my own tables rather than relying on OpenAI-side conversation state. That way the chat survives a provider switch, support staff can read transcripts, and you can count tokens per user for billing or limits. It is the same pattern behind the [AI website chatbot](/project/ai-website-chatbot) project.

### Install and configure

```bash
composer require openai-php/laravel
php artisan openai:install
php artisan make:model Conversation -m
php artisan make:model Message -m
```

`openai:install` publishes `config/openai.php` and adds `OPENAI_API_KEY` to `.env`. Add chatbot settings to `config/services.php` so the model and limits are config, not code:

```php
'openai' => [
    'model' => env('OPENAI_MODEL'),
    'max_output_tokens' => (int) env('CHAT_MAX_OUTPUT_TOKENS', 600),
    'history_messages' => (int) env('CHAT_HISTORY_MESSAGES', 20),
    'daily_token_budget' => (int) env('CHAT_DAILY_TOKEN_BUDGET', 50000),
],
```

Set `OPENAI_MODEL` to a current model from [OpenAI's model list](https://developers.openai.com/api/docs/models). Upgrading later is then an `.env` change.

## Storing Laravel chatbot conversation history

Two tables cover almost every chatbot: one row per conversation, one row per message, with token counts on assistant messages.

```php
// database/migrations/xxxx_create_conversations_table.php
Schema::create('conversations', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->string('title')->nullable();
    $table->timestamps();
});

// database/migrations/xxxx_create_messages_table.php
Schema::create('messages', function (Blueprint $table) {
    $table->id();
    $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
    $table->string('role', 16); // user | assistant
    $table->text('content');
    $table->unsignedInteger('input_tokens')->default(0);
    $table->unsignedInteger('output_tokens')->default(0);
    $table->timestamps();
    $table->index(['conversation_id', 'id']);
});
```

```php
// app/Models/Conversation.php
class Conversation extends Model
{
    protected $fillable = ['user_id', 'title'];

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }
}

// app/Models/Message.php
class Message extends Model
{
    protected $fillable = ['role', 'content', 'input_tokens', 'output_tokens'];
}
```

The model has no memory of its own. Every request resends the recent history, so `history_messages` directly controls both answer quality and cost. Twenty messages is a reasonable start for support bots; summarise older turns into one message if users hold very long conversations.

## Service class and controller

### The ChatService

The service turns stored messages into Responses API `input`, calls `createStreamed` and yields two kinds of events: text deltas and a final usage record.

```php
<?php

namespace App\Services;

use App\Models\Conversation;
use Generator;
use OpenAI\Laravel\Facades\OpenAI;

class ChatService
{
    private const INSTRUCTIONS = <<<'TXT'
        You are the support assistant for our web app. Answer briefly and in plain language.
        If you are not sure, say so and suggest contacting support. Never invent prices or policies.
        TXT;

    /** @return Generator<array{type: string, text?: string, input?: int, output?: int}> */
    public function stream(Conversation $conversation): Generator
    {
        $input = $conversation->messages()
            ->latest('id')
            ->take(config('services.openai.history_messages'))
            ->get()
            ->reverse()
            ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])
            ->values()
            ->all();

        $stream = OpenAI::responses()->createStreamed([
            'model' => config('services.openai.model'),
            'instructions' => self::INSTRUCTIONS,
            'input' => $input,
            'max_output_tokens' => config('services.openai.max_output_tokens'),
            'store' => false, // history lives in our database
        ]);

        foreach ($stream as $chunk) {
            if ($chunk->event === 'response.output_text.delta') {
                yield ['type' => 'delta', 'text' => $chunk->response->delta];
            }

            if ($chunk->event === 'response.completed') {
                yield [
                    'type' => 'usage',
                    'input' => $chunk->response->usage?->inputTokens ?? 0,
                    'output' => $chunk->response->usage?->outputTokens ?? 0,
                ];
            }
        }
    }
}
```

`response.output_text.delta` and `response.completed` are the event names listed in [OpenAI's streaming guide](https://developers.openai.com/api/docs/guides/streaming-responses); the PHP client maps each one to a typed object, so `$chunk->response->delta` is the new piece of text and `$chunk->response->usage` holds the token counts on completion.

## How do I stream OpenAI in Laravel? (SSE)

Laravel 12 and 13 include `response()->eventStream()`, which returns a `text/event-stream` response from a generator and flushes after every yielded event. That is exactly what a Laravel streamed response for SSE needs.

```php
<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Services\ChatService;
use Illuminate\Http\Request;
use Illuminate\Http\StreamedEvent;

class ChatMessageController extends Controller
{
    public function store(Request $request, Conversation $conversation, ChatService $chat)
    {
        abort_unless($conversation->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $conversation->messages()->create(['role' => 'user', 'content' => $data['message']]);

        return response()->eventStream(function () use ($conversation, $chat) {
            $reply = '';
            $usage = ['input' => 0, 'output' => 0];

            try {
                foreach ($chat->stream($conversation) as $part) {
                    if ($part['type'] === 'usage') {
                        $usage = $part;
                        continue;
                    }

                    $reply .= $part['text'];
                    yield new StreamedEvent(event: 'delta', data: ['text' => $part['text']]);
                }
            } catch (\Throwable $e) {
                report($e);
                yield new StreamedEvent(event: 'error', data: ['message' => 'The assistant is unavailable right now.']);
            } finally {
                // Runs even if the user closes the tab mid-stream.
                if ($reply !== '') {
                    $conversation->messages()->create([
                        'role' => 'assistant',
                        'content' => $reply,
                        'input_tokens' => $usage['input'],
                        'output_tokens' => $usage['output'],
                    ]);
                }
            }
        }, headers: ['X-Accel-Buffering' => 'no'], endStreamWith: new StreamedEvent(event: 'done', data: '{}'));
    }
}
```

Each delta is sent as JSON (`{"text":"..."}`) rather than raw text, because a newline inside a raw SSE `data:` line would break the event. The `finally` block saves whatever was generated, even when the browser disconnects and Laravel stops iterating.

Register the route behind auth and a rate limiter:

```php
// routes/web.php
use App\Http\Controllers\ChatMessageController;

Route::post('/chat/{conversation}/messages', [ChatMessageController::class, 'store'])
    ->middleware(['auth', 'throttle:chat']);
```

### The browser side

`EventSource` only supports GET, so for a POST with a CSRF token use `fetch` and parse the stream yourself. It is about thirty lines:

```js
export async function sendMessage(conversationId, message, onDelta) {
  const res = await fetch(`/chat/${conversationId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
    },
    body: JSON.stringify({ message }),
  });

  if (res.status === 429) throw new Error('Too many messages. Try again in a minute.');
  if (!res.ok) throw new Error(`Request failed (${res.status})`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;

    const events = buffer.split('\n\n');
    buffer = events.pop(); // keep the incomplete tail

    for (const raw of events) {
      const name = raw.match(/^event: (.*)$/m)?.[1];
      const data = raw.match(/^data: (.*)$/m)?.[1];
      if (name === 'delta') onDelta(JSON.parse(data).text);
      if (name === 'error') throw new Error(JSON.parse(data).message);
    }
  }
}
```

Append each `onDelta` chunk to the message bubble as text (not HTML) to avoid injecting markup from the model. If you render Markdown, sanitise it. React, Vue and Svelte apps can use Laravel's `@laravel/stream-*` packages instead, which wrap the same idea in a hook; see [Laravel's streamed responses docs](https://laravel.com/docs/12.x/responses#event-streams).

## Rate limits and cost caps

Every message costs money, so a public chatbot needs two layers of protection.

### Requests per minute

```php
// app/Providers/AppServiceProvider.php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

public function boot(): void
{
    RateLimiter::for('chat', fn (Request $request) => [
        Limit::perMinute(10)->by($request->user()?->id ?: $request->ip()),
        Limit::perDay(200)->by($request->user()?->id ?: $request->ip()),
    ]);
}
```

### A daily token budget per user

Request limits stop floods; a token budget stops one user with very long conversations from running up the bill. Because every assistant message stores its token usage, the check is one query:

```php
// at the top of ChatMessageController::store()
// use App\Models\Message; use Illuminate\Support\Facades\DB;
$usedToday = Message::query()
    ->whereHas('conversation', fn ($q) => $q->where('user_id', $request->user()->id))
    ->where('created_at', '>=', now()->startOfDay())
    ->sum(DB::raw('input_tokens + output_tokens'));

abort_if($usedToday >= config('services.openai.daily_token_budget'), 429, 'Daily chat limit reached.');
```

Also cap the reply with `max_output_tokens`, cap the user message length in validation, and set a hard monthly spend limit in the OpenAI dashboard as a last line of defence.

### How much will it cost per chat?

Cost per message is roughly `input tokens × input price + output tokens × output price`. Input tokens include the instructions and every history message you resend, so input usually grows with each turn of the conversation while output stays roughly constant. Prices differ widely between models, so check the current numbers on the [OpenAI pricing page](https://openai.com/api/pricing/) and multiply by the token counts you are now logging. After a week of real traffic you will have an actual average cost per conversation instead of an estimate. For the bigger picture (build time, hosting, maintenance), see [how much AI chatbot development costs](/blog/how-much-does-ai-chatbot-development-cost).

## Deploying a streaming chatbot

Streaming works locally and then silently buffers in production more often than anything else. Check these:

- **Nginx buffering.** The `X-Accel-Buffering: no` header in the controller tells Nginx not to buffer this response. If you proxy through another layer, disable buffering there too.
- **Compression.** Gzip or Brotli on `text/event-stream` can hold chunks back. Exclude that content type if deltas arrive in bursts.
- **PHP-FPM workers.** Each open stream holds a worker for the full length of the reply. Size `pm.max_children` for your peak number of simultaneous chats, not requests per second. Laravel Octane or FrankenPHP raise that ceiling.
- **Timeouts.** Raise `OPENAI_REQUEST_TIMEOUT`, `fastcgi_read_timeout` and any load balancer idle timeout above your longest expected reply.
- **Secrets.** `OPENAI_API_KEY` lives only in the server `.env`, never in JavaScript.

If your chatbot is called from a mobile app or a separate SPA instead of Blade, swap the session auth for tokens as shown in [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication); the streaming code does not change.

## FAQ

### How do I stream OpenAI in Laravel?

Call `OpenAI::responses()->createStreamed()` from the openai-php/laravel package and loop over the events. Forward each `response.output_text.delta` to the browser from a generator passed to `response()->eventStream()`. On the client, read the response body with `fetch` and append each delta as it arrives.

### How much will it cost per chat?

It depends on the model and on how many tokens each message uses, including the history you resend. Log `input_tokens` and `output_tokens` from the `response.completed` event, multiply by the rates on OpenAI's pricing page, and you get a real cost per conversation. Trimming history and capping `max_output_tokens` are the two biggest levers.

### Should I use the Responses API or Chat Completions?

For new Laravel chatbots, use the Responses API. It is the interface OpenAI's current guides are built around, and it handles text, tools and streaming events in one consistent format. Existing Chat Completions code still works if you are not ready to migrate.

### Can I build this without Livewire or React?

Yes. The JavaScript client above is plain browser JavaScript and works from any Blade view. Livewire, Inertia, React or Vue only change how you render the messages, not how the stream works.

### Why does my Laravel stream arrive all at once?

Something between PHP and the browser is buffering: Nginx, a CDN, compression or PHP output buffering. Send `X-Accel-Buffering: no`, exclude `text/event-stream` from compression, and test with `curl -N` against the server directly to find the layer that holds the chunks.

Need an AI chatbot added to your Laravel product, with history, limits and streaming done properly? [Hire me](/hire) and we can scope it together.
