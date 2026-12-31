import { describe, expect, it } from "vitest"
import { companies } from "@/lib/directory"
import type { Company } from "@/lib/companies"
import { asksToExclude, applyFilters, filtersToParams, NO_FILTERS, paramsToFilters, parseQuery, toFilters } from "@/lib/search"

const make = (id: string, rest: Partial<Company> = {}): Company => ({
  id, name: id, url: `https://${id}.test`, description: "", industry: "B2B", tags: [], location: "San Francisco, CA, USA",
  batch: "Winter 2026", teamSize: 3, hiring: false, ycUrl: "https://www.ycombinator.com", ...rest,
})
const sample = [
  make("armbot", { description: "Robotics for warehouses", location: "London, England, United Kingdom", hiring: true }),
  make("paise", { description: "Payments for shops", industry: "Fintech", location: "Bengaluru, KA, India; Remote" }),
  make("maidbot", { description: "Cleaning with email reminders", tags: ["AI"] }),
]
const ids = (query: string) => applyFilters(sample, parseQuery(query, sample)).companies.map((c) => c.id)

describe("the directory", () => {
  it("has unique companies with web addresses and a Y Combinator page", () => {
    expect(companies.length).toBeGreaterThan(1000)
    expect(new Set(companies.map((c) => c.id)).size).toBe(companies.length)
    for (const c of companies) {
      expect(c.url).toMatch(/^https?:\/\//)
      expect(c.ycUrl).toBe(`https://www.ycombinator.com/companies/${c.id}`)
    }
  })
})

describe("reading a search without AI", () => {
  it("finds the place, hiring and keywords", () => {
    expect(parseQuery("robotics companies hiring in the UK", sample)).toEqual({
      ...NO_FILTERS, keywords: ["robotics"], place: "United Kingdom", hiring: true,
    })
  })
  it("knows other names for places and industries", () => {
    expect(parseQuery("fintech in Bangalore", sample)).toMatchObject({ industry: "Fintech", place: "Bengaluru", keywords: [] })
  })
  it("treats us as a place only when it reads like one", () => {
    expect(parseQuery("payments in the us", sample).place).toBe("USA")
    expect(parseQuery("tools that help us write", sample).place).toBe("")
  })
  it("reads a batch", () => {
    expect(parseQuery("robots from winter 2026", sample)).toMatchObject({ batch: "Winter 2026", keywords: ["robots"] })
  })
  it("survives odd input", () => {
    for (const query of ["", "   ", "((((", "c++ [a-z]*", "\\", "🚀", "a".repeat(5000)]) {
      expect(() => applyFilters(sample, parseQuery(query, sample))).not.toThrow()
    }
  })
})

describe("searches people really type, on the real data", () => {
  const read = (query: string) => parseQuery(query, companies)
  const count = (query: string) => applyFilters(companies, read(query)).companies.length
  it.each([
    ["fintech in New York", "New York City"], ["startups in New York City", "New York City"], ["startups based in London, UK", "London"],
    ["AI in Paris, France", "Paris"], ["San Francisco, CA", "San Francisco"], ["startups in California", "CA, USA"], ["startups in CA", "CA, USA"],
    ["Tel Aviv", "Tel Aviv"], ["fintech startups in the U.S.", "USA"], ["us fintech startups", "USA"], ["remote startups", "Remote"], ["healthcare in the UK", "United Kingdom"],
    ["New York, NY", "New York City"], ["startups in NY", "NY, USA"], ["san francisco, ca", "San Francisco"], ["San Francisco CA", "San Francisco"],
    ["Boston MA", "Boston"], ["Seattle WA", "Seattle"], ["AI startups in LA", "Los Angeles"], ["Washington DC", "DC, USA"], ["Canadian startups", "Canada"],
    ["fintech in Europe", "Europe"], ["SF or NYC", "New York City or San Francisco"],
  ])("%s means %s", (query, place) => {
    expect(read(query).place).toBe(place)
    expect(count(query)).toBeGreaterThan(0)
  })
  it.each(["fintech not in New York", "fintech outside the US", "non-US fintech", "fintech not based in the US", "fintech, but not in San Francisco"])("drops the place in %s", (query) => {
    expect(read(query)).toEqual({ ...NO_FILTERS, industry: "Fintech" })
    expect(asksToExclude(query)).toBe(true)
  })
  it("does not see exclusions where there are none", () => {
    for (const query of ["no code tools", "nonprofit", "notes app", "robotics"]) expect(asksToExclude(query)).toBe(false)
  })
  it.each([["W25", "Winter 2025"], ["YC W25 healthcare", "Winter 2025"], ["Winter 25", "Winter 2025"], ["x26", "Spring 2026"]])("%s is a batch", (query, batch) => {
    expect(read(query).batch).toBe(batch)
    expect(count(query)).toBeGreaterThan(0)
  })
  it.each(["ecommerce", "machine-learning", "insurtech", "actively hiring fintech", "Y Combinator fintech", "healthcare but not AI", "startups that aren't hiring"])("finds something for %s", (query) => {
    expect(count(query)).toBeGreaterThan(0)
    expect(applyFilters(companies, read(query)).partial).toBe(false)
  })
  it("does not fall back to everything that mentions AI", () => expect(count("AI tools for lawyers")).toBeLessThan(100))
  it("finds nothing for nonsense", () => expect(count("x".repeat(200))).toBe(0))
  it("ignores accents", () => expect(count("Zurich")).toBe(count("Zürich")))
  it("does not mistake a topic for a place", () => expect(read("remote patient monitoring").place).toBe(""))
  it("drops exclusions instead of reversing them", () => {
    expect(read("companies that are not hiring").hiring).toBe(false)
    expect(read("no fintech").industry).toBe("")
  })
  it("tells hiring companies from hiring tools", () => {
    expect(read("robotics companies hiring").hiring).toBe(true)
    expect(read("AI recruiting software").hiring).toBe(false)
    expect(read("tools for hiring").hiring).toBe(false)
  })
  it("ignores filler", () => expect(read("what are some top education companies").keywords).toEqual([]))
  it("treats singular and plural alike", () => {
    expect(count("battery")).toBe(count("batteries"))
    expect(count("LLM")).toBe(count("LLMs"))
  })
})

describe("applying filters", () => {
  it("returns only matching companies", () => {
    expect(ids("robotics in the UK")).toEqual(["armbot"])
    expect(ids("fintech in India")).toEqual(["paise"])
    expect(ids("robotics in India")).toEqual([])
  })
  it("does not find ai inside other words", () => {
    expect(ids("ai")).toEqual(["maidbot"])
  })
  it("matches plurals", () => {
    expect(ids("payment")).toEqual(["paise"])
  })
  it("says when only some words match", () => {
    const result = applyFilters(sample, { ...NO_FILTERS, keywords: ["cleaning", "warehouses"] })
    expect(result.partial).toBe(true)
    expect(result.companies.map((c) => c.id)).toEqual(["armbot", "maidbot"])
  })
  it("puts the best partial match first", () => {
    const result = applyFilters(sample, { ...NO_FILTERS, keywords: ["cleaning", "email", "warehouses"] })
    expect(result.companies.map((c) => c.id)).toEqual(["maidbot", "armbot"])
  })
  it("shows everything without filters", () => {
    expect(applyFilters(sample, NO_FILTERS)).toEqual({ companies: sample, partial: false })
  })
})

describe("filters from outside", () => {
  it("drops values the app does not know", () => {
    expect(toFilters({ industry: "Magic", batch: "Winter 99", hiring: "yes", keywords: "ai", place: 7 })).toEqual(NO_FILTERS)
    expect(toFilters(null)).toEqual(NO_FILTERS)
  })
  it("reads a typed search once, then trusts the filters in the address", () => {
    expect(paramsToFilters(new URLSearchParams("q=fintech"), sample).industry).toBe("Fintech")
    const params = filtersToParams({ ...NO_FILTERS, place: "India" }, { query: "fintech", by: "edited" })
    expect(paramsToFilters(params, sample)).toEqual({ ...NO_FILTERS, place: "India" })
  })
  it("understands other names for a place from Gemini", () => {
    expect(toFilters({ place: "United States" }).place).toBe("USA")
    expect(toFilters({ place: "california" }).place).toBe("CA, USA")
  })
  it("survives a round trip through the address bar", () => {
    const filters = { keywords: ["c++", "robotics"], industry: "Fintech", place: "London", batch: "Fall 2026", hiring: true }
    expect(paramsToFilters(new URLSearchParams(filtersToParams(filters).toString()), sample)).toEqual(filters)
  })
})
