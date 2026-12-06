---
slug: laravel-role-based-access-control
title: "Laravel RBAC: Role-Based Access Control Step by Step"
category: Laravel · Security
date: April 30, 2026
excerpt: Implement role-based access control (RBAC) in Laravel with spatie/laravel-permission — roles, permissions, middleware, policies, a super-admin, API tokens and tests.
tags: Laravel, RBAC, Security, Authorization, Spatie
meta_title: "Laravel RBAC: Role-Based Access Control Step by Step"
meta_description: Laravel RBAC tutorial: roles and permissions with spatie/laravel-permission, route middleware, policies, a super-admin and tests.
cover_img: /images/blog/laravel-role-based-access-control.svg
---
Every multi-user app eventually needs rules like "editors can publish, authors can only edit their own drafts, admins can do everything." That's **role-based access control (RBAC)**. This guide implements RBAC in Laravel 11/12 the way I do it in client projects: with `spatie/laravel-permission`, route middleware, policies, a super-admin and tests.

## RBAC in one minute

- A **permission** is a single action: `posts.publish`, `invoices.view`.
- A **role** is a named bundle of permissions: `editor`, `accountant`, `admin`.
- **Users get roles** (and occasionally direct permissions).
- Your code checks **permissions, not roles**. `can('posts.publish')` survives a reorganization; `hasRole('editor')` doesn't.

That last rule is the one most Laravel RBAC tutorials skip, and the one that saves you the most refactoring later.

## Option A: Laravel's built-in Gates (no package)

For two or three fixed roles, a `role` column and Gates are enough:

```php
// app/Providers/AppServiceProvider.php
use Illuminate\Support\Facades\Gate;

public function boot(): void
{
    Gate::define('publish-posts', fn (User $user) => in_array($user->role, ['editor', 'admin']));
    Gate::define('manage-users', fn (User $user) => $user->role === 'admin');
}
```

Check with `Gate::allows('publish-posts')`, `$user->can('publish-posts')` or `@can('publish-posts')` in Blade. Once admins need to create roles or change permissions without a deploy, move to a database-driven setup.

## Option B: spatie/laravel-permission (recommended)

### Install

```bash
composer require spatie/laravel-permission
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
php artisan migrate
```

This creates the `roles`, `permissions` and pivot tables. Add the trait to your user model:

```php
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasRoles;
}
```

### Seed roles and permissions

Keep them in a seeder so every environment matches:

```php
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'posts.view', 'posts.create', 'posts.update', 'posts.publish', 'posts.delete',
            'users.manage', 'invoices.view',
        ];

        foreach ($permissions as $name) {
            Permission::findOrCreate($name);
        }

        Role::findOrCreate('author')->syncPermissions(['posts.view', 'posts.create', 'posts.update']);
        Role::findOrCreate('editor')->syncPermissions([
            'posts.view', 'posts.create', 'posts.update', 'posts.publish', 'posts.delete',
        ]);
        Role::findOrCreate('admin'); // gets everything via Gate::before below
    }
}
```

Assign roles to users:

```php
$user->assignRole('editor');
$user->syncRoles(['author']);     // replace all roles
$user->hasRole('editor');         // role check (use sparingly)
$user->can('posts.publish');      // permission check (preferred)
```

### Add a super-admin

Instead of giving `admin` every permission (and forgetting new ones), grant it everything in one place:

```php
// AppServiceProvider::boot()
Gate::before(fn (User $user, string $ability) => $user->hasRole('admin') ? true : null);
```

Returning `null` (not `false`) lets normal checks continue for everyone else.

## Protect routes with middleware

Register the package's middleware aliases in `bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
        'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
        'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
    ]);
})
```

Then use them on routes:

```php
Route::middleware(['auth', 'permission:posts.publish'])
    ->post('/posts/{post}/publish', [PostController::class, 'publish']);

Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::resource('users', UserController::class);
});
```

## Combine permissions with policies for ownership rules

RBAC answers "can editors update posts?" Policies answer "can *this* author update *this* post?" Use both:

```php
class PostPolicy
{
    public function update(User $user, Post $post): bool
    {
        if ($user->can('posts.publish')) {
            return true; // editors can edit any post
        }

        return $user->can('posts.update') && $post->user_id === $user->id;
    }
}
```

In the controller: `$this->authorize('update', $post);` — or `Gate::authorize('update', $post)` in Laravel 11+ controllers that don't use the `AuthorizesRequests` trait. Failures return `403` automatically.

## Show and hide UI by permission

```blade
@can('posts.publish')
    <button>Publish</button>
@endcan
```

For SPAs and mobile apps, return the user's permissions from your `/me` endpoint (`$user->getAllPermissions()->pluck('name')`) and use them to toggle UI. **Always enforce on the server too** — hiding a button is not security.

## RBAC for APIs

Protect API routes the same way with `auth:sanctum` plus the `permission:` middleware. If you also issue scoped tokens, check both: the user must have the permission, and the token must have the ability (`$request->user()->tokenCan('posts:write')`). More on API design in [Laravel REST API best practices](/blog/laravel-rest-api-best-practices).

## Test your access rules

Authorization bugs are security bugs, so test both the allowed and the denied path:

```php
public function test_author_cannot_publish(): void
{
    $this->seed(RolesAndPermissionsSeeder::class);
    $author = User::factory()->create()->assignRole('author');
    $post = Post::factory()->for($author)->create();

    $this->actingAs($author)
        ->post("/posts/{$post->id}/publish")
        ->assertForbidden();
}

public function test_editor_can_publish(): void
{
    $this->seed(RolesAndPermissionsSeeder::class);
    $editor = User::factory()->create()->assignRole('editor');
    $post = Post::factory()->create();

    $this->actingAs($editor)
        ->post("/posts/{$post->id}/publish")
        ->assertRedirect();
}
```

## Common Laravel RBAC mistakes

- **Checking roles in code** instead of permissions — every new role means editing `if` statements.
- **Forgetting the permission cache.** Spatie caches permissions; run `php artisan permission:cache-reset` after changing them outside the package's own methods (for example in raw SQL or deploy scripts).
- **Only hiding UI** without protecting the route or policy.
- **No ownership checks** — a permission like `posts.update` should usually be combined with a policy.
- **Multi-tenant apps without scoping.** If one user has different roles in different teams, enable the package's teams feature instead of inventing your own.

## Frequently asked questions

### What is RBAC in Laravel?

Role-based access control: users are assigned roles, roles carry permissions, and the app checks permissions before allowing an action. Laravel provides Gates and Policies natively; `spatie/laravel-permission` adds database-driven roles and permissions.

### Do I need a package for roles and permissions in Laravel?

Not for a couple of fixed roles — Gates and a `role` column work. Use `spatie/laravel-permission` once roles change over time, admins manage them, or users can hold multiple roles.

### What's the difference between Gates, Policies and roles?

Gates are single authorization checks, Policies group checks around a model (including ownership), and roles/permissions decide which users pass those checks. A solid setup uses all three together.

Need a secure admin panel or multi-role SaaS built in Laravel? [Work with me](/hire).
