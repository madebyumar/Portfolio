---
slug: openai-api-laravel-integration
title: "Laravel OpenAI Integration: Chat, Streaming & Queues"
category: Laravel · AI
date: June 18, 2026
excerpt: Integrate the OpenAI API into Laravel the production way — the openai-php/laravel package, a clean service class, streamed responses with createStreamed, queued jobs, rate limits and tests.
tags: Laravel, OpenAI, AI, GPT, PHP, Streaming
meta_title: "Laravel OpenAI Integration: Chat, Streaming & Queues"
meta_description: Laravel OpenAI integration step by step: openai-php/laravel, a service class, streaming with createStreamed, queued jobs and testing with fakes.
cover_img: /images/blog/openai-api-laravel-integration.svg
---
Adding GPT features to a Laravel app takes about ten minutes. Making them fast, affordable and reliable in production takes a bit more structure. This guide covers both: the setup, a reusable service class, **streaming responses with `createStreamed`**, queued jobs for long tasks, error handling and tests.

## Laravel vs the OpenAI API: how they fit together

People often search "Laravel vs OpenAI API", but the two do different jobs. **Laravel is your application framework** — users, database, routes, queues. **The OpenAI API is an external service** that generates text, embeddings, images and speech. Your Laravel app calls the OpenAI API over HTTPS, the same way it would call Stripe or Twilio. Laravel handles everything around the AI call: who is allowed to make it, what context to send, where to store the result and how much it costs.

## 1. Install openai-php/laravel

The community-maintained `openai-php/laravel` package wraps the official API with a Laravel facade:

```bash
composer require openai-php/laravel
php artisan openai:install
```

The install command publishes `config/openai.php` and adds the keys to `.env`:

```bash
OPENAI_API_KEY=sk-...
OPENAI_ORGANIZATION=
OPENAI_REQUEST_TIMEOUT=60
```

Add the model name to `config/services.php` so you can change it without a deploy:

```php
'openai' => [
    'model' => env('OPENAI_MODEL'),
],
```

Pick the current model from OpenAI's model list and set `OPENAI_MODEL` in `.env`. Never commit the API key, and never expose it to frontend JavaScript.

## 2. Your first call

```php
use OpenAI\Laravel\Facades\OpenAI;

$result = OpenAI::chat()->create([
    'model' => config('services.openai.model'),
    'messages' => [
        ['role' => 'system', 'content' => 'You write concise product descriptions.'],
        ['role' => 'user', 'content' => 'Ergonomic office chair, mesh back, lumbar support.'],
    ],
]);

echo $result->choices[0]->message->content;
```

The package also exposes the newer Responses API (`OpenAI::responses()`), embeddings, images and audio with the same facade style.

## 3. Put the AI logic in a service class

Calling the facade from controllers spreads prompts all over the codebase. A small service keeps prompts, model choice and limits in one place:

```php
namespace App\Services;

use OpenAI\Laravel\Facades\OpenAI;

class AiWriter
{
    public function summarize(string $text, int $maxWords = 80): string
    {
        $result = OpenAI::chat()->create([
            'model' => config('services.openai.model'),
            'messages' => [
                ['role' => 'system', 'content' => "Summarize in at most {$maxWords} words. Plain text."],
                ['role' => 'user', 'content' => mb_substr($text, 0, 12000)],
            ],
            'max_tokens' => 300,
        ]);

        return trim($result->choices[0]->message->content ?? '');
    }
}
```

Inject it wherever you need it: `public function store(Request $request, AiWriter $ai)`. Truncating input and setting `max_tokens` keeps cost per request predictable.

## 4. Stream responses with createStreamed

For chat interfaces, waiting 10 seconds for a full answer feels broken. Streaming sends tokens as they're generated. `createStreamed()` returns an iterator of chunks, which you forward to the browser as Server-Sent Events:

```php
use Illuminate\Http\Request;
use OpenAI\Laravel\Facades\OpenAI;

Route::post('/chat/stream', function (Request $request) {
    $data = $request->validate(['message' => ['required', 'string', 'max:4000']]);

    return response()->stream(function () use ($data) {
        $stream = OpenAI::chat()->createStreamed([
            'model' => config('services.openai.model'),
            'messages' => [
                ['role' => 'system', 'content' => 'You are a helpful support assistant.'],
                ['role' => 'user', 'content' => $data['message']],
            ],
        ]);

        foreach ($stream as $chunk) {
            $text = $chunk->choices[0]->delta->content ?? '';
            if ($text === '') {
                continue;
            }

            echo 'data: ' . json_encode(['text' => $text]) . "\n\n";
            if (ob_get_level() > 0) {
                ob_flush();
            }
            flush();

            if (connection_aborted()) {
                break;
            }
        }

        echo "data: [DONE]\n\n";
        flush();
    }, 200, [
        'Content-Type' => 'text/event-stream',
        'Cache-Control' => 'no-cache',
        'X-Accel-Buffering' => 'no',
    ]);
})->middleware(['auth', 'throttle:20,1']);
```

