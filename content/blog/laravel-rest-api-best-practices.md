---
slug: laravel-rest-api-best-practices
title: Laravel REST API Best Practices for Production
category: Laravel · Backend
date: June 12, 2026
excerpt: Production-ready Laravel REST API best practices: versioned routes, Form Request validation, API Resources, Sanctum auth, rate limiting, consistent errors and tests.
tags: Laravel, REST API, Backend, Architecture, Sanctum
meta_title: Laravel REST API Best Practices: 12 Rules for Production
meta_description: 12 Laravel REST API best practices for production: versioning, Form Requests, API Resources, Sanctum, rate limits, errors and tests, with code.
cover_img: /images/blog/laravel-rest-api-best-practices.svg
---
Laravel makes it fast to get a REST API running. Keeping that API reliable once real clients depend on it is a different job. These are the 12 rules I apply to every Laravel API I ship for clients, with the code for each. They target Laravel 11, 12 and 13, but nearly all of it works on Laravel 10.

The short version: version your URLs, validate with Form Requests, shape every response with API Resources, authenticate with Sanctum, paginate every list, return one error format with honest status codes, rate limit, push slow work to queues, and test the JSON contract.

If you're still unsure how Laravel and REST relate, start with [Laravel vs REST API: what's the difference?](/blog/laravel-vs-rest-api) and come back.

## 1. Install the API scaffolding properly

Since Laravel 11, `routes/api.php` and Sanctum are not installed by default. Add them with one command:

```bash
php artisan install:api
```

This creates `routes/api.php` (served under the `/api` prefix), installs Laravel Sanctum and publishes its migration.

## 2. Laravel API versioning: put the version in the URL

Clients you don't control (mobile apps, partner integrations) can't all upgrade on your schedule. Put a version in the path from day one, so breaking changes go into `v2` instead of breaking `v1`.

```php
// routes/api.php
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function () {
    Route::apiResource('projects', \App\Http\Controllers\Api\V1\ProjectController::class);
});
```

Keep controllers, requests and resources in matching `V1` namespaces so a future `V2` can live alongside them.

Header-based versioning (`Accept: application/vnd.myapp.v2+json`) is also valid REST, but URL versions are easier to see in logs, test with curl and route in Laravel. Whichever you pick, announce deprecations: add a `Deprecation` or `Sunset` response header to `v1` endpoints well before you switch them off, and tell API consumers the date in writing.

Additive changes (a new optional field, a new endpoint) don't need a new version. Removing or renaming a field, changing its type or tightening validation does.

## 3. Use resource routes and correct HTTP verbs

`Route::apiResource` gives you the five conventional endpoints with no `create`/`edit` HTML routes:

- `GET /v1/projects` → index
- `POST /v1/projects` → store
- `GET /v1/projects/{project}` → show
- `PUT/PATCH /v1/projects/{project}` → update
- `DELETE /v1/projects/{project}` → destroy

Use nouns for resources and let the verb carry the action. `POST /v1/projects/{project}/archive` is fine for a real domain action; `GET /getProjects` is not.

## 4. Laravel form request validation for APIs

Validate in Form Requests, never in the controller. They keep controllers thin and return a standard `422` JSON response automatically when validation fails.

```php
// app/Http/Requests/V1/StoreProjectRequest.php
class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Project::class);
    }

    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'max:120'],
            'budget'      => ['nullable', 'integer', 'min:0'],
            'status'      => ['required', Rule::in(['draft', 'active', 'done'])],
            'client_id'   => ['required', 'exists:clients,id'],
        ];
    }
}
```

Then store only validated data: `Project::create($request->validated())`. Never pass `$request->all()` to `create()`.

## 5. Shape every response with Laravel API Resources

Returning Eloquent models directly leaks columns (and future columns) to clients. API Resources make the JSON contract explicit.

```php
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'name'       => $this->name,
            'status'     => $this->status,
            'budget'     => $this->budget,
            'client'     => ClientResource::make($this->whenLoaded('client')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
```

`whenLoaded()` only includes the relation when you eager-loaded it, which prevents accidental N+1 queries.

## 6. Keep controllers thin

A controller method should read like a summary: authorize, validate, call the domain logic, return a resource.

```php
public function store(StoreProjectRequest $request, CreateProject $action)
{
    $project = $action->handle($request->user(), $request->validated());

    return ProjectResource::make($project)
        ->response()
        ->setStatusCode(201);
}
```

Business rules live in an action or service class (`CreateProject`) that you can reuse from jobs, commands and tests.

## 7. Authenticate with Sanctum tokens

For first-party SPAs, use Sanctum's cookie-based session auth. For mobile apps and third-party clients, issue personal access tokens with abilities:

```php
$token = $user->createToken('mobile-app', ['projects:read', 'projects:write']);

return ['token' => $token->plainTextToken];
```

Protect routes with `->middleware('auth:sanctum')` and check abilities with `$request->user()->tokenCan('projects:write')`. Full setup, including SPA cookie auth, is in [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication); if you're weighing OAuth2 or JWTs instead, see [Sanctum vs Passport vs JWT](/blog/laravel-sanctum-vs-passport-vs-jwt). For per-role rules on top of that, see [Laravel role-based access control](/blog/laravel-role-based-access-control).

## 8. Laravel API pagination, filtering and sorting

Unbounded `->get()` calls are the most common cause of slow Laravel APIs.

```php
public function index(Request $request)
{
    $projects = Project::query()
        ->with('client')
        ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
        ->latest()
        ->paginate(perPage: min((int) $request->query('per_page', 20), 100));

    return ProjectResource::collection($projects);
}
```

A paginated resource collection automatically adds `links` and `meta` blocks, so clients always know how to fetch the next page. Cap `per_page` so nobody can request a million rows.

### Sorting with an allowlist

Let clients sort with a single `sort` parameter (`?sort=-created_at` for descending), but only on columns you've indexed and approved:

```php
$sort = (string) $request->query('sort', '-created_at');
$column = ltrim($sort, '-');
$direction = str_starts_with($sort, '-') ? 'desc' : 'asc';

abort_unless(in_array($column, ['created_at', 'name', 'budget'], true), 422, 'Unsupported sort field.');

$query->orderBy($column, $direction);
```

Never pass a raw query-string value into `orderBy()` or `where()` column names.

### Cursor pagination for large or fast-moving tables

Offset pagination (`?page=500`) gets slower as the offset grows, and rows can shift between pages while a client scrolls. For feeds, logs and mobile infinite scroll, use `->cursorPaginate(20)` instead. Clients follow the `next_cursor` value rather than page numbers. For complex filter sets, `spatie/laravel-query-builder` gives you allowlisted filters, sorts and includes with very little code.

## 9. Laravel API error handling: one consistent format

Clients should be able to handle every error with the same code. Laravel already returns JSON for `/api/*` routes that expect JSON; customize it in `bootstrap/app.php`:

```php
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(function (ModelNotFoundException|NotFoundHttpException $e, Request $request) {
        if ($request->is('api/*')) {
            return response()->json([
                'message' => 'Resource not found.',
                'code'    => 'not_found',
            ], 404);
        }
    });
})
```

To make sure every `/api/*` request gets JSON (even when a client forgets the `Accept` header), add this in the same `withExceptions` callback:

```php
$exceptions->shouldRenderJsonWhen(
    fn (Request $request, Throwable $e) => $request->is('api/*') || $request->expectsJson()
);
```

Validation failures already come back as `{"message": "...", "errors": {"field": ["..."]}}` with a `422`. Keep your custom errors in the same spirit: a human-readable `message`, a stable machine-readable `code`, and field-level `errors` where relevant.

### Which status codes should a REST API return?

- `200 OK` for successful reads and updates that return a body
- `201 Created` after a `POST` creates a resource (optionally with a `Location` header)
- `202 Accepted` when work was queued and will finish later
- `204 No Content` after a successful delete
- `401 Unauthorized` when no valid credentials were sent
- `403 Forbidden` when the user is known but not allowed
- `404 Not Found`, `409 Conflict` (duplicate or state clash), `422 Unprocessable Entity` (validation)
- `429 Too Many Requests` when rate limited, and `5xx` only for genuine server failures

Never return `200` with `"success": false`.

## 10. Laravel API rate limiting by user and by IP

Define limiters in `AppServiceProvider::boot()`:

```php
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});
```

Apply them with `->middleware('throttle:api')`. Give expensive endpoints (exports, AI calls) their own, stricter limiter:

```php
RateLimiter::for('ai', function (Request $request) {
    return [
        Limit::perMinute(10)->by('ai-min:' . $request->user()->id),
        Limit::perDay(200)->by('ai-day:' . $request->user()->id),
    ];
});
```

When a limit is hit, Laravel returns `429` with `Retry-After` and `X-RateLimit-*` headers, so well-behaved clients know when to try again.

## 11. Cache reads and move slow work to queues

