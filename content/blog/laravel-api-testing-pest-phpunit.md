---
slug: laravel-api-testing-pest-phpunit
title: "Laravel API Testing with Pest and PHPUnit: A Practical Guide"
category: Laravel · Testing
date: December 7, 2026
excerpt: Test a Laravel REST API with Pest or PHPUnit, covering factories, Sanctum-authenticated requests, validation errors, policies and roles, faked queues and a GitHub Actions CI run.
tags: Laravel, Testing, Pest, PHPUnit, Sanctum
meta_title: "Laravel API Testing with Pest and PHPUnit (2026 Guide)"
meta_description: "Laravel API testing step by step: Pest vs PHPUnit, factories, Sanctum feature tests, validation and policy tests, faked queues and a GitHub Actions CI run."
cover_img: /images/blog/laravel-api-testing-pest-phpunit.svg
---
Laravel API testing means sending real HTTP requests to your routes inside a test and asserting on the status code, the JSON and the database. You don't need a browser or a running server. Laravel ships with support for both Pest and PHPUnit. Most API tests are feature tests that use `getJson()`, `postJson()`, model factories and `Sanctum::actingAs()`. This guide builds a test suite for a typical versioned JSON API and runs it on every push with GitHub Actions.

The examples assume Laravel 12 or 13 with Sanctum installed through `php artisan install:api`.

## Laravel API testing setup

A new Laravel app already has a `tests/Feature` folder, a `tests/Unit` folder and a `phpunit.xml` file. Pest also reads `phpunit.xml`, so the setup is the same for both.

### Use a fast, isolated database

In `phpunit.xml`, point tests at an in-memory SQLite database so every run starts clean and finishes quickly:

```xml
<env name="DB_CONNECTION" value="sqlite"/>
<env name="DB_DATABASE" value=":memory:"/>
```

If your app relies on MySQL- or PostgreSQL-specific features such as JSON columns, full-text search or particular collation rules, run the tests against the same engine you use in production instead. I explain the differences that tend to bite in [MySQL vs PostgreSQL for web apps](/blog/mysql-vs-postgresql-web-apps).

### Reset the database between tests

With Pest, configure this once in `tests/Pest.php`:

```php
<?php

pest()->extend(Tests\TestCase::class)
    ->use(Illuminate\Foundation\Testing\RefreshDatabase::class)
    ->in('Feature');
```

With PHPUnit, add `use RefreshDatabase;` to each feature test class. Either way, every test runs inside a transaction that is rolled back afterwards.

### Build test data with factories

Factories are the cleanest way to create Laravel test data. Here is a project factory with a state for archived projects:

```php
<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->sentence(3),
            'budget' => fake()->numberBetween(500, 20000),
            'status' => 'active',
        ];
    }

    public function archived(): static
    {
        return $this->state(fn () => ['status' => 'archived']);
    }
}
```

Use it in a test with `Project::factory()->for($user)->count(3)->create()`, or `Project::factory()->archived()->create()`. Each test creates exactly the rows it needs, so you never depend on shared seed data.

## Pest vs PHPUnit: which should you use?

Both run on the same engine, since Pest is built on top of PHPUnit, and Laravel's testing helpers work the same in either. The difference is style. Here's the same test in both.

Pest:

```php
it('rejects guests from the project list', function () {
    $this->getJson('/api/v1/projects')->assertUnauthorized();
});
```

PHPUnit:

```php
<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_list_projects(): void
    {
        $this->getJson('/api/v1/projects')->assertUnauthorized();
    }
}
```

My take: choose **Pest** for new projects. Tests are shorter, datasets remove copy-paste, and the `expect()` API reads well. Choose **PHPUnit** if your team or existing codebase already uses it. There's no reason to rewrite a working suite. Pest can even run existing PHPUnit test classes alongside new Pest files, so you can switch one file at a time.

