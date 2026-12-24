-- Public site extras: case-study media, testimonial photos/ratings and newsletter subscribers.
-- Safe to run more than once. Run it in the Supabase SQL editor.

-- ── Case studies ─────────────────────────────────────────────────────────────
alter table public.projects add column if not exists gallery text[] not null default '{}';
alter table public.projects add column if not exists before_img text;
alter table public.projects add column if not exists video_url text;
alter table public.projects add column if not exists metrics jsonb not null default '[]'::jsonb;

-- ── Testimonials ─────────────────────────────────────────────────────────────
alter table public.testimonials add column if not exists photo_url text;
alter table public.testimonials add column if not exists rating smallint;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'testimonials_rating_range') then
    alter table public.testimonials
      add constraint testimonials_rating_range check (rating is null or rating between 1 and 5);
  end if;
end $$;

-- ── Newsletter ───────────────────────────────────────────────────────────────
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text,
  created_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_key unique (email),
  constraint newsletter_subscribers_email_len check (char_length(email) <= 254)
);

alter table public.newsletter_subscribers enable row level security;

-- Anyone may subscribe (insert only); nobody anonymous can read the list.
drop policy if exists "newsletter public insert" on public.newsletter_subscribers;
create policy "newsletter public insert" on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (char_length(email) <= 254);

-- Admins (listed in admin_users, or any signed-in user while that table is empty) can read and delete.
drop policy if exists "newsletter admin read" on public.newsletter_subscribers;
create policy "newsletter admin read" on public.newsletter_subscribers
  for select to authenticated
  using (
    exists (select 1 from public.admin_users a where lower(a.email) = lower(auth.jwt() ->> 'email'))
    or not exists (select 1 from public.admin_users)
  );

drop policy if exists "newsletter admin delete" on public.newsletter_subscribers;
create policy "newsletter admin delete" on public.newsletter_subscribers
  for delete to authenticated
  using (
    exists (select 1 from public.admin_users a where lower(a.email) = lower(auth.jwt() ->> 'email'))
    or not exists (select 1 from public.admin_users)
  );
