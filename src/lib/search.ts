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

const PLACE_WORDS: Record<string, string> = {
  us: "USA",
  usa: "USA",
  america: "USA",
  "united states": "USA",
  uk: "United Kingdom",
  britain: "United Kingdom",
  sf: "San Francisco",
  nyc: "New York",
  bangalore: "Bengaluru",
}

const IGNORED = new Set(
  ("a an and any are at based by companies company find firms for from give in is list looking me near of on or " +
    "show startup startups that the to use uses using want which who with building builds make makes making")
    .split(" "),
)

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const wholeWord = (text: string) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(text)}(?![\\p{L}\\p{N}])`, "iu")

/** Places named in the data, longest first so "New York" wins over "York". */
export function knownPlaces(companies: Company[]) {
  const places = new Set<string>()
  for (const { location } of companies) {
    for (const part of location.split(/[;,]/)) {
      if (part.trim().length > 3) places.add(part.trim())
    }
  }
  return [...places].sort((a, b) => b.length - a.length)
}

/** Turns a plain-English search into filters without AI. */
export function parseQuery(query: string, companies: Company[]): Filters {
  const filters: Filters = { ...NO_FILTERS }
  let rest = ` ${query.slice(0, 200)} `

  const take = (text: string) => {
    const word = wholeWord(text)
    if (!word.test(rest)) return false
    rest = rest.replace(word, " ")
    return true
  }

  // "us" is also a pronoun, so in lower case it only counts as a place in "in us" or "the us".
  const lowerUs = /(?<!\p{L})us(?!\p{L})/u.test(rest) && !/(?<!\p{L})(in|the|across)\s+us(?!\p{L})/iu.test(rest)
  for (const [word, place] of Object.entries(PLACE_WORDS)) {
    if (!filters.place && !(word === "us" && lowerUs) && take(word)) filters.place = place
  }
  if (!filters.place) filters.place = knownPlaces(companies).find(take) ?? ""

  for (const [word, industry] of Object.entries(INDUSTRY_WORDS)) {
    if (!filters.industry && take(word)) filters.industry = industry
  }

  const batch = rest.match(/(?<!\p{L})(winter|spring|summer|fall)\s+(20\d\d)(?!\d)/iu)
  if (batch) {
    filters.batch = `${batch[1][0].toUpperCase()}${batch[1].slice(1).toLowerCase()} ${batch[2]}`
    rest = rest.replace(batch[0], " ")
  }

  if (/(?<!\p{L})(hiring|jobs|recruiting)(?!\p{L})/iu.test(rest)) {
    filters.hiring = true
    rest = rest.replace(/(?<!\p{L})(hiring|jobs|recruiting)(?!\p{L})/giu, " ")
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
  // Short words such as "ai" must match exactly. Longer ones also match endings: "robot" finds "robotics".
  if (keyword.length <= 3) return wholeWord(keyword)
  const stem = keyword.replace(/(?<!s)s$/, "")
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(stem)}`, "iu")
}

export interface SearchResult {
  companies: Company[]
  /** True when nothing matched every keyword, so companies matching some of them are shown. */
  partial: boolean
}

export function applyFilters(companies: Company[], filters: Filters): SearchResult {
  const place = filters.place ? wholeWord(filters.place) : null
  const matchers = filters.keywords.map(matcher)

  const scored = companies
    .filter(
      (c) =>
        (!filters.industry || c.industry === filters.industry) &&
        (!place || place.test(c.location)) &&
        (!filters.batch || c.batch === filters.batch) &&
        (!filters.hiring || c.hiring),
    )
    .map((company) => {
      const text = `${company.name} ${company.description} ${company.tags.join(" ")} ${company.industry}`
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
    place: text(v.place),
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
