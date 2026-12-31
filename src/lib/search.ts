import type { Company } from "./companies"

export interface Filters {
  keywords: string[]
  industry: string
  place: string
  batch: string
  hiring: boolean
}

export const NO_FILTERS: Filters = { keywords: [], industry: "", place: "", batch: "", hiring: false }

export const INDUSTRIES = [
  "B2B",
  "Consumer",
  "Education",
  "Fintech",
  "Government",
  "Healthcare",
  "Industrials",
  "Real Estate and Construction",
]

const INDUSTRY_WORDS: Record<string, string> = {
  b2b: "B2B",
  consumer: "Consumer",
  education: "Education",
  edtech: "Education",
  fintech: "Fintech",
  finance: "Fintech",
  government: "Government",
  govtech: "Government",
  healthcare: "Healthcare",
  health: "Healthcare",
  healthtech: "Healthcare",
  industrial: "Industrials",
  industrials: "Industrials",
  proptech: "Real Estate and Construction",
  "real estate": "Real Estate and Construction",
  construction: "Real Estate and Construction",
}

/** Other names for places. The value is text that appears in the directory's locations. */
const PLACE_WORDS: Record<string, string> = {
  us: "USA",
  usa: "USA",
  america: "USA",
  "united states": "USA",
  "united states of america": "USA",
  uk: "United Kingdom",
  britain: "United Kingdom",
  "great britain": "United Kingdom",
  uae: "United Arab Emirates",
  sf: "San Francisco",
  "bay area": "San Francisco",
  nyc: "New York City",
  "new york": "New York City",
  bangalore: "Bengaluru",
  "tel aviv": "Tel Aviv",
}

const STATES =
  "Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,Florida FL,Georgia GA," +
  "Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD," +
  "Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,Nevada NV,New Hampshire NH," +
  "New Jersey NJ,New Mexico NM,North Carolina NC,North Dakota ND,Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA," +
  "Rhode Island RI,South Carolina SC,South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA," +
  "West Virginia WV,Wisconsin WI,Wyoming WY"
const STATE_CODES = new Set<string>()
for (const entry of STATES.split(",")) {
  const code = entry.slice(-2)
  STATE_CODES.add(code)
  PLACE_WORDS[entry.slice(0, -3).toLowerCase()] = `${code}, USA`
}

const IGNORED = new Set(
  ("a about ai-powered all an and any are at based best by can companies company do does doing find firms for from get " +
    "give good has have help helps i in into is it list looking me my near new of on or our please powered show some " +
    "startup startups that the their them these they to top use uses using want we what which who with work working " +
    "would yc you your build building builds city make makes making")
    .split(" "),
)

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const wholeWord = (text: string) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(text)}(?![\\p{L}\\p{N}])`, "iu")
/** Removes accents, so "Zurich" finds "Zürich". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "")

/** Places named in the data, most specific first: cities, then regions, then countries. */
export function knownPlaces(companies: Company[]) {
  const rank = new Map<string, number>()
  for (const { location } of companies) {
    for (const address of location.split(";")) {
      const parts = address.split(",").map((part) => part.trim())
      parts.forEach((part, i) => {
        if (part.length <= 3 || part === "Remote") return
        const level = i === parts.length - 1 ? 2 : i === 0 ? 0 : 1
        rank.set(part, Math.max(level, rank.get(part) ?? 0))
      })
    }
  }
  return [...rank].sort((a, b) => a[1] - b[1] || b[0].length - a[0].length).map(([place]) => place)
}

const isCountry = (place: string) => ["USA", "United Kingdom", "United Arab Emirates"].includes(place)

/** Turns a plain-English search into filters without AI. */
export function parseQuery(query: string, companies: Company[]): Filters {
  const filters: Filters = { ...NO_FILTERS }
  let rest = ` ${fold(query.slice(0, 200))} `
    .replace(/(?<!\p{L})u\.s\.(a\.)?/giu, " USA ")
    .replace(/(?<!\p{L})u\.k\.?/giu, " UK ")
    // Exclusions are not supported, so "not hiring" is dropped rather than read as "hiring".
    .replace(/(?<!\p{L})(not|no|without|except|excluding)\s+[\p{L}\p{N}-]+/giu, " ")

  const take = (text: string) => {
    const word = wholeWord(fold(text))
    if (!word.test(rest)) return false
    rest = rest.replace(word, " ")
    return true
  }

  // "us" is a place in "us fintech", but not in "tools that help us write".
  rest = rest.replace(/(?<!\p{L})(help|helps|let|lets|give|gives|show|tell|for|with|of|to|make|makes)\s+us(?!\p{L})/gu, " ")
  const found: string[] = []
  const code = rest.match(/(?:(?<!\p{L})in\s+|,\s*)([A-Z]{2})(?!\p{L})/u)
  if (code && STATE_CODES.has(code[1])) {
    found.push(`${code[1]}, USA`)
    rest = rest.replace(code[0], " ")
  }
  const aliases = Object.entries(PLACE_WORDS).sort((a, b) => b[0].length - a[0].length)
  for (const [word, place] of aliases) if (take(word)) found.push(place)
  const named = knownPlaces(companies).filter(take)
  // Keep the most specific: "London, UK" means London.
  const cities = named.filter((place) => companies.some((c) => c.location.split(";").some((a) => a.trim().startsWith(`${place},`))))
  filters.place = [...cities, ...found.filter((p) => !isCountry(p) && !p.endsWith(", USA")), ...found.filter((p) => p.endsWith(", USA")), ...named, ...found][0] ?? ""
  if (!filters.place && /(?<!\p{L})remote(?=\s*$|\s+(startups?|companies|jobs|teams?|work)(?!\p{L}))/iu.test(rest)) {
    filters.place = "Remote"
    take("remote")
  }

  for (const [word, industry] of Object.entries(INDUSTRY_WORDS)) {
    if (!filters.industry && take(word)) filters.industry = industry
  }

  const batch = rest.match(/(?<!\p{L})(winter|spring|summer|fall)\s+(20\d\d)(?!\d)/iu)
  if (batch) {
    filters.batch = `${batch[1][0].toUpperCase()}${batch[1].slice(1).toLowerCase()} ${batch[2]}`
    rest = rest.replace(batch[0], " ")
  }

  // "tools for hiring" and "hiring software" describe a product, not a company that is hiring.
  const hiring = /(?<!\p{L})(?<!for\s+)(hiring|jobs)(?!\p{L})(?!\s+(software|tools?|platforms?|agents?|automation|managers?))/giu
  if (hiring.test(rest)) {
    filters.hiring = true
    rest = rest.replace(hiring, " ")
  }

  filters.keywords = cleanKeywords(rest.split(/[^\p{L}\p{N}+#.-]+/u))
  return filters
}

export function cleanKeywords(words: string[]) {
  const cleaned = words
    .map((w) => w.toLowerCase().trim().replace(/^[.-]+|[.-]+$/g, ""))
    .filter((w) => w.length > 1 && w.length <= 40 && !IGNORED.has(w))
  return [...new Set(cleaned)].slice(0, 8)
}

function matcher(keyword: string) {
  // Short words such as "ai" must match whole words. Longer ones also match endings: "robot" finds "robotics".
  const stem = keyword.replace(/(ies|y)$/, "").length >= 4 ? keyword.replace(/(ies|y)$/, "") : keyword.replace(/(?<!s)s$/, "")
  const singular = stem.replace(/(?<!s)s$/, "")
  if (singular.length <= 3) return new RegExp(`(?<![\\p{L}\\p{N}])${escape(singular)}s?(?![\\p{L}\\p{N}])`, "iu")
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(singular)}`, "iu")
}