`X-Accel-Buffering: no` stops Nginx from buffering the stream. Breaking on `connection_aborted()` stops paying for tokens after the user closes the tab.

On the frontend, `EventSource` only supports `GET`, so read the `POST` response body directly:

```js
const res = await fetch('/chat/stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken },
  body: JSON.stringify({ message }),
})

const reader = res.body.getReader()
const decoder = new TextDecoder()
let buffer = ''

while (true) {
  const { value, done } = await reader.read()
  if (done) break
  buffer += decoder.decode(value, { stream: true })
  const events = buffer.split('\n\n')
  buffer = events.pop()
  for (const event of events) {
    const payload = event.replace(/^data: /, '')
    if (payload === '[DONE]') return
    output.textContent += JSON.parse(payload).text
  }
}
```

## 5. Queue anything the user doesn't watch live

Bulk jobs — summarizing 500 support tickets, generating SEO descriptions for a catalog — must not run inside a web request. Use a queued job with retries and backoff:

```php
class GenerateProductDescription implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public Product $product) {}

    public function backoff(): array
    {
        return [10, 30, 90];
    }

    public function handle(AiWriter $ai): void
    {
        $this->product->update([
            'description' => $ai->summarize($this->product->specs),
        ]);
    }
}
```

Dispatch with `GenerateProductDescription::dispatch($product)` and run workers with `php artisan queue:work` (or Horizon on Redis). Retries with backoff absorb temporary rate-limit errors from the API.

## 6. Handle errors and control cost

- Wrap calls in `try/catch` for `OpenAI\Exceptions\ErrorException` (API errors such as invalid requests or rate limits) and `OpenAI\Exceptions\TransporterException` (network failures). Log the error and show the user a friendly fallback.
- Rate-limit AI endpoints per user (`throttle:20,1` above) — they are your most expensive routes.
- Cache deterministic results: `Cache::remember("summary:{$post->id}", now()->addDay(), fn () => $ai->summarize($post->body))`.
- Store token usage (`$result->usage->totalTokens`) per user or team so you can see costs and set quotas.
- Never send secrets or data the user isn't entitled to see into a prompt; apply your normal [authorization rules](/blog/laravel-role-based-access-control) before building context.

## 7. Test without calling OpenAI

The package ships a fake, so tests are fast, free and deterministic:

```php
use OpenAI\Laravel\Facades\OpenAI;
use OpenAI\Responses\Chat\CreateResponse;

public function test_it_summarizes_text(): void
{
    OpenAI::fake([
        CreateResponse::fake([
            'choices' => [['message' => ['content' => 'A short summary.']]],
        ]),
    ]);

    $summary = app(AiWriter::class)->summarize('Long text...');

    $this->assertSame('A short summary.', $summary);
}
```

## Real-world use cases I've built

- Support chatbots grounded in a company's own docs (retrieval with embeddings)
- Automatic product and SEO descriptions for e-commerce catalogs
- Email and ticket triage: classify, extract fields, route to the right team
- Report generation from database data for internal dashboards

If you'd rather build the AI side in Python, see [building an LLM chatbot in Python](/blog/python-llm-chatbot-tutorial). For the API design around these endpoints, see [Laravel REST API best practices](/blog/laravel-rest-api-best-practices).

## Frequently asked questions

### Which package should I use for OpenAI in Laravel?

`openai-php/laravel` is the most widely used option: it provides a facade, config publishing, streaming and a testing fake. You can also call the API directly with Laravel's `Http` client if you only need one endpoint.

### How do I stream OpenAI responses in Laravel?

Call `OpenAI::chat()->createStreamed()` inside `response()->stream()`, echo each chunk as a Server-Sent Event and flush the output buffer. Set `Content-Type: text/event-stream` and `X-Accel-Buffering: no`.

### Is it safe to call OpenAI from a Laravel controller?

For short, interactive requests, yes — with a timeout, per-user rate limit and error handling. Long or bulk work should go to a queued job.

Want AI features added to your Laravel app? [Hire me for your project](/hire).
