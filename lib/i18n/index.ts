import { SERVICES, getService, type ServiceDef } from '@/lib/services'
import { LOCALES, UI, type Locale } from './locales'
import { SERVICES_AR } from './services-ar'
import { SERVICES_DE } from './services-de'
import { SERVICES_FR } from './services-fr'
import { SERVICES_ES } from './services-es'
import type { LocalizedServices } from './types'

export { LOCALES, UI, isLocale, fill, type Locale } from './locales'

const CONTENT: Record<Locale, LocalizedServices> = {
  ar: SERVICES_AR,
  de: SERVICES_DE,
  fr: SERVICES_FR,
  es: SERVICES_ES,
}

/** The English service with every visible field swapped for the translation. */
export function getLocalizedService(locale: Locale, slug: string): ServiceDef | undefined {
  const base = getService(slug)
  const t = CONTENT[locale][slug]
  if (!base || !t) return undefined
  const ui = UI[locale]
  return {
    ...base,
    name: t.name,
    metaTitle: t.metaTitle,
    metaDescription: t.metaDescription,
    h1: t.h1,
    summary: t.summary,
    intro: t.intro,
    whoFor: t.whoFor,
    includes: t.includes,
    primaryKeyword: t.keywords[0],
    keywords: t.keywords,
    // Service FAQ plus the region and language answers shared by every page in this locale.
    faq: [...t.faq, ...ui.hubFaqItems.slice(1, 3)],
  }
}

export function localizedServices(locale: Locale): ServiceDef[] {
  return SERVICES.map((s) => getLocalizedService(locale, s.slug)).filter((s): s is ServiceDef => Boolean(s))
}

/** Path of a service page (or the hub when slug is omitted) in a language; 'en' has no prefix. */
export function servicePath(locale: Locale | 'en', slug?: string): string {
  const tail = slug ? `/services/${slug}` : '/services'
  return locale === 'en' ? tail : `/${locale}${tail}`
}

/** hreflang map for Next metadata `alternates.languages` and the sitemap. */
export function serviceLanguages(slug?: string): Record<string, string> {
  const map: Record<string, string> = { en: servicePath('en', slug) }
  for (const l of LOCALES) map[l] = servicePath(l, slug)
  map['x-default'] = servicePath('en', slug)
  return map
}
