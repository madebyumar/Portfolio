---
slug: laravel-sanctum-api-authentication
title: "Laravel Sanctum API Authentication: Tokens & SPA Guide"
category: Laravel · Security
date: December 6, 2026
excerpt: Secure a Laravel REST API with Sanctum — token login for mobile apps, abilities, expiry and logout, cookie-based auth for React/Vue SPAs, CORS settings and tests.
tags: Laravel, Sanctum, REST API, Authentication, Security
meta_title: "Laravel Sanctum API Authentication: Tokens & SPA Guide"
meta_description: Laravel Sanctum tutorial for APIs — token login for mobile apps, abilities, expiry, logout, SPA cookie auth with CORS and CSRF, rate-limited login and feature tests.
cover_img: /images/blog/laravel-sanctum-api-authentication.svg
---
Laravel Sanctum is the default way to authenticate a Laravel API. It supports two very different modes, and most confusion comes from mixing them up:

- **API tokens** — for mobile apps, third-party clients and server-to-server calls. The client sends `Authorization: Bearer <token>`.
- **SPA authentication** — for your own React, Vue or Next.js frontend on the same top-level domain. It uses Laravel's normal session cookies and CSRF protection, with no tokens stored in JavaScript.

This guide sets up both for Laravel 11/12.

## Install

```bash
php artisan install:api
```

This installs Sanctum, creates `routes/api.php` and publishes the `personal_access_tokens` migration. Add the trait to your user model:

```php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

## Part 1: Token authentication (mobile apps & external clients)

### Login endpoint

```php
// routes/api.php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

Route::post('/v1/login', function (Request $request) {
    $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required'],
        'device_name' => ['required', 'string', 'max:100'],
    ]);

    $user = User::where('email', $request->email)->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['The provided credentials are incorrect.'],
        ]);
    }

    $token = $user->createToken(
        $request->device_name,
        ['projects:read', 'projects:write'],
        now()->addDays(30),
    );

    return response()->json(['token' => $token->plainTextToken]);
})->middleware('throttle:5,1');
```

Notes:

- The same error message for "no such user" and "wrong password" avoids leaking which emails are registered.
- `throttle:5,1` limits login attempts to 5 per minute.
- The third argument sets an expiry for this token. You can also set a global `expiration` (in minutes) in `config/sanctum.php`.
- `plainTextToken` is shown **once**. Sanctum stores only a hash.

### Protect routes

```php
Route::middleware('auth:sanctum')->prefix('v1')->group(function () {
    Route::get('/me', fn (Request $request) => $request->user());
    Route::apiResource('projects', ProjectController::class);
});
```

Clients call them with the header `Authorization: Bearer 1|abc123...` and `Accept: application/json`.

### Token abilities (scopes)

Abilities limit what a token can do, independent of the user's role. Register the middleware aliases in `bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'abilities' => \Laravel\Sanctum\Http\Middleware\CheckAbilities::class,
        'ability' => \Laravel\Sanctum\Http\Middleware\CheckForAnyAbility::class,
    ]);
})
```

```php
Route::post('/v1/projects', [ProjectController::class, 'store'])
    ->middleware(['auth:sanctum', 'abilities:projects:write']);
```

Or check in code: `$request->user()->tokenCan('projects:write')`. Abilities control the *token*; user permissions still control the *person* — combine them with [Laravel RBAC](/blog/laravel-role-based-access-control).

### Logout and revocation

```php
Route::post('/v1/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();

    return response()->noContent();
})->middleware('auth:sanctum');
```

Revoke every device with `$request->user()->tokens()->delete()` (for example after a password change). Clean up expired tokens on a schedule:

```php
// routes/console.php
Schedule::command('sanctum:prune-expired --hours=24')->daily();
```

## Part 2: SPA authentication (your own React/Vue/Next.js frontend)

If your frontend is served from the same top-level domain as the API (e.g. `app.example.com` and `api.example.com`), use cookie sessions instead of tokens — nothing sensitive is stored in `localStorage`.

### Backend configuration

Enable stateful API requests in `bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->statefulApi();
})
```

Set the environment:

```bash
SANCTUM_STATEFUL_DOMAINS=app.example.com,localhost:5173
SESSION_DOMAIN=.example.com
```

In `config/cors.php`, set `'supports_credentials' => true` and list your frontend origin in `allowed_origins` (not `*`).

### Frontend flow

```js
import axios from 'axios'

const api = axios.create({
  baseURL: 'https://api.example.com',
  withCredentials: true,
  withXSRFToken: true,
})

await api.get('/sanctum/csrf-cookie')            // 1. get the CSRF cookie
await api.post('/login', { email, password })   // 2. session login (e.g. Laravel Breeze/Fortify route)
const { data: user } = await api.get('/api/user') // 3. authenticated requests
```

Laravel sets the `XSRF-TOKEN` cookie; axios sends it back as the `X-XSRF-TOKEN` header automatically.

## Which mode should you use?

- **Your own web frontend on the same domain** → SPA cookie authentication.
- **Mobile apps, desktop apps, CLI tools, partners** → API tokens with abilities and expiry.
- **Third-party apps acting on behalf of your users with OAuth consent screens** → Laravel Passport instead of Sanctum.

## Test it

```php
use Laravel\Sanctum\Sanctum;

public function test_token_without_write_ability_cannot_create_projects(): void
{
    Sanctum::actingAs(User::factory()->create(), ['projects:read']);

    $this->postJson('/api/v1/projects', ['name' => 'New'])->assertForbidden();
}

public function test_guest_is_rejected(): void
{
    $this->getJson('/api/v1/me')->assertUnauthorized();
}
```

## Common Sanctum problems

- **401 on every SPA request**: the frontend domain is missing from `SANCTUM_STATEFUL_DOMAINS`, `withCredentials` isn't set, or `SESSION_DOMAIN` doesn't cover both subdomains.
- **419 CSRF token mismatch**: you didn't call `/sanctum/csrf-cookie` first, or cookies are blocked across domains.
- **Redirect to /login instead of a 401 JSON response**: the client isn't sending `Accept: application/json`.
- **Tokens never expire**: set `expiration` or pass an expiry to `createToken()`, and prune old tokens.

## Frequently asked questions

### Sanctum or Passport?

Sanctum covers SPAs, mobile apps and simple API tokens — most projects. Choose Passport only if you need to be a full OAuth2 server for third-party applications.

### Where should a mobile app store the Sanctum token?

In the platform's secure storage (Keychain on iOS, Keystore-backed storage on Android), never in plain preferences or logs.

### Can I use Sanctum tokens with a Next.js frontend?

You can, but if the frontend shares your top-level domain, SPA cookie authentication is safer. If it's on a different domain, keep tokens on the Next.js server (in an httpOnly cookie) rather than in browser JavaScript.

Next: design the rest of your API with [Laravel REST API best practices](/blog/laravel-rest-api-best-practices), or read [Laravel vs REST API](/blog/laravel-vs-rest-api) if you're new to the concepts. Need a secure Laravel backend? [Hire me](/hire).
