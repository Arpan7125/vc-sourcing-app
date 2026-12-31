import { describe, expect, it } from "vitest"
import { companies } from "@/lib/directory"
import type { Company } from "@/lib/companies"
import { applyFilters, filtersToParams, NO_FILTERS, paramsToFilters, parseQuery, toFilters } from "@/lib/search"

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
  it("survives a round trip through the address bar", () => {
    const filters = { keywords: ["c++", "robotics"], industry: "Fintech", place: "New York", batch: "Fall 2026", hiring: true }
    expect(paramsToFilters(new URLSearchParams(filtersToParams(filters).toString()), sample)).toEqual(filters)
  })
})