- Cache expensive, rarely changing reads with `Cache::remember()` and clear them in model events.
- Anything slower than ~300 ms that the client doesn't need to wait for (emails, PDF generation, webhooks, [OpenAI calls](/blog/openai-api-laravel-integration)) belongs in a queued job. Return `202 Accepted` with a status URL if the client needs to poll.
- Use Redis for both the cache and the queue in production. Workers, retries, Horizon and Supervisor are covered in my [Laravel queues and background jobs guide](/blog/laravel-queues-background-jobs-guide).
- For integrations around the product (CRM sync, Slack alerts, follow-up emails), a queued listener can post to an [n8n webhook](/blog/n8n-automation-for-developers) instead of you writing every integration by hand.

## 12. Test the contract, and document it

Feature tests protect the JSON shape your clients rely on:

```php
public function test_user_can_list_projects(): void
{
    $user = User::factory()->create();
    Project::factory()->count(3)->for($user)->create();

    $this->actingAs($user, 'sanctum')
        ->getJson('/api/v1/projects')
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonStructure(['data' => [['id', 'name', 'status']], 'links', 'meta']);
}
```

Generate documentation from the code (Scribe or Scramble both read your Form Requests and Resources) so docs never drift from reality. Both can produce an OpenAPI specification, which clients can feed into Postman, generate typed SDKs from, or use for contract tests. Publish the docs at a stable URL and regenerate them in CI on every merge. A deeper testing setup, with Pest, factories and Sanctum, is in [Laravel API testing with Pest and PHPUnit](/blog/laravel-api-testing-pest-phpunit).

## Bonus: make POST requests idempotent

Mobile networks drop connections. If a client retries "create payment" after a timeout, you don't want two payments. The common fix is an `Idempotency-Key` header: the client generates a UUID per action, and the server returns the stored response if it sees the same key again.

```php
// app/Http/Middleware/EnsureIdempotency.php
class EnsureIdempotency
{
    public function handle(Request $request, Closure $next): Response
    {
        $key = $request->header('Idempotency-Key');

        if (! $key || ! $request->isMethod('post')) {
            return $next($request);
        }

        $cacheKey = 'idem:' . ($request->user()?->id ?? $request->ip()) . ':' . $key;

        if ($cached = Cache::get($cacheKey)) {
            return response()->json($cached['body'], $cached['status']);
        }

        $lock = Cache::lock($cacheKey . ':lock', 10);

        if (! $lock->get()) {
            return response()->json(['message' => 'Request already in progress.', 'code' => 'idempotency_conflict'], 409);
        }

        try {
            $response = $next($request);

            if ($response->isSuccessful()) {
                Cache::put($cacheKey, [
                    'status' => $response->getStatusCode(),
                    'body'   => json_decode($response->getContent(), true),
                ], now()->addDay());
            }

            return $response;
        } finally {
            $lock->release();
        }
    }
}
```

Apply it to payment, order and booking endpoints. `PUT` and `DELETE` are idempotent by definition when implemented correctly, so they rarely need it.

## Production checklist

- `APP_DEBUG=false` and a real `APP_KEY` in production.
- HTTPS only; CORS limited to the origins that need it (`config/cors.php`).
- Indexes on every column you filter or sort by.
- `php artisan optimize` in your deploy script.
- Logs and error tracking (Sentry, Flare or similar) wired up before launch.
- Health check endpoint (`/up` exists by default since Laravel 11).

## FAQ

### How do I version a Laravel API?

Prefix routes with the version (`/api/v1`) and keep version-specific controllers, requests and resources in their own namespaces. Ship breaking changes as `v2` and deprecate `v1` with a published timeline and `Sunset` headers.

### How do I return consistent JSON errors in Laravel?

Customize rendering in `bootstrap/app.php` with `withExceptions()`: force JSON for `/api/*` with `shouldRenderJsonWhen()`, and map exceptions such as `ModelNotFoundException` to a fixed shape with a `message` and a stable `code`. Keep Laravel's built-in `422` validation format for field errors.

### How do I rate limit an API in Laravel?

Define named limiters with `RateLimiter::for()` in `AppServiceProvider`, keyed by user ID with an IP fallback, and apply them with `throttle:<name>` middleware. Give expensive routes such as exports and AI calls stricter per-minute and per-day limits.

### What status codes should a REST API return?

Use `200`, `201`, `202` and `204` for success, `401` and `403` for auth problems, `404`, `409` and `422` for client errors, `429` for rate limits and `5xx` only for server failures. The full list is in rule 9.

### Should I use Sanctum or Passport?

Use Sanctum for SPAs, mobile apps and simple token auth; it covers most projects. Use Passport only if you need to act as a full OAuth2 server for third-party apps.

Building an API that has to scale? [I build production Laravel backends](/hire) for startups and agencies. If you're on the other side of the table and freelance yourself, my [freelance full-stack developer tips](/blog/freelance-full-stack-developer-tips) cover how to scope and deliver work like this.