export interface SearchResult {
  companies: Company[]
  /** True when nothing matched every keyword, so companies matching some of them are shown. */
  partial: boolean
}

export function applyFilters(companies: Company[], filters: Filters): SearchResult {
  const place = filters.place ? wholeWord(fold(filters.place)) : null
  const matchers = filters.keywords.map(matcher)

  const scored = companies
    .filter(
      (c) =>
        (!filters.industry || c.industry === filters.industry) &&
        (!place || place.test(fold(c.location))) &&
        (!filters.batch || c.batch === filters.batch) &&
        (!filters.hiring || c.hiring),
    )
    .map((company) => {
      const text = fold(`${company.name} ${company.description} ${company.tags.join(" ")} ${company.industry}`)
      return { company, score: matchers.filter((m) => m.test(text)).length }
    })

  const all = scored.filter((s) => s.score === matchers.length)
  if (all.length > 0 || matchers.length < 2) return { companies: all.map((s) => s.company), partial: false }

  const some = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score)
  return { companies: some.map((s) => s.company), partial: some.length > 0 }
}

/** Keeps only values the app knows, so nothing from a URL or an AI reply is trusted as it is. */
export function toFilters(value: unknown): Filters {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>
  const text = (x: unknown) => (typeof x === "string" ? x.trim().slice(0, 60) : "")
  return {
    keywords: Array.isArray(v.keywords)
      ? cleanKeywords(v.keywords.filter((k): k is string => typeof k === "string"))
      : [],
    industry: INDUSTRIES.find((i) => i.toLowerCase() === text(v.industry).toLowerCase()) ?? "",
    place: PLACE_WORDS[fold(text(v.place)).toLowerCase()] ?? text(v.place),
    batch: /^(Winter|Spring|Summer|Fall) 20\d\d$/.test(text(v.batch)) ? text(v.batch) : "",
    hiring: v.hiring === true,
  }
}

/** How the filters in an address came about. */
export type ReadBy = "gemini" | "rules" | "edited"

export function filtersToParams(filters: Filters, search?: { query: string; by: ReadBy }) {
  const params = new URLSearchParams()
  if (search?.query) {
    params.set("q", search.query)
    params.set("by", search.by)
  }
  if (filters.keywords.length) params.set("kw", filters.keywords.join(","))
  if (filters.industry) params.set("industry", filters.industry)
  if (filters.place) params.set("place", filters.place)
  if (filters.batch) params.set("batch", filters.batch)
  if (filters.hiring) params.set("hiring", "1")
  return params
}

export function paramsToFilters(params: URLSearchParams, companies: Company[]) {
  const q = params.get("q")
  // Without "by" the search has not been read yet, as from the quick search box.
  if (q && !params.has("by")) return parseQuery(q, companies)
  return toFilters({
    keywords: params.get("kw")?.split(","),
    industry: params.get("industry"),
    place: params.get("place"),
    batch: params.get("batch"),
    hiring: params.get("hiring") === "1",
  })
}

export function describeFilters(filters: Filters) {
  return [
    ...filters.keywords,
    filters.industry,
    filters.place && `in ${filters.place}`,
    filters.batch,
    filters.hiring && "hiring",
  ].filter(Boolean) as string[]
}
