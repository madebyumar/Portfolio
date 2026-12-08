---
slug: laravel-sanctum-vs-passport-vs-jwt
title: "Laravel Sanctum vs Passport vs JWT: Which API Auth to Choose"
category: Laravel · Security
date: December 7, 2026
excerpt: Sanctum, Passport or a JWT package? A practical comparison of Laravel API auth options for SPAs, mobile apps, third-party clients and microservices, with code and migration notes.
tags: Laravel, Sanctum, Passport, JWT, Authentication
meta_title: "Laravel Sanctum vs Passport vs JWT: Which to Choose"
meta_description: "Laravel Sanctum vs Passport vs JWT compared: when each fits SPAs, mobile apps and third-party clients, with setup code, trade-offs and migration notes."
cover_img: /images/blog/laravel-sanctum-vs-passport-vs-jwt.svg
---
**Short answer:** in the Laravel Sanctum vs Passport debate, Sanctum wins for almost every first-party app: your own SPA, your own mobile app, and simple API tokens. Pick Passport only when you have to be a real OAuth2 server, meaning other companies' apps get access on behalf of your users. Use a JWT package such as `tymon/jwt-auth` only when other services need to verify tokens without calling your database.

The rest of this guide explains why. It covers setup code for each option on Laravel 12/13, the mobile and SPA cases people get wrong, and how to move from one option to another without logging everyone out.

## Laravel Sanctum vs Passport vs JWT: quick decision table

| Scenario | Best fit | Why |
|---|---|---|
| React/Vue/Next.js frontend on the same top-level domain | **Sanctum (SPA cookies)** | Session cookies plus CSRF; no token in JavaScript |
| Your own iOS/Android/Flutter app | **Sanctum (API tokens)** | Opaque bearer tokens with abilities, expiry and easy revocation |
| CLI tools, scripts, "personal access tokens" for power users | **Sanctum (API tokens)** | Same as above |
| Third-party apps with a "Sign in with YourApp / Allow access" screen | **Passport** | Full OAuth2: authorization code + PKCE, scopes, clients, refresh tokens |
| Machine-to-machine access for partner servers | **Passport (client credentials)** | Standard OAuth2 grant that partners already understand |
| Smart TVs, consoles, CLIs that log in through a browser on another device | **Passport (device authorization grant)** | Built into current Passport |
| Several microservices that must check a token offline | **JWT package** | Signature check without a database lookup |

If you only remember one row: **no third-party clients and no offline verification means Sanctum.**

## What each option actually is

Before comparing, it helps to be precise about what is being compared. Two of these are packages built by the Laravel team; the third is a token *format* with community packages around it.

