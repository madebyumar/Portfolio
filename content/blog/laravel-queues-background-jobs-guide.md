---
slug: laravel-queues-background-jobs-guide
title: "Laravel Queues Tutorial: Background Jobs, Retries & Horizon"
category: Laravel · Queues
date: December 7, 2026
excerpt: A practical Laravel queues tutorial covering database vs Redis drivers, job classes, retries and failed jobs, Supervisor and Horizon in production, and queueing OpenAI calls.
tags: Laravel, Queues, Redis, Horizon, Background Jobs
meta_title: "Laravel Queues Tutorial: Jobs, Retries, Redis & Horizon"
meta_description: "Laravel queues tutorial: database vs Redis drivers, writing jobs, retries and failed jobs, Supervisor and Horizon workers, and queueing slow OpenAI calls."
cover_img: /images/blog/laravel-queues-background-jobs-guide.svg
---
Laravel queues let you move slow work like emails, PDF generation, webhooks and AI calls out of the HTTP request and into background workers. The request returns in milliseconds and a separate `queue:work` process finishes the job, retrying it if something fails. This Laravel queues tutorial goes from the first job class to a production setup with Redis, Supervisor and Horizon. It ends with a pattern for queueing OpenAI calls safely.

The examples target Laravel 12 and 13 on PHP 8.3+.

## Why use queues in Laravel?

Any work that doesn't have to finish before the user sees a response is a candidate for a queue. Typical examples:

- **Sending email and notifications.** SMTP servers can take seconds to respond.
- **Calling third-party APIs**, such as payment providers, CRMs or LLMs, which are slow and sometimes down.
- **Processing files**: resizing images, parsing CSV imports, generating reports.
- **Fan-out work**, such as notifying 5,000 users after one admin action.

Queues buy you three things. **Speed**: the controller returns as soon as the job is stored. **Resilience**: if a provider times out, the job retries on its own instead of the user seeing a 500 error. **Control**: you can rate-limit, prioritise and scale background work separately from web traffic.

If you're designing an API, this is the "move slow work to queues" step from my [Laravel REST API best practices](/blog/laravel-rest-api-best-practices) checklist. An endpoint that triggers slow work should return `202 Accepted` and let the client poll or listen for the result.

## Laravel queues tutorial: database vs Redis drivers

A queue *connection* says where jobs are stored. New Laravel apps default to the `database` connection:

```bash
# .env
QUEUE_CONNECTION=database
```

The `jobs`, `job_batches` and `failed_jobs` tables are part of the default migrations. If your project removed them, recreate them:

```bash
php artisan make:queue-table
php artisan migrate
```

### When the database driver is enough

The database driver needs no extra infrastructure, which makes it a good default for small and medium apps. Workers poll the `jobs` table and lock rows as they take them. It handles a steady flow of jobs well. The cost is extra load on your main database, so it's a poor fit when you push thousands of jobs per minute.

### When to switch to a Redis queue

A Redis queue in Laravel is faster, keeps queue traffic away from your primary database and is required for Horizon. Install the `phpredis` extension (or `composer require predis/predis`) and switch the connection:

```bash
QUEUE_CONNECTION=redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

In `config/queue.php`, the Redis connection has a `block_for` option. Setting it to a few seconds lets workers wait on Redis for new jobs instead of polling in a tight loop. Don't set it to `0`: workers then block indefinitely and can't handle `SIGTERM` until the next job arrives.

My rule of thumb: start with `database`, and move to Redis when you need Horizon, when queue volume shows up in your database metrics, or when you already run Redis for cache and sessions.

## Writing your first job

### Create the job class

```bash
php artisan make:job SendInvoiceEmail
```

```php
<?php

namespace App\Jobs;

use App\Mail\InvoiceMail;
use App\Models\Invoice;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendInvoiceEmail implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Invoice $invoice,
    ) {}

    public function handle(): void
    {
        Mail::to($this->invoice->customer_email)
            ->send(new InvoiceMail($this->invoice));

        $this->invoice->update(['emailed_at' => now()]);
    }
}
```

The `ShouldQueue` interface tells Laravel to push the job onto the queue instead of running it inline. When you pass an Eloquent model to the constructor, only its ID is serialized. The worker reloads a fresh copy from the database, so the job payload stays small.

### Dispatch it

```php
use App\Jobs\SendInvoiceEmail;

// Default queue
SendInvoiceEmail::dispatch($invoice);

// A named queue, with a delay
SendInvoiceEmail::dispatch($invoice)
    ->onQueue('emails')
    ->delay(now()->addMinutes(5));

// Wait until the surrounding DB transaction commits
SendInvoiceEmail::dispatch($invoice)->afterCommit();
```

`afterCommit()` matters more than it looks. If you dispatch inside `DB::transaction()` and the worker picks up the job before the transaction commits, the job can't find the row it needs. You can also set `'after_commit' => true` on the connection in `config/queue.php` to make it the default.

### Run a worker locally

```bash
php artisan queue:work --queue=emails,default
```

Queues are processed in the order listed, so `emails` jobs are always taken before `default` jobs. A worker is a long-running process: it loads your code once. After changing a job class, restart the worker.

## Laravel failed jobs: retries, backoff and timeouts

Every job should answer three questions: how many times may it run, how long should it wait between attempts, and how long may a single attempt take?

```php
use Throwable;

