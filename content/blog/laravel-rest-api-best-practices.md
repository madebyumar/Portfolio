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
Laravel makes it fast to get a REST API running. Keeping that API reliable once real clients depend on it is a different job. These are the 12 rules I apply to every Laravel API I ship for clients, with the code for each. They target Laravel 11 and 12, but nearly all of it works on Laravel 10.

If you're still unsure how Laravel and REST relate, start with [Laravel vs REST API: what's the difference?](/blog/laravel-vs-rest-api) and come back.

## 1. Install the API scaffolding properly

Since Laravel 11, `routes/api.php` and Sanctum are not installed by default. Add them with one command:

```bash
php artisan install:api
```

This creates `routes/api.php` (served under the `/api` prefix), installs Laravel Sanctum and publishes its migration.

## 2. Version your API in the URL

Clients you don't control (mobile apps, partner integrations) can't all upgrade on your schedule. Put a version in the path from day one, so breaking changes go into `v2` instead of breaking `v1`.

```php
// routes/api.php
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function () {
    Route::apiResource('projects', \App\Http\Controllers\Api\V1\ProjectController::class);
});
```

Keep controllers, requests and resources in matching `V1` namespaces so a future `V2` can live alongside them.

## 3. Use resource routes and correct HTTP verbs

`Route::apiResource` gives you the five conventional endpoints with no `create`/`edit` HTML routes:

- `GET /v1/projects` → index
- `POST /v1/projects` → store
- `GET /v1/projects/{project}` → show
- `PUT/PATCH /v1/projects/{project}` → update
- `DELETE /v1/projects/{project}` → destroy

Use nouns for resources and let the verb carry the action. `POST /v1/projects/{project}/archive` is fine for a real domain action; `GET /getProjects` is not.

## 4. Validate with Form Requests, never in the controller

Form Requests keep controllers thin and return a standard `422` JSON response automatically when validation fails.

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

## 5. Shape every response with API Resources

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

Protect routes with `->middleware('auth:sanctum')` and check abilities with `$request->user()->tokenCan('projects:write')`. Full setup, including SPA cookie auth, is in [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication). For per-role rules on top of that, see [Laravel role-based access control](/blog/laravel-role-based-access-control).

## 8. Paginate, filter and eager-load every list endpoint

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

## 9. Return one consistent error format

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

Use status codes as intended: `201` created, `204` no content, `401` unauthenticated, `403` forbidden, `404` not found, `422` validation, `429` rate limited. Never return `200` with `"success": false`.

## 10. Rate limit by user and by IP

Define limiters in `AppServiceProvider::boot()`:

```php
RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});
```

Apply them with `->middleware('throttle:api')`. Give expensive endpoints (exports, AI calls) their own, stricter limiter.

## 11. Cache reads and move slow work to queues

- Cache expensive, rarely changing reads with `Cache::remember()` and clear them in model events.
- Anything slower than ~300 ms that the client doesn't need to wait for (emails, PDF generation, webhooks, [OpenAI calls](/blog/openai-api-laravel-integration)) belongs in a queued job. Return `202 Accepted` with a status URL if the client needs to poll.
- Use Redis for both the cache and the queue in production.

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

Generate documentation from the code (Scribe or Scramble both read your Form Requests and Resources) so docs never drift from reality.

## Production checklist

- `APP_DEBUG=false` and a real `APP_KEY` in production.
- HTTPS only; CORS limited to the origins that need it (`config/cors.php`).
- Indexes on every column you filter or sort by.
- `php artisan optimize` in your deploy script.
- Logs and error tracking (Sentry, Flare or similar) wired up before launch.
- Health check endpoint (`/up` exists by default since Laravel 11).

## Frequently asked questions

### Is Laravel good for building REST APIs?

Yes. Laravel ships with routing, validation, API Resources, Sanctum authentication, rate limiting, queues and testing helpers built in, which covers most of what a production REST API needs.

### Should I use Sanctum or Passport?

Use Sanctum for SPAs, mobile apps and simple token auth; it covers most projects. Use Passport only if you need to act as a full OAuth2 server for third-party apps.

### How do I version a Laravel API?

Prefix routes with the version (`/api/v1`) and keep version-specific controllers, requests and resources in their own namespaces. Ship breaking changes as `v2` and deprecate `v1` with a published timeline.

Building an API that has to scale? [I build production Laravel backends](/hire) for startups and agencies.