One version note: the current Pest major version requires PHP 8.4 or newer, according to the [Pest installation docs](https://pestphp.com/docs/installation). On PHP 8.3, stay on the previous major or use PHPUnit.

The rest of this guide uses Pest. Every `$this->...` call works exactly the same inside a PHPUnit method.

## Laravel feature tests with Sanctum: authenticated requests

Most API routes sit behind `auth:sanctum`. You don't need to call your login endpoint in every test. `Sanctum::actingAs()` authenticates a user and can attach token abilities:

```php
<?php

use App\Models\Project;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('rejects guests', function () {
    $this->getJson('/api/v1/projects')->assertUnauthorized();
});

it('lists only the current user\'s projects', function () {
    $user = User::factory()->create();
    Project::factory()->for($user)->count(3)->create();
    Project::factory()->count(2)->create(); // belongs to someone else

    Sanctum::actingAs($user, ['projects:read']);

    $this->getJson('/api/v1/projects')
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonStructure([
            'data' => [['id', 'name', 'budget', 'status']],
        ]);
});

it('blocks tokens without the write ability', function () {
    Sanctum::actingAs(User::factory()->create(), ['projects:read']);

    $this->postJson('/api/v1/projects', ['name' => 'New site'])
        ->assertForbidden();
});

it('creates a project with a write token', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user, ['projects:write']);

    $this->postJson('/api/v1/projects', ['name' => 'New site', 'budget' => 3000])
        ->assertCreated()
        ->assertJsonPath('data.name', 'New site');

    $this->assertDatabaseHas('projects', [
        'user_id' => $user->id,
        'name' => 'New site',
    ]);
});
```

The ability checks only work if your routes use the `abilities` middleware, which I set up in the [Laravel Sanctum API authentication guide](/blog/laravel-sanctum-api-authentication). The "someone else's projects" rows in the second test matter. Without them, a query that forgets to scope by user would still pass.

Always use the `*Json()` helpers (`getJson`, `postJson`, `patchJson`, `deleteJson`). They send `Accept: application/json`, so authentication and validation failures come back as 401 and 422 JSON responses instead of redirects.

It's also worth one test for the real login endpoint itself, checking that it issues a token and that bad credentials get a 422:

```php
it('issues a token for valid credentials', function () {
    $user = User::factory()->create(['password' => 'secret-pass']);

    $this->postJson('/api/v1/login', [
        'email' => $user->email,
        'password' => 'secret-pass',
        'device_name' => 'pest',
    ])->assertOk()->assertJsonStructure(['token']);
});
```

The default user model casts `password` to `hashed`, so the factory value is hashed automatically.

## Validation and error tests

Validation rules are where APIs quietly break. Pest datasets let you cover every bad payload in one test:

```php
it('rejects invalid project payloads', function (array $payload, string $field) {
    Sanctum::actingAs(User::factory()->create(), ['projects:write']);

    $this->postJson('/api/v1/projects', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors([$field]);
})->with([
    'missing name'    => [['budget' => 1000], 'name'],
    'name too long'   => [['name' => str_repeat('a', 256)], 'name'],
    'negative budget' => [['name' => 'Site', 'budget' => -5], 'budget'],
    'budget not int'  => [['name' => 'Site', 'budget' => 'lots'], 'budget'],
]);
```

Each dataset row shows up as its own named test in the output, so a failure tells you exactly which rule broke.

Test your error format too, not only the status code. If your API promises a consistent error shape (see [Laravel REST API best practices](/blog/laravel-rest-api-best-practices)), lock it in:

```php
it('returns a JSON 404 for a missing project', function () {
    Sanctum::actingAs(User::factory()->create(), ['projects:read']);

    $this->getJson('/api/v1/projects/999999')
        ->assertNotFound()
        ->assertJsonStructure(['message']);
});
```

## Policies and roles tests

Authorization bugs are the most expensive ones to ship, because the request *succeeds* for someone who shouldn't be allowed. Say `ProjectPolicy::update()` allows the owner or an admin:

```php
public function update(User $user, Project $project): bool
{
    return $user->id === $project->user_id || $user->is_admin;
}
```

Add an `admin()` state to `UserFactory` (`$this->state(fn () => ['is_admin' => true])`) and test all three cases:

```php
describe('updating a project', function () {
    it('allows the owner', function () {
        $project = Project::factory()->create();
        Sanctum::actingAs($project->user, ['projects:write']);

        $this->patchJson("/api/v1/projects/{$project->id}", ['name' => 'Renamed'])
            ->assertOk();
    });

    it('forbids other users', function () {
        $project = Project::factory()->create();
        Sanctum::actingAs(User::factory()->create(), ['projects:write']);

        $this->patchJson("/api/v1/projects/{$project->id}", ['name' => 'Hijacked'])
            ->assertForbidden();

        expect($project->fresh()->name)->not->toBe('Hijacked');
    });

    it('allows admins', function () {
        $project = Project::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create(), ['projects:write']);

        $this->patchJson("/api/v1/projects/{$project->id}", ['name' => 'Fixed by admin'])
            ->assertOk();
    });
});
```

The `fresh()` check in the second test confirms nothing was written, not just that the response said 403. If you use a permissions package instead of an `is_admin` flag, the same pattern applies with roles assigned in the test. I cover that in the [Spatie laravel-permission tutorial](/blog/spatie-laravel-permission-tutorial) and the broader [Laravel RBAC guide](/blog/laravel-role-based-access-control).

## Faking queues, mail and external APIs

An API test should never send real email or call a paid API. Laravel's fakes swap the real implementation for one that records calls:

```php
use App\Jobs\SummarizeDocument;
use App\Models\Document;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;

it('queues the summary job', function () {
    Queue::fake();
    $document = Document::factory()->create();
    Sanctum::actingAs($document->user, ['documents:write']);

    $this->postJson("/api/v1/documents/{$document->id}/summarize")
        ->assertAccepted();

    Queue::assertPushed(
        SummarizeDocument::class,
        fn ($job) => $job->document->is($document),
    );
});
```

For outbound HTTP calls, `Http::fake(['api.example-crm.com/*' => Http::response(['error' => 'down'], 503)])` lets you test how your endpoint behaves when a provider is down, and `Mail::fake()` with `Mail::assertSent()` does the same for email. Then test the job's `handle()` method on its own. The full queue side, including retries and rate limits, is in my [Laravel queues guide](/blog/laravel-queues-background-jobs-guide).

## Running Laravel tests in CI

Tests only protect you if they run on every change. Here's a GitHub Actions workflow at `.github/workflows/tests.yml`:

```yaml
name: tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'
          extensions: mbstring, pdo_sqlite
          coverage: none

      - name: Install dependencies
        run: composer install --no-interaction --prefer-dist --no-progress

      - name: Prepare environment
        run: |
          cp .env.example .env
          php artisan key:generate

      - name: Run tests
        run: php artisan test --parallel
```

`--parallel` needs `brianium/paratest` as a dev dependency (`composer require brianium/paratest --dev`). Laravel creates a separate test database for each process. For coverage, switch `coverage: none` to `pcov` and run `php artisan test --coverage --min=80` to fail the build below a threshold. Both options are described in the [Laravel testing docs](https://laravel.com/docs/13.x/testing). Use `php artisan test --profile` to find your ten slowest tests.

Protect the `main` branch so a pull request can't merge while the `tests` job is red.

## FAQ

### Should I use Pest or PHPUnit for Laravel?

For a new project, Pest is the usual choice: less boilerplate, datasets and a readable `expect()` API, all running on PHPUnit underneath. Keep PHPUnit if your team already knows it or you have a large existing suite. Both get the same Laravel testing helpers.

### How do I test authenticated routes in Laravel?

Call `Sanctum::actingAs($user, ['ability'])` before the request, or `$this->actingAs($user)` for session-based routes. Then use `getJson()` or `postJson()` and assert the status. Add a guest test that expects `401` so you know the route is actually protected.

### What is the difference between feature tests and unit tests in Laravel?

Feature tests boot the framework and send HTTP requests through routes, middleware, validation and the database. Unit tests check a single class in isolation without booting Laravel. For an API, most of your value comes from feature tests.

### Should tests use SQLite or the production database?

In-memory SQLite is the fastest and fine for most CRUD APIs. If you use engine-specific features such as JSON queries, full-text search or strict collations, run tests against MySQL or PostgreSQL in CI so they catch the same errors production would.

### How do I create test data in Laravel?

Use model factories with states (`User::factory()->admin()->create()`) and relationships (`Project::factory()->for($user)`). Create only the rows each test needs, and let `RefreshDatabase` clean up afterwards.

A tested API is one you can change on a Friday without worrying. Want a Laravel backend with a test suite and CI set up from day one? [Hire me](/hire) and let's talk about your project.