class SyncOrderToCrm implements ShouldQueue
{
    use Queueable;

    public $tries = 5;        // total attempts
    public $timeout = 60;     // seconds per attempt
    public $maxExceptions = 3; // stop early on repeated exceptions

    public function __construct(public Order $order) {}

    public function backoff(): array
    {
        return [10, 30, 120];  // seconds before retry 1, 2, 3+
    }

    public function handle(CrmClient $crm): void
    {
        $crm->upsertOrder($this->order);
    }

    public function failed(?Throwable $exception): void
    {
        $this->order->update(['crm_sync_failed' => true]);
    }
}
```

A few rules worth knowing:

- **`$timeout` must be shorter than `retry_after`.** `retry_after` in `config/queue.php` (90 seconds by default) is how long the queue waits before assuming a job died and handing it to another worker. If a job can run longer than that, it may run twice. The [official queue docs](https://laravel.com/docs/12.x/queues) say the worker timeout should be several seconds shorter than `retry_after`.
- **Use `retryUntil()` for time-based limits.** Return a `DateTime` and the job keeps retrying until then. If you define both `retryUntil()` and `$tries`, `retryUntil()` wins.
- **Make jobs idempotent.** A retry should be safe to run again. Check whether the work is already done, use upserts, and pass idempotency keys to payment APIs.
- **`failed()` runs on a fresh instance**, so properties you changed in `handle()` are gone. Use it to mark the record, alert someone or clean up.

### Retrying failed jobs

When a job runs out of attempts, Laravel stores it in the `failed_jobs` table. The commands you'll use most:

```bash
php artisan queue:failed                 # list failed jobs
php artisan queue:retry <uuid>           # retry one
php artisan queue:retry all              # retry everything
php artisan queue:retry --queue=emails   # retry one queue
php artisan queue:forget <uuid>          # delete one record
php artisan queue:prune-failed --hours=48
```

Schedule `queue:prune-failed` in `routes/console.php` so the table doesn't grow forever. Fix the bug first, deploy, and only then run `queue:retry`. Otherwise the jobs just fail again.

## Running queue workers in production: Supervisor and Horizon

`queue:work` has to run all the time on the server, and it has to come back after a crash or reboot. That's the job of a process monitor.

### Supervisor for a Laravel queue worker

On Ubuntu, install Supervisor with `sudo apt-get install supervisor` and create `/etc/supervisor/conf.d/laravel-worker.conf`:

```ini
[program:laravel-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/app/artisan queue:work redis --queue=emails,default --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=4
redirect_stderr=true
stdout_logfile=/var/www/app/storage/logs/worker.log
stopwaitsecs=3600
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start "laravel-worker:*"
```

`numprocs` sets how many workers run in parallel. `--max-time=3600` makes each worker exit after an hour, and Supervisor restarts it. This keeps memory leaks from building up. Set `stopwaitsecs` longer than your slowest job so Supervisor doesn't kill a job halfway through.

On every deploy, add this step after the new code is in place:

```bash
php artisan queue:restart
```

Workers finish their current job and exit, and Supervisor starts them again on the new code. Skip this step and your workers keep running last week's code. That's one of the most common queue bugs.

### Laravel Horizon

If you use Redis, [Laravel Horizon](https://laravel.com/docs/12.x/horizon) replaces the hand-written worker config with a code-defined one and adds a dashboard for throughput, runtimes and failed jobs:

```bash
composer require laravel/horizon
php artisan horizon:install
```

Workers are defined per environment in `config/horizon.php`:

```php
'environments' => [
    'production' => [
        'supervisor-1' => [
            'connection' => 'redis',
            'queue' => ['default', 'emails'],
            'balance' => 'auto',
            'minProcesses' => 1,
            'maxProcesses' => 10,
            'tries' => 3,
            'timeout' => 60,
        ],
        'supervisor-ai' => [
            'connection' => 'redis',
            'queue' => ['ai'],
            'balance' => 'simple',
            'processes' => 2,
            'tries' => 0,
            'timeout' => 75,
        ],
    ],
],
```

A separate supervisor for the `ai` queue caps how many LLM calls run at once, no matter how many jobs are waiting. Setting `tries` to `0` lets the job's own `retryUntil()` decide when to give up.

Supervisor now monitors a single `php artisan horizon` process instead of `queue:work`. On deploy, run `php artisan horizon:terminate` instead of `queue:restart`. Lock down the `/horizon` dashboard with the `viewHorizon` gate in `HorizonServiceProvider`. Outside the local environment it's closed by default, and it should only open to admins.

## Queueing OpenAI calls

LLM requests are a textbook queue job. They take seconds, they hit rate limits, and they fail now and then. If you followed my [Laravel OpenAI integration guide](/blog/openai-api-laravel-integration), here's how to move a summary call into the background properly.

First, define a rate limiter that matches your OpenAI tier, in `AppServiceProvider::boot()`:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('openai', fn (object $job) => Limit::perMinute(60));
```

Then the job:

```php
<?php

namespace App\Jobs;

use App\Models\Document;
use DateTime;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Middleware\RateLimited;
use Illuminate\Support\Facades\Log;
use OpenAI\Laravel\Facades\OpenAI;
use Throwable;

class SummarizeDocument implements ShouldQueue
{
    use Queueable;

    public $timeout = 75;      // below the 90s retry_after
    public $maxExceptions = 3; // real API errors, not rate-limit releases

    public function __construct(public Document $document) {}

    public function middleware(): array
    {
        return [new RateLimited('openai')];
    }

    public function retryUntil(): DateTime
    {
        return now()->addMinutes(30);
    }

    public function backoff(): array
    {
        return [15, 60, 180];
    }

    public function handle(): void
    {
        if ($this->document->summary !== null) {
            return; // already done: a retry must not pay twice
        }

        $response = OpenAI::responses()->create([
            'model' => config('services.openai.model'),
            'instructions' => 'Summarize the document in at most 120 words. Plain text.',
            'input' => mb_substr($this->document->body, 0, 12000),
            'max_output_tokens' => 400,
        ]);

        $this->document->update([
            'summary' => trim($response->outputText ?? ''),
            'summary_status' => 'done',
        ]);
    }

    public function failed(?Throwable $exception): void
    {
        $this->document->update(['summary_status' => 'failed']);
        Log::warning('Summary failed', [
            'document' => $this->document->id,
            'error' => $exception?->getMessage(),
        ]);
    }
}
```

Dispatch it from the controller and return straight away:

```php
public function summarize(Document $document)
{
    $document->update(['summary_status' => 'pending']);

    SummarizeDocument::dispatch($document)->onQueue('ai');

    return response()->json(['status' => 'pending'], 202);
}
```

Why this shape works:

- **`RateLimited` middleware** releases jobs back to the queue when you're over your limit, so you don't burn requests on 429 errors. Released jobs still count as attempts. That's why the job uses `retryUntil()` and `$maxExceptions` instead of a small `$tries`.
- **Three timeouts nest inside each other**: the HTTP timeout to OpenAI (`OPENAI_REQUEST_TIMEOUT`) < the job `$timeout` < the connection's `retry_after`. Get that order wrong and you get duplicate calls and duplicate bills.
- **The idempotency check** at the top of `handle()` means a retry after a partial failure doesn't pay for a second completion.
- **A status column** lets the frontend poll, or listen over a broadcast event, instead of holding an HTTP request open.

For chat interfaces where the user is watching tokens arrive, stream directly instead. Queues fit summaries, classification, embeddings and batch enrichment, where nobody waits on the result in real time. That's the same split I'd use for an [AI website chatbot](/project/ai-website-chatbot): streaming for the conversation, queued jobs for indexing documents into the knowledge base.

## Testing queued jobs

Use `Queue::fake()` to check that the right job was dispatched without running it:

```php
use App\Jobs\SummarizeDocument;
use Illuminate\Support\Facades\Queue;

it('queues a summary instead of calling OpenAI inline', function () {
    Queue::fake();
    $document = Document::factory()->create();

    $this->actingAs($document->user)
        ->postJson("/api/v1/documents/{$document->id}/summarize")
        ->assertAccepted();

    Queue::assertPushedOn('ai', SummarizeDocument::class);
});
```

Then test the job's `handle()` method on its own, with the OpenAI client faked. I cover the full setup in [testing Laravel APIs with Pest and PHPUnit](/blog/laravel-api-testing-pest-phpunit).

## FAQ

### Do I need Redis for Laravel queues?

No. The default `database` driver works well for most small and medium apps and needs no extra services. Move to Redis when queue volume starts to load your main database, or when you want Horizon, which only works with Redis.

### How do I run Laravel queue workers in production?

Run `php artisan queue:work`, or `php artisan horizon` if you use Redis, under a process monitor such as Supervisor so it restarts after crashes and reboots. Use `--max-time` so workers recycle themselves. Run `queue:restart` or `horizon:terminate` on every deploy so workers load the new code.

### How do I retry failed jobs in Laravel?

List them with `php artisan queue:failed`, fix the cause, deploy, then run `php artisan queue:retry all` or retry by UUID. To prevent failures in the first place, set `$tries` or `retryUntil()`, plus a `backoff()` schedule, on each job.

### Why does my queued job run twice?

Usually the job ran longer than the connection's `retry_after`, so the queue assumed it had died and handed it to another worker. Keep the job's `$timeout` a few seconds below `retry_after`, and make `handle()` idempotent so an occasional duplicate does no harm.

Queues are where a Laravel app stops being a demo and starts being a reliable product. Need background jobs, AI pipelines or a production worker setup for your app? [Hire me](/hire) and I'll help you design and ship it.
