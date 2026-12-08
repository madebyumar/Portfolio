---
slug: spatie-laravel-permission-tutorial
title: "Spatie laravel-permission Tutorial: Roles and Permissions Step by Step"
category: Laravel · Security
date: December 7, 2026
excerpt: "A hands-on Spatie laravel-permission tutorial: install, seed roles and permissions, assign them to users, protect routes and Blade, use teams and wildcards, and test it all."
tags: Laravel, Spatie, Permissions, Authorization, RBAC
meta_title: "Spatie laravel-permission Tutorial: Roles Step by Step"
meta_description: "Spatie laravel permission tutorial: install, seed roles and permissions, assign roles to users, add route middleware, teams, wildcards, caching and Pest tests."
cover_img: /images/blog/spatie-laravel-permission-tutorial.svg
---
This Spatie laravel-permission tutorial takes you from `composer require` to tested, production-ready roles and permissions in a Laravel 12/13 app. You will install the package, seed roles and permissions, assign them to users, protect routes and Blade views, turn on teams and wildcard permissions, and write tests that prove the rules hold. One rule runs through the whole guide: **assign roles to users, but check permissions in code.**

If you want the concepts first (what RBAC is, when Gates are enough, and how policies handle ownership), read [Laravel RBAC step by step](/blog/laravel-role-based-access-control). This post is the hands-on package guide.

The example is a small invoicing app with three roles: `accountant`, `manager` and `admin`.

## Spatie laravel-permission tutorial step 1: install and migrate