- **Laravel Sanctum** is a first-party package with two modes: cookie-based SPA authentication and simple API tokens. API tokens are random strings. Sanctum stores a SHA-256 hash of each one in the `personal_access_tokens` table and looks it up on every request.
- **Laravel Passport** is a first-party OAuth2 server built on `league/oauth2-server`. It handles clients, consent screens, scopes, refresh tokens and all the standard grants.
- **JWT (JSON Web Token)** is a signed token format ([RFC 7519](https://datatracker.ietf.org/doc/html/rfc7519)). In Laravel you usually use it through `tymon/jwt-auth` or its fork `php-open-source-saver/jwt-auth`. Claims like user ID and expiry live *inside* the token, and anyone with the key can verify it.

The official [Laravel Passport documentation](https://laravel.com/docs/12.x/passport) says the same thing: use Passport if you "absolutely" need OAuth2, and use Sanctum for SPAs, mobile apps and plain API tokens.

## When Sanctum is enough

Sanctum covers most Laravel API auth needs, and it is the default: `php artisan install:api` installs it.

```bash
php artisan install:api
```

Add the trait to your model and issue tokens:

```php
// app/Models/User.php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

```php
// routes/api.php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

Route::post('/v1/tokens', function (Request $request) {
    $data = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required'],
        'device_name' => ['required', 'string', 'max:100'],
    ]);

    $user = User::where('email', $data['email'])->first();

    if (! $user || ! Hash::check($data['password'], $user->password)) {
        throw ValidationException::withMessages(['email' => ['Invalid credentials.']]);
    }

    $token = $user->createToken($data['device_name'], ['orders:read'], now()->addDays(30));

    return ['token' => $token->plainTextToken];
})->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->get('/v1/me', fn (Request $request) => $request->user());
```

Why I usually start here:

- **Revocation is instant.** Delete the row and the token is dead on the next request. Logging out of one device, or all of them after a password reset, is a single query.
- **Abilities** (`orders:read`, `orders:write`) give you scope-like limits per token, without the OAuth2 setup.
- **SPA mode** uses normal Laravel sessions, so your React or Vue app never stores a token in `localStorage`.
- **Almost no setup.** No key pairs, no clients table, no OAuth routes.

The cost is one indexed database (or cache) lookup per request. For a typical monolith or a single API, that cost doesn't matter. My [Laravel Sanctum API authentication guide](/blog/laravel-sanctum-api-authentication) covers abilities, expiry, SPA cookie setup, CORS and tests in full.

### Does Sanctum use JWT?

No. Sanctum API tokens are opaque random strings in the form `id|secret`, checked against a hashed copy in the database. SPA mode uses Laravel's encrypted session cookie. Neither mode uses JWTs. People often mix this up because both end up in an `Authorization: Bearer` header.

## When you need Passport (OAuth2)

You need Passport when **someone else's application** needs access to your users' data with their permission. Think "Connect your account to Zapier" or a public API that partners build integrations on. In that case you need registered clients, a consent screen, scopes users can read, refresh tokens and standard grants that partner developers already know how to use. That is OAuth2, and building it yourself is a bad idea.

### Install Passport

```bash
php artisan install:api --passport
```

That runs the migrations and generates the encryption keys. On a fresh server, run `php artisan passport:keys` or load the keys from the `PASSPORT_PRIVATE_KEY` / `PASSPORT_PUBLIC_KEY` environment variables. Update the model and the guard:

```php
// app/Models/User.php
use Laravel\Passport\Contracts\OAuthenticatable;
use Laravel\Passport\HasApiTokens;

class User extends Authenticatable implements OAuthenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

```php
// config/auth.php
'guards' => [
    'web' => ['driver' => 'session', 'provider' => 'users'],
    'api' => ['driver' => 'passport', 'provider' => 'users'],
],
```

### Scopes and protected routes

```php
// app/Providers/AppServiceProvider.php
use Laravel\Passport\Passport;

public function boot(): void
{
    Passport::tokensCan([
        'orders:read' => 'View your orders',
        'orders:create' => 'Place orders on your behalf',
    ]);

    Passport::tokensExpireIn(now()->addHour());
    Passport::refreshTokensExpireIn(now()->addDays(30));
}
```

```php
// routes/api.php
use Laravel\Passport\Http\Middleware\CheckToken;

Route::get('/orders', [OrderController::class, 'index'])
    ->middleware(['auth:api', CheckToken::using('orders:read')]);
```

Create a client for each kind of consumer: `php artisan passport:client --public` for a PKCE client (mobile or browser apps from partners), `--client` for client credentials (server-to-server), and `--device` for the device authorization grant.

### Is Passport deprecated?

No. Passport is still maintained and documented for current Laravel releases. What *is* discouraged are two older OAuth2 grants. In current Passport the **password grant** and the **implicit grant** are off by default, and you have to turn them on with `Passport::enablePasswordGrant()` / `Passport::enableImplicitGrant()`. The docs mark both as no longer recommended. If an old tutorial tells you to use Passport's password grant for your own mobile app, use Sanctum tokens instead, or authorization code + PKCE if you really need OAuth.

## JWT packages: trade-offs

Laravel JWT authentication means the token carries its own claims and a signature. Any service holding the secret (HS256) or the public key (RS256) can verify it **without a database lookup**. That is the one real advantage. Everything else is a trade-off.

### Setting up tymon/jwt-auth

`tymon/jwt-auth` 2.x supports Laravel 9 through 13 ([Packagist](https://packagist.org/packages/tymon/jwt-auth)). The fork [`php-open-source-saver/jwt-auth`](https://packagist.org/packages/php-open-source-saver/jwt-auth) exists because the original went a long time without updates. It targets Laravel 12/13 on PHP 8.3+ and uses the `PHPOpenSourceSaver\JWTAuth` namespace. The API is the same apart from the namespace (switching later means replacing `Tymon\JWTAuth` imports and keeping your `JWT_SECRET`), so here is the tymon version:

```bash
composer require tymon/jwt-auth
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
```

```php
// app/Models/User.php
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return ['role' => $this->role];
    }
}
```

```php
// config/auth.php
'guards' => [
    'web' => ['driver' => 'session', 'provider' => 'users'],
    'api' => ['driver' => 'jwt', 'provider' => 'users'],
],
```

```php
// routes/api.php
Route::post('/auth/login', function (Request $request) {
    $credentials = $request->validate(['email' => 'required|email', 'password' => 'required']);

    if (! $token = auth('api')->attempt($credentials)) {
        return response()->json(['message' => 'Invalid credentials.'], 401);
    }

    return [
        'access_token' => $token,
        'token_type' => 'bearer',
        'expires_in' => auth('api')->factory()->getTTL() * 60,
    ];
})->middleware('throttle:5,1');

Route::middleware('auth:api')->group(function () {
    Route::get('/auth/me', fn () => auth('api')->user());
    Route::post('/auth/refresh', fn () => ['access_token' => auth('api')->refresh()]);
    Route::post('/auth/logout', function () {
        auth('api')->logout(); // adds the token to the blacklist

        return response()->noContent();
    });
});
```

### What you give up

- **Revocation gets harder.** A signed token stays valid until it expires. Logout only works because the package keeps a blacklist in your cache, so you have state again, just in a different place.
- **Claims go stale.** If you put `role` in the token and then demote the user, the old token still says `admin` until it expires. Keep TTLs short and check permissions on the server.
- **Secret management.** Leak `JWT_SECRET` and an attacker can mint tokens for any user. With RS256 only the auth service holds the private key, which is safer for multiple services.
- **Storage in browsers.** A JWT in `localStorage` can be read by any XSS payload. That is one reason Sanctum's cookie mode is the better choice for your own SPA.

JWT makes sense when an API gateway, a Node or Python microservice, or an edge function has to authorize requests without reaching your Laravel database. For a single Laravel app it adds complexity and you get little back.

## Mobile and SPA scenarios

Most comparisons of Laravel API auth options go wrong here, so here are the common setups:

### Your own SPA on the same domain

`app.example.com` talking to `api.example.com` → **Sanctum SPA mode**. Call `/sanctum/csrf-cookie`, log in with a normal session route, and send cookies with `withCredentials: true`. No tokens in JavaScript, and CSRF protection works.

### A Next.js app on a different domain

Use Sanctum API tokens, but keep the token **on the Next.js server** (in an httpOnly cookie or the server session) and call Laravel from server components or route handlers. The browser never sees the bearer token.

### Your own mobile app

Use Sanctum API tokens with a device name, abilities and an expiry. Store the token in the Keychain (iOS) or Keystore-backed storage (Android). You don't need OAuth2 just because the client is mobile.

### A partner's mobile app

Use Passport with the **authorization code grant + PKCE** (`passport:client --public`). The partner's app opens your consent screen in the system browser and never sees the user's password.

### Microservices

Keep Laravel as the source of identity. Either use Passport, whose access tokens are signed JWTs other services can verify with the public key, or use a JWT package with RS256. Keep access tokens short-lived.

## Migration notes

### JWT or Passport → Sanctum

1. Run `php artisan install:api` and add Sanctum's `HasApiTokens` to the model. If you are leaving Passport, its `HasApiTokens` trait is still on the model, and both traits define methods like `tokens()` and `createToken()`. Resolve the clash with PHP's `insteadof` while the two guards run side by side, and test both login flows.
2. Add a token-exchange endpoint: it accepts a valid *old* token (behind the old guard) and returns a new Sanctum token.
3. Change routes from `auth:api` to `auth:sanctum` one group at a time, or accept both with `auth:sanctum,api` while clients upgrade.
4. Once traffic on the old guard reaches zero, remove the package, its config and its tables.

### Sanctum → Passport

You don't have to replace Sanctum. Install Passport next to it, use the `api` guard only for routes that third parties call, and keep `auth:sanctum` for your own apps. Two guards on two route groups is a clean setup. The one rough edge is the user model: both packages ship a `HasApiTokens` trait, so resolve the overlapping methods with `insteadof` and cover both guards with tests.

Whichever option you choose, the rest of the API should look the same: versioned routes, consistent JSON errors, rate limiting and policies. See [Laravel REST API best practices](/blog/laravel-rest-api-best-practices) for that part.

## FAQ

### Sanctum vs Passport: which should I use?

Use Sanctum for your own SPA, mobile app and personal access tokens. That covers most projects, and setup takes minutes. Use Passport when third-party applications need delegated access through OAuth2, with consent screens, client registration and refresh tokens. You can run both in one app on separate route groups.

### Does Sanctum use JWT?

No. Sanctum API tokens are random strings whose SHA-256 hash is stored in the `personal_access_tokens` table, and SPA authentication uses Laravel's session cookie. Because tokens are checked against the database, you can revoke them instantly, which plain JWTs can't do.

### Is Laravel Passport deprecated?

No, Passport is actively maintained and documented for current Laravel versions. The password and implicit grants are disabled by default and marked as not recommended, so don't use them for new work. Use authorization code + PKCE, client credentials or the device authorization grant instead.

### Is tymon/jwt-auth still maintained?

It has a 2.x release line that supports Laravel 9 through 13. There is also an actively updated fork, `php-open-source-saver/jwt-auth`, that targets Laravel 12/13 on PHP 8.3+. Check recent release activity on Packagist before you commit to either.

### Can I use Sanctum and Passport together?

Yes. Use `auth:sanctum` on routes for your own frontend and mobile app, and `auth:api` (Passport) on routes you expose to OAuth clients. Both packages ship a `HasApiTokens` trait with overlapping method names, so you have to resolve the conflict on the user model (PHP's `insteadof`) and test both flows. If that gets messy, it is a sign you may not need both.

Choosing auth is easy to get wrong and expensive to change after launch. If you want a second opinion on your setup, or a secure Laravel API built from scratch, [hire me](/hire) and I'll help you pick the simplest option that fits your clients.
