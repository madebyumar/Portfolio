---
slug: laravel-sanctum-api-authentication
title: "Laravel Sanctum API Authentication: Tokens & SPA Guide"
category: Laravel · Security
date: December 6, 2026
excerpt: Secure a Laravel REST API with Sanctum — token login for mobile apps, abilities, expiry and logout, cookie-based auth for React/Vue SPAs, CORS settings and tests.
tags: Laravel, Sanctum, REST API, Authentication, Security
meta_title: "Laravel Sanctum API Authentication: Tokens & SPA Guide"
meta_description: "Laravel Sanctum tutorial: token login for mobile apps, abilities, expiry, SPA cookie auth with CORS and CSRF, rate-limited login and tests."
cover_img: /images/blog/laravel-sanctum-api-authentication.svg
---
Laravel Sanctum is the default way to authenticate a Laravel API. It supports two very different modes, and most confusion comes from mixing them up:

- **API tokens** — for mobile apps, third-party clients and server-to-server calls. The client sends `Authorization: Bearer <token>`.
- **SPA authentication** — for your own React, Vue or Next.js frontend on the same top-level domain. It uses Laravel's normal session cookies and CSRF protection, with no tokens stored in JavaScript.

This guide sets up both for Laravel 11, 12 and 13, including token rotation, revocation, mobile app auth and the errors you will almost certainly hit along the way.

## What is Laravel Sanctum used for?

Sanctum is Laravel's first-party package for authenticating APIs without running a full OAuth2 server. In practice it covers three jobs:

- **Laravel Sanctum token authentication** for mobile apps, desktop apps, CLIs and other servers. Each token belongs to a user, can carry abilities (scopes) and can expire.
- **Laravel Sanctum SPA cookie auth** for your own frontend, using the normal session guard plus CSRF protection.
- **Simple personal access tokens** that users generate from a settings page, like a "GitHub token" for your product.

Sanctum tokens are **not JWTs**. They are random strings; Sanctum stores a SHA-256 hash in the `personal_access_tokens` table and looks it up on every request. That makes revocation instant (delete the row), at the cost of one indexed database query per request.

## Install with Laravel install:api (Laravel 11+)

Since Laravel 11, new projects no longer ship with `routes/api.php` or Sanctum. One command adds both:

```bash
php artisan install:api
```

This installs Sanctum, creates `routes/api.php` and publishes the `personal_access_tokens` migration. On Laravel 10 and older, Sanctum was preinstalled and you only needed to run the migration. Add the trait to your user model:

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

### Sanctum token abilities (scopes)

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

Or check in code: `$request->user()->tokenCan('projects:write')`. Abilities control the *token*; user permissions still control the *person* — combine them with [Laravel RBAC](/blog/laravel-role-based-access-control), or follow the hands-on [Spatie laravel-permission tutorial](/blog/spatie-laravel-permission-tutorial) to add roles on top of your token scopes.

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

## Token expiry, rotation and revocation

Tokens that never expire, sitting on lost or sold phones, are a common weak spot in Sanctum setups. Three habits fix it.

### Short expiry plus rotation

Give tokens a modest lifetime and let the app swap an almost-expired token for a fresh one. The old token is deleted in the same request, so a leaked token stops working as soon as the real client rotates:

```php
Route::post('/v1/token/rotate', function (Request $request) {
    $user = $request->user();
    $current = $user->currentAccessToken();

    $fresh = $user->createToken($current->name, $current->abilities, now()->addDays(30));
    $current->delete();

    return response()->json([
        'token' => $fresh->plainTextToken,
        'expires_at' => $fresh->accessToken->expires_at?->toIso8601String(),
    ]);
})->middleware(['auth:sanctum', 'throttle:10,1']);
```

### Revoke on security events

- **Password change or reset**: `$user->tokens()->delete()` signs out every device.
- **"Sign out other devices"**: `$user->tokens()->where('id', '!=', $user->currentAccessToken()->id)->delete()`.
- **One lost device**: list `$user->tokens()` (name, `last_used_at`, `created_at`) in account settings and let the user delete one by ID.

### Watch last_used_at

Sanctum updates `last_used_at` on each authenticated request. Tokens unused for months are good candidates for automatic deletion, and a sudden change in usage pattern is worth a look.

## Laravel Sanctum mobile app auth

For a Flutter, React Native or native app, the token flow above is the right fit:

1. The app posts email, password and a `device_name` (for example "Pixel 8 – Ali") to `/v1/login`.
2. It stores the returned token in secure storage and sends it as a Bearer token on every request.
3. It calls `/v1/token/rotate` when the token is close to expiry, and `/v1/logout` on sign-out.
4. On a `401`, it clears the stored token and shows the login screen.

Using the device name as the token name makes the "active sessions" screen in your app meaningful, and lets users revoke a single phone.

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

## Sanctum vs Passport vs JWT

- **Sanctum**: opaque random tokens hashed in the database, instant revocation, built-in SPA cookie auth, low setup effort. Best for your own SPA, mobile apps and simple API keys.
- **Passport**: a full OAuth2 server with access and refresh tokens, consent screens and client credentials. Best when third-party apps act on behalf of your users. Medium to high setup effort.
- **JWT packages** (for example `tymon/jwt-auth`): signed, self-contained tokens that can be verified without a database lookup. Revocation is hard until expiry unless you add a blocklist, which brings the database lookup back.

For most products Sanctum is enough. I go deeper into the trade-offs, including migration notes, in [Laravel Sanctum vs Passport vs JWT](/blog/laravel-sanctum-vs-passport-vs-jwt). The official [Sanctum documentation](https://laravel.com/docs/sanctum) is also worth keeping open while you build.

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

`Sanctum::actingAs()` skips the token lookup, so tests stay fast. For a fuller test suite (Pest syntax, validation errors, role checks, CI), see [Laravel API testing with Pest and PHPUnit](/blog/laravel-api-testing-pest-phpunit).

## Common Sanctum problems

- **401 on every SPA request**: the frontend domain is missing from `SANCTUM_STATEFUL_DOMAINS`, `withCredentials` isn't set, or `SESSION_DOMAIN` doesn't cover both subdomains.
- **419 CSRF token mismatch**: you didn't call `/sanctum/csrf-cookie` first, or cookies are blocked across domains.
- **Redirect to /login instead of a 401 JSON response**: the client isn't sending `Accept: application/json`.
- **Tokens never expire**: set `expiration` or pass an expiry to `createToken()`, and prune old tokens.

## FAQ

### What is Laravel Sanctum used for?

Sanctum authenticates requests to a Laravel API. It issues personal access tokens for mobile apps and external clients, and it provides cookie-based session authentication for your own single-page app on the same top-level domain.

### Sanctum vs Passport: which should I use?

Sanctum covers SPAs, mobile apps and simple API tokens — most projects. Choose Passport only if you need to be a full OAuth2 server for third-party applications, with authorization codes, consent screens and client credentials.

### Does Sanctum use JWT?

No. Sanctum tokens are random strings whose SHA-256 hash is stored in the `personal_access_tokens` table. The server looks each token up on every request, which is what makes instant revocation possible. If you specifically need JWTs, use a dedicated JWT package.

### How do I revoke Sanctum tokens?

Delete them. `$request->user()->currentAccessToken()->delete()` logs out the current device, `$user->tokens()->delete()` logs out every device, and `$user->tokens()->where('id', $id)->delete()` removes one specific token. Expired tokens can be cleaned up with `sanctum:prune-expired`.

### Why do I get 401 or CSRF token mismatch with Sanctum SPA auth?

A `401` usually means the frontend origin is missing from `SANCTUM_STATEFUL_DOMAINS`, `withCredentials` is off, or `SESSION_DOMAIN` doesn't cover both subdomains. A `419` CSRF mismatch means `/sanctum/csrf-cookie` wasn't called first or the browser blocked the cookie. See the problems list above.

### Where should a mobile app store the Sanctum token?

In the platform's secure storage (Keychain on iOS, Keystore-backed storage on Android), never in plain preferences or logs.

### Can I use Sanctum tokens with a Next.js frontend?

You can, but if the frontend shares your top-level domain, SPA cookie authentication is safer. If it's on a different domain, keep tokens on the Next.js server (in an httpOnly cookie) rather than in browser JavaScript.

Next: design the rest of your API with [Laravel REST API best practices](/blog/laravel-rest-api-best-practices), or read [Laravel vs REST API](/blog/laravel-vs-rest-api) if you're new to the concepts. Need a secure Laravel backend? [Hire me](/hire), or read [how to hire a Laravel developer in Pakistan](/blog/hire-laravel-developer-pakistan-guide) first.
