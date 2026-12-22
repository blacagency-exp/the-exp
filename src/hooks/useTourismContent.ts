import { useEffect, useState } from "react"
import { client, urlFor } from "../sanity/lib/client"
import {
  DEFAULT_PACKAGES,
  DEFAULT_SETTINGS,
  type AddOn,
  type Faq,
  type TourPackage,
  type TourismSettings,
} from "../data/tourism"
import { DEFAULT_RATES } from "../utils/tourismPricing"

// Merge rule (the server applies the same one for slugs and days):
// built-in packages are the defaults. A Sanity `tourPackage` with the same slug overrides the
// fields it fills in, `active: false` hides a package, and a new slug adds one. Empty Sanity
// fields never blank out a default.

/* eslint-disable @typescript-eslint/no-explicit-any */
const PACKAGES_QUERY = `*[_type == "tourPackage"]{
  "slug": slug.current, title, days, active, order, tagline, intro,
  image, "imageAlt": image.alt, highlights,
  itinerary[]{ title, items }, inclusions, notices, seoTitle, seoDescription
}`

const SETTINGS_QUERY = `*[_type == "tourismSettings"][0]{
  soloRatePerDay, groupRatePerPersonPerDay, inclusions, exclusions, notices,
  addOns[]{ key, description }, faqs[]{ question, answer }
}`

const nonEmpty = <T,>(list: T[] | null | undefined): list is T[] => Array.isArray(list) && list.length > 0
const positive = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0

function mergePackages(docs: any[] | null): { packages: TourPackage[]; order: Map<string, number | undefined> } {
  const bySlug = new Map<string, TourPackage>(DEFAULT_PACKAGES.map((p) => [p.slug, p]))
  const hidden = new Set<string>()
  const order = new Map<string, number | undefined>()

  for (const doc of docs || []) {
    if (!doc?.slug) continue
    if (doc.active === false) {
      hidden.add(doc.slug)
      continue
    }
    const base = bySlug.get(doc.slug)
    const itinerary = (doc.itinerary || [])
      .filter((d: any) => d?.title && nonEmpty(d.items))
      .map((d: any) => ({ title: d.title, items: d.items.filter(Boolean) }))
    const merged: TourPackage = {
      slug: doc.slug,
      title: doc.title || base?.title || "",
      days: positive(doc.days) ? Math.floor(doc.days) : base?.days || 0,
      tagline: doc.tagline || base?.tagline || "",
      intro: doc.intro || base?.intro || "",
      image: doc.image ? urlFor(doc.image).width(1600).auto("format").url() : base?.image || "",
      imageAlt: doc.imageAlt || base?.imageAlt || doc.title || "",
      highlights: nonEmpty(doc.highlights) ? doc.highlights : base?.highlights || [],
      itinerary: itinerary.length ? itinerary : base?.itinerary || [],
      inclusions: nonEmpty(doc.inclusions) ? doc.inclusions : base?.inclusions,
      notices: nonEmpty(doc.notices) ? doc.notices : base?.notices,
      seoTitle: doc.seoTitle || base?.seoTitle,
      seoDescription: doc.seoDescription || base?.seoDescription,
    }
    if (merged.title && merged.days > 0) bySlug.set(doc.slug, merged)
    order.set(doc.slug, positive(doc.order) || doc.order === 0 ? doc.order : undefined)
  }

  hidden.forEach((slug) => bySlug.delete(slug))
  const packages = [...bySlug.values()].sort((a, b) => {
    const oa = order.get(a.slug)
    const ob = order.get(b.slug)
    if (oa !== undefined && ob !== undefined && oa !== ob) return oa - ob
    if (oa !== undefined && ob === undefined) return -1
    if (oa === undefined && ob !== undefined) return 1
    return a.days - b.days
  })
  return { packages, order }
}

function mergeSettings(doc: any | null): TourismSettings {
  if (!doc) return DEFAULT_SETTINGS
  const addOns: AddOn[] = DEFAULT_SETTINGS.addOns.map((addOn) => {
    const override = (doc.addOns || []).find((a: any) => a?.key === addOn.key)
    return override?.description ? { ...addOn, description: override.description } : addOn
  })
  const faqs: Faq[] = nonEmpty(doc.faqs)
    ? doc.faqs.filter((f: any) => f?.question && f?.answer)
    : DEFAULT_SETTINGS.faqs
  return {
    rates: {
      soloRatePerDay: positive(doc.soloRatePerDay) ? doc.soloRatePerDay : DEFAULT_RATES.soloRatePerDay,
      groupRatePerPersonPerDay: positive(doc.groupRatePerPersonPerDay)
        ? doc.groupRatePerPersonPerDay
        : DEFAULT_RATES.groupRatePerPersonPerDay,
    },
    inclusions: nonEmpty(doc.inclusions) ? doc.inclusions : DEFAULT_SETTINGS.inclusions,
    exclusions: nonEmpty(doc.exclusions) ? doc.exclusions : DEFAULT_SETTINGS.exclusions,
    notices: nonEmpty(doc.notices) ? doc.notices : DEFAULT_SETTINGS.notices,
    addOns,
    faqs: faqs.length ? faqs : DEFAULT_SETTINGS.faqs,
  }
}

export interface TourismContent {
  packages: TourPackage[]
  settings: TourismSettings
  /** "loading" until Sanity has answered (or failed). Defaults are usable the whole time. */
  status: "loading" | "ready"
  getPackage: (slug: string | undefined) => TourPackage | undefined
}

// One request shared by every page that mounts the hook.
let cached: Promise<{ packages: TourPackage[]; settings: TourismSettings }> | null = null
function load() {
  if (!cached) {
    cached = Promise.all([client.fetch(PACKAGES_QUERY), client.fetch(SETTINGS_QUERY)])
      .then(([docs, settingsDoc]) => ({ packages: mergePackages(docs).packages, settings: mergeSettings(settingsDoc) }))
      .catch((error) => {
        console.warn("Tourism: using built-in content (Sanity unavailable)", error)
        return { packages: mergePackages(null).packages, settings: DEFAULT_SETTINGS }
      })
  }
  return cached
}

export function useTourismContent(): TourismContent {
  const [state, setState] = useState<{ packages: TourPackage[]; settings: TourismSettings; status: "loading" | "ready" }>({
    packages: mergePackages(null).packages,
    settings: DEFAULT_SETTINGS,
    status: "loading",
  })

  useEffect(() => {
    let alive = true
    load().then((data) => alive && setState({ ...data, status: "ready" }))
    return () => {
      alive = false
    }
  }, [])

  return {
    ...state,
    getPackage: (slug) => state.packages.find((p) => p.slug === slug),
  }
}
