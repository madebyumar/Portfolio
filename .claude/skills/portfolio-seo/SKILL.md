---
name: portfolio-seo
description: Audit and improve SEO for this Next.js 16 (App Router) portfolio — metadata, Open Graph/Twitter cards, canonical URLs, JSON-LD structured data, sitemap, robots, RSS, Core Web Vitals and on-page content. Use when the user asks about SEO, search ranking, Google indexing, meta tags, OG images/social previews, structured data/schema, sitemap or robots, or when adding a new public page, blog post or project route.
---

# SEO for the nextjs-portfolio

Next.js 16 App Router site. Content (blogs, projects) comes from Supabase via `lib/data/portfolio`.
Always use the Metadata API — never hand-write `<meta>` tags in `<head>`.

## Where things live

| Concern | File |
|---|---|
| Site URL (absolute URLs, metadataBase) | `lib/env.ts` → `getSiteUrl()` (reads `NEXT_PUBLIC_SITE_URL`) |
| Global title/description/keywords | `lib/seo/keywords.ts` → `SEO_TITLE`, `SEO_DESCRIPTION`, `SEO_KEYWORDS` |
| Root metadata, title template `%s — Umar Shoaib` | `app/layout.tsx` |
| Sitemap | `app/sitemap.ts` |
| Robots (disallows `/admin`, `/api`) | `app/robots.ts` |
| RSS | `app/rss.xml` |
| Per-page metadata | `app/{blog,hire,privacy,terms}/page.tsx`, `app/blog/[slug]/page.tsx`, `app/project/[slug]/page.tsx` |

## Workflow

1. **Audit first.** Read the files above for the route(s) in scope and report gaps before editing. Use the checklist below.
2. **Fix in the right layer.** Site-wide defaults → `app/layout.tsx` / `lib/seo/`. Route-specific → that route's `metadata` or `generateMetadata`. Shared builders (JSON-LD, OG helpers) → new files in `lib/seo/`.
3. **Verify.** Run `npm run build` (catches metadata type errors), then `npm run start` and check:
   - `curl -s localhost:3000/<route> | grep -iE '<title|name="description"|rel="canonical"|og:|twitter:|ld\+json'`
   - `/sitemap.xml`, `/robots.txt`, `/rss.xml` return valid output.
   - Suggest Google Rich Results Test / opengraph.xyz on the deployed URL for final checks.

## Checklist

### Every public page
- Unique `title` (≈50–60 chars; the template appends the name — don't repeat it) and `description` (≈140–160 chars).
- `alternates.canonical` set to the route's own path (relative is fine — `metadataBase` resolves it). **Don't inherit `/` from the root layout on subpages** — that tells Google every page is the homepage.
- `openGraph` (title, description, url, type, images) and `twitter` overrides where the page differs from the defaults. Note: a child's `openGraph` object *replaces* the parent's, so re-include `siteName`, `locale`, `images`.
- Exactly one `<h1>`; logical heading order; descriptive link text; `alt` on every meaningful image (`next/image`).
- Private/utility pages (`/admin`, previews, not-found) → `robots: { index: false }`.

### Dynamic routes (`blog/[slug]`, `project/[slug]`)
- `generateMetadata({ params })` pulling title/excerpt/cover from the data layer; `await params` (Next 16 params are async).
- Blogs: `openGraph.type: 'article'` with `publishedTime`, `modifiedTime`, `authors`, `tags`.
- Call `notFound()` for unknown slugs so they return 404, not a thin 200 page.
- Use the same cached data fetch in `generateMetadata` and the page (React `cache()`) to avoid double queries.

### Social preview images
- Prefer file-based `opengraph-image.tsx` (using `ImageResponse` from `next/og`, 1200×630) at `app/` and in `app/blog/[slug]/`, `app/project/[slug]/` — Next wires up the og/twitter image tags automatically.
- Otherwise point `openGraph.images` to an absolute or metadataBase-relative 1200×630 image.

### Structured data (JSON-LD)
Render as `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />` inside the page component.
- Home: `Person` (name, url, jobTitle, image, `sameAs` → GitHub/LinkedIn/X) + `WebSite`.
- Blog post: `BlogPosting` (headline, description, image, datePublished, dateModified, author → Person, mainEntityOfPage).
- Project: `CreativeWork` or `SoftwareApplication`.
- `/hire`: `ProfessionalService` or `Person` with `makesOffer` if services/pricing are listed.
- Nested pages: `BreadcrumbList`.
Keep builders in `lib/seo/jsonld.ts`; only include fields backed by real data.

### Sitemap / robots / RSS
- `lastModified` should come from the record's `updated_at`/`published_at`, not `new Date()` — always-"now" dates teach Google to ignore the field.
- Include every indexable static route (`/privacy`, `/terms` if intended) and exclude drafts/unpublished items.
- Keep `robots.ts` disallow list in sync with private routes; confirm `NEXT_PUBLIC_SITE_URL` is set in production (Vercel/Netlify) so absolute URLs aren't localhost.
- Link RSS via `alternates.types: { 'application/rss+xml': '/rss.xml' }` in the root metadata.

### Performance (Core Web Vitals = ranking signal)
- `next/image` with `sizes` and `priority` only on the LCP image; `next/font` with `display: 'swap'` (already used).
- Load third-party/analytics scripts with `next/script` `strategy="afterInteractive"` or `lazyOnload`; keep them out of the critical path.
- Watch layout shift from animation effects, the consent banner and chat widget (reserve space / fixed positioning).
- Avoid client-only rendering of primary content — crawlers should get the text in the server HTML.

### Content
- Keyword intent lives in `lib/seo/keywords.ts`; work target phrases naturally into H1, first paragraph and headings — no keyword stuffing.
- Internal links: home → featured projects/posts, posts → related posts/projects, every page → `/hire`.

## Reporting
Summarize findings as: **Fixed** (with file links), **Recommended** (not done, with reason), **Needs user input** (e.g. social profile URLs, production domain, OG artwork).