The current major versions of the package need PHP 8.3+ and Laravel 12 or newer (see the [upgrade guide](https://spatie.be/docs/laravel-permission/v8/upgrading)). Install it and publish the config and migration:

```bash
composer require spatie/laravel-permission
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
```

**Stop before migrating.** Two settings in `config/permission.php` change the table structure and are much easier to turn on now than later:

```php
// config/permission.php
'teams' => false,                      // true if one user can have different roles per team/tenant
'enable_wildcard_permission' => false, // true if you want "invoices.*" style permissions
```

Also note:

- On MySQL 8+ you may hit error 1071 ("Specified key was too long"). If so, shorten the indexed string columns in the published migration.
- If `CACHE_STORE=database`, create Laravel's cache table first (`php artisan make:cache-table`). The package caches permissions and fails without it.

Then clear the cached config (the migration reads it) and migrate:

```bash
php artisan optimize:clear
php artisan migrate
```

You now have `roles`, `permissions`, `model_has_roles`, `model_has_permissions` and `role_has_permissions`. Add the trait to the user model:

```php
// app/Models/User.php
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, HasRoles, Notifiable;
}
```

`HasRoles` also includes `HasPermissions`, so the user gets both role and direct-permission methods.

## Create roles and permissions

### Name permissions after actions

Pick a naming convention and stick to it. I use `resource.action`, which also lines up with wildcard permissions later:

```text
invoices.view   invoices.create   invoices.update   invoices.approve   invoices.delete
reports.view    users.manage
```

To avoid typos, keep the names in a backed enum. Current versions of the package accept enums in most methods, but using `->value` works in every version:

```php
// app/Enums/Permission.php
namespace App\Enums;

enum Permission: string
{
    case ViewInvoices = 'invoices.view';
    case CreateInvoices = 'invoices.create';
    case UpdateInvoices = 'invoices.update';
    case ApproveInvoices = 'invoices.approve';
    case DeleteInvoices = 'invoices.delete';
    case ViewReports = 'reports.view';
    case ManageUsers = 'users.manage';
}
```

### Write a Laravel permission seeder

A seeder is the right home for roles and permissions: every environment (local, CI, staging, production) gets the same set, and re-running it is safe.

```php
// database/seeders/RolesAndPermissionsSeeder.php
namespace Database\Seeders;

use App\Enums\Permission as P;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (P::cases() as $permission) {
            Permission::findOrCreate($permission->value, 'web');
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Role::findOrCreate('accountant', 'web')->syncPermissions([
            P::ViewInvoices->value,
            P::CreateInvoices->value,
            P::UpdateInvoices->value,
        ]);

        Role::findOrCreate('manager', 'web')->syncPermissions([
            P::ViewInvoices->value,
            P::ApproveInvoices->value,
            P::DeleteInvoices->value,
            P::ViewReports->value,
        ]);

        Role::findOrCreate('admin', 'web'); // gets everything via Gate::before below
    }
}
```

`findOrCreate` and `syncPermissions` make the seeder idempotent, so you can run it on every deploy:

```bash
php artisan db:seed --class=RolesAndPermissionsSeeder --force
```

The cache is reset both before and after creating permissions. That matters when seeders run with `WithoutModelEvents`, because the automatic cache refresh doesn't fire then.

For quick one-off changes there are also Artisan commands:

```bash
php artisan permission:create-permission "reports.export"
php artisan permission:create-role auditor web "invoices.view|reports.view"
php artisan permission:show
```

Changes made with these commands are lost on a fresh database, though, so copy them into the seeder afterwards.

## Assign roles to users

The everyday API for assigning roles to users in Laravel:

```php
$user->assignRole('accountant');                 // add a role
$user->assignRole(['accountant', 'manager']);    // add several
$user->syncRoles(['manager']);                   // replace all roles
$user->removeRole('accountant');

$user->givePermissionTo('reports.view');         // direct permission (use sparingly)
$user->revokePermissionTo('reports.view');
```

And the checks:

```php
$user->can('invoices.approve');          // preferred: through Laravel's Gate
$user->hasPermissionTo('invoices.approve');
$user->hasRole('manager');               // role check: keep these rare
$user->hasAnyRole(['manager', 'admin']);
$user->getAllPermissions()->pluck('name'); // via roles + direct
```

The package also adds query scopes, which are handy for admin screens and notifications:

```php
$approvers = User::permission('invoices.approve')->get();
$managers  = User::role('manager')->get();
$others    = User::withoutRole('admin')->paginate(20);
```

### Add a super-admin

Don't attach every permission to `admin` and then forget new ones. Grant it everything in one place:

```php
// app/Providers/AppServiceProvider.php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

public function boot(): void
{
    Gate::before(fn (User $user, string $ability) => $user->hasRole('admin') ? true : null);
}
```

Return `null` (not `false`) so everyone else falls through to normal checks. This only works if your code checks abilities through the Gate (`can()`, `@can`, policies, `authorize()`). A direct `hasPermissionTo()` call skips it, which is one more reason to prefer `can()`.

## Protect routes and Blade

### Laravel permission middleware

Register the aliases in `bootstrap/app.php`:

```php
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;

->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'role' => RoleMiddleware::class,
        'permission' => PermissionMiddleware::class,
        'role_or_permission' => RoleOrPermissionMiddleware::class,
    ]);
})
```

Use them on routes. `|` means "any of":

```php
Route::middleware(['auth', 'permission:invoices.view'])->group(function () {
    Route::get('/invoices', [InvoiceController::class, 'index']);
    Route::post('/invoices/{invoice}/approve', [InvoiceController::class, 'approve'])
        ->middleware('permission:invoices.approve');
});

Route::middleware(['auth', 'role:admin|manager'])->get('/reports', ReportController::class);
```

The static `using()` helpers avoid magic strings and work well with enums:

```php
Route::get('/users', [UserController::class, 'index'])
    ->middleware(['auth', PermissionMiddleware::using(\App\Enums\Permission::ManageUsers->value)]);
```

Users without the permission get a `403`. For an API guarded by Sanctum, the same middleware works on `auth:sanctum` routes. If your roles are tied to a specific guard, pass it as the last argument (`permission:invoices.view,api`). Setting up the token side is covered in [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication).

### Combine with policies for ownership

Middleware answers "can accountants update invoices?" A policy answers "can *this* accountant update *this* invoice?":

```php
// app/Policies/InvoicePolicy.php
public function update(User $user, Invoice $invoice): bool
{
    return $user->can('invoices.update')
        && ($invoice->created_by === $user->id || $user->can('invoices.approve'));
}
```

```php
// In the controller
Gate::authorize('update', $invoice);
```

### Blade directives

```blade
@can('invoices.approve')
    <button type="submit">Approve</button>
@endcan

@hasanyrole('manager|admin')
    <a href="/reports">Reports</a>
@endhasanyrole
```

The [package docs](https://spatie.be/docs/laravel-permission/v8/basic-usage/blade-directives) recommend permission directives (`@can`, `@canany`) over role directives, for the same reason as in PHP code. And hiding a button is not security: the route or policy must enforce the rule too.

## Teams and wildcard permissions

### Teams (multi-tenant roles)

Turn teams on when one user can be a `manager` in Company A and only an `accountant` in Company B. With `'teams' => true` set before migrating, every role assignment is scoped to a team ID, and you tell the package which team is active on each request:

```php
// app/Http/Middleware/SetPermissionsTeam.php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetPermissionsTeam
{
    public function handle(Request $request, Closure $next)
    {
        if ($user = $request->user()) {
            setPermissionsTeamId($user->current_team_id);
        }

        return $next($request);
    }
}
```

It has to run before route model binding, or you will get strange 404s:

```php
// bootstrap/app.php
use App\Http\Middleware\SetPermissionsTeam;
use Illuminate\Routing\Middleware\SubstituteBindings;

->withMiddleware(function (Middleware $middleware) {
    $middleware->web(append: [SetPermissionsTeam::class]);
    $middleware->prependToPriorityList(before: SubstituteBindings::class, prepend: SetPermissionsTeam::class);
})
```

If you switch teams in the middle of a request (for example in a queued job that loops over tenants), clear the loaded relations: `$user->unsetRelation('roles')->unsetRelation('permissions');`. Already in production without teams? The package has a `permission:setup-teams` command to add the columns, but test it on a copy of your data first. The [teams documentation](https://spatie.be/docs/laravel-permission/v8/basic-usage/teams-permissions) covers global roles and super-admins across teams.

### Wildcard permissions

With `'enable_wildcard_permission' => true`, a permission name is split on `.` into parts, `*` matches any value in a part, and `,` lists several values:

```php
Permission::findOrCreate('invoices.*');
Permission::findOrCreate('invoices.view');

$manager->givePermissionTo('invoices.*');
$manager->can('invoices.view');    // true

$auditor->givePermissionTo('invoices,reports.view');
$auditor->can('reports.view');     // true
```

Wildcards must exist as permission records, like any other permission. They also make "who can do X?" harder to answer at a glance. I only turn them on when the permission list gets truly large.

## How the permission cache works

The package caches all roles and permissions for 24 hours by default (`cache.expiration_time` in the config). Role and permission methods such as `givePermissionTo()`, `syncPermissions()`, creating a role or deleting a permission reset that cache automatically. Assigning roles to a user doesn't need a reset, because user assignments aren't in the global cache.

You must reset the cache manually when you change the tables **outside** the package API: raw SQL, `Permission::insert()` for bulk loads, or a database restore:

```bash
php artisan permission:cache-reset
```

Add that line to your deploy script after `db:seed` and you won't run into "I added the permission but it still says 403" problems. The [cache docs](https://spatie.be/docs/laravel-permission/v8/advanced-usage/cache) also explain how to point the package at a specific cache store.

## Testing authorization

Authorization bugs are security bugs, so test both the allowed and the denied path. With Pest (the default in current Laravel starter kits):

```php
// tests/Feature/InvoiceAuthorizationTest.php
use App\Models\Invoice;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Spatie\Permission\PermissionRegistrar;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    app(PermissionRegistrar::class)->forgetCachedPermissions();
});

it('lets a manager approve an invoice', function () {
    $manager = User::factory()->create()->assignRole('manager');
    $invoice = Invoice::factory()->create();

    $this->actingAs($manager)
        ->post("/invoices/{$invoice->id}/approve")
        ->assertRedirect();
});

it('forbids an accountant from approving', function () {
    $accountant = User::factory()->create()->assignRole('accountant');
    $invoice = Invoice::factory()->create();

    $this->actingAs($accountant)
        ->post("/invoices/{$invoice->id}/approve")
        ->assertForbidden();
});

it('gives admins everything through Gate::before', function () {
    $admin = User::factory()->create()->assignRole('admin');

    expect($admin->can('users.manage'))->toBeTrue();
});
```

Make sure `tests/Pest.php` applies `RefreshDatabase` to feature tests. Two tips from the [testing docs](https://spatie.be/docs/laravel-permission/v8/advanced-usage/testing): reset the permission cache *after* seeding, not before, and set the cache store to `array` in `phpunit.xml` so cached permissions don't leak between tests.

For a full API, the same tests run against `auth:sanctum` routes with `Sanctum::actingAs($user)`. The patterns in [Laravel REST API best practices](/blog/laravel-rest-api-best-practices) keep those error responses consistent.

## FAQ

### Should I use Spatie or build custom RBAC?

For two or three fixed roles, a `role` column plus Laravel Gates is simpler and needs no package. Once admins need to manage roles without a deploy, users can hold several roles, or you need per-team roles, Spatie laravel-permission saves you from rebuilding tables, caching, middleware and Blade directives yourself. A custom version is only worth it if your rules don't fit "users → roles → permissions" at all.

### How do I cache permissions in Spatie laravel-permission?

You don't need to do anything. The package caches roles and permissions for 24 hours and refreshes the cache automatically when you change them through its own methods. Run `php artisan permission:cache-reset` (or call `forgetCachedPermissions()`) after raw SQL, bulk inserts or a database restore.

### How do I seed roles and permissions?

Create a dedicated seeder that resets the cache, creates permissions with `Permission::findOrCreate()`, then creates roles with `Role::findOrCreate()->syncPermissions([...])`. Because it is idempotent, you can run it on every deploy with `php artisan db:seed --class=RolesAndPermissionsSeeder --force`.

### Should I check roles or permissions in my code?

Permissions. Assign roles to users, but check `can('invoices.approve')` in routes, policies and Blade. When the business adds a new role, you only edit the seeder, not every `if` statement that mentions role names.

### Does Spatie laravel-permission work with Sanctum APIs?

Yes. Put the `permission:` or `role:` middleware on `auth:sanctum` routes and return `getAllPermissions()` from your `/me` endpoint so the frontend can toggle UI. If you also use token abilities, check both: the user's permission and the token's ability.

Need an admin panel, multi-tenant SaaS or API with permissions that hold up in review? [Hire me](/hire) and I'll design the roles, write the seeders and tests, and wire it into your Laravel app.
