"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Save, Search } from "lucide-react"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { batchOrder } from "@/lib/batches"
import type { Company } from "@/lib/companies"
import {
  applyFilters,
  asksToExclude,
  describeFilters,
  filtersToParams,
  INDUSTRIES,
  NO_FILTERS,
  paramsToFilters,
  parseQuery,
  type Filters,
  type ReadBy,
} from "@/lib/search"
import { useStore } from "@/lib/store"
import { addViewToParams, viewFromParams, type TableView } from "@/lib/table"
import { rememberResults } from "@/components/features/BackToResults"

const EXAMPLES = ["robotics companies hiring", "healthcare in the UK", "drug discovery"]
const SELECT = "h-10 max-w-full rounded-xl border border-slate-300 bg-white/70 px-3 text-sm text-slate-700"

/** The address holds the whole search, so links, saved searches and the Back button all work. */
export function Discover({ companies }: { companies: Company[] }) {
  const params = useSearchParams()
  const address = params.toString()
  const asked = params.get("q") ?? ""
  const readBy = asked ? (params.get("by") ?? "rules") : null
  const filters = useMemo(() => paramsToFilters(new URLSearchParams(address), companies), [address, companies])

  const view = useMemo(() => viewFromParams(new URLSearchParams(address)), [address])
  useEffect(() => rememberResults(address), [address])

  const saveSearch = useStore((state) => state.saveSearch)
  const [searching, setSearching] = useState(false)
  const [searchName, setSearchName] = useState<string | null>(null)
  const [saved, setSaved] = useState({ address: "", name: "" })

  const result = useMemo(() => applyFilters(companies, filters), [companies, filters])
  const batches = useMemo(
    () => [...new Set(companies.map((c) => c.batch))].sort((a, b) => batchOrder(b) - batchOrder(a)),
    [companies],
  )
  const active = describeFilters(filters)

  const goTo = (next: URLSearchParams) => window.history.pushState(null, "", next.size ? `/companies?${next}` : "/companies")
  const change = (next: Filters, search = { query: asked, by: "edited" as ReadBy }) => {
    setSearchName(null)
    goTo(filtersToParams(next, search))
  }
  const changeView = (next: TableView) => goTo(addViewToParams(new URLSearchParams(address), next))
  const clear = () => change(NO_FILTERS, { query: "", by: "edited" })

  const search = async (text: string) => {
    if (!text.trim()) return clear()
    setSearching(true)
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const answer = await res.json()
      change(answer.filters, { query: text, by: answer.readBy })
    } catch {
      change(parseQuery(text, companies), { query: text, by: "rules" })
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="space-y-5">
      <form
        role="search"
        className="flex max-w-2xl gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search(String(new FormData(e.currentTarget).get("query") ?? ""))
        }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" aria-hidden="true" />
          <Input
            aria-label="Describe the startups you want"
            placeholder="Describe the startups you want"
            maxLength={200}
            name="query"
            key={asked}
            defaultValue={asked}
            className="rounded-xl border-slate-300 bg-white/80 pl-9 text-slate-800 placeholder:text-slate-500"
          />
        </div>
        <Button type="submit" disabled={searching} className="rounded-xl bg-blue-600 hover:bg-blue-700">
          {searching ? "Searching" : "Search"}
        </Button>
      </form>

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        Try
        {EXAMPLES.map((example) => (
          <button key={example} type="button" onClick={() => search(example)} className="rounded py-1 text-blue-700 underline underline-offset-2">
            {example}
          </button>
        ))}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Industry"
          className={SELECT}
          value={filters.industry}
          onChange={(e) => change({ ...filters, industry: e.target.value })}
        >
          <option value="">All industries</option>
          {INDUSTRIES.map((industry) => (
            <option key={industry}>{industry}</option>
          ))}
        </select>
        <select
          aria-label="Batch"
          className={SELECT}
          value={filters.batch}
          onChange={(e) => change({ ...filters, batch: e.target.value })}
        >
          <option value="">All batches</option>
          {batches.map((batch) => (
            <option key={batch}>{batch}</option>
          ))}
        </select>
        <label className={`${SELECT} flex items-center gap-2`}>
          <input
            type="checkbox"
            checked={filters.hiring}
            onChange={(e) => change({ ...filters, hiring: e.target.checked })}
          />
          Hiring
        </label>
        {active.length > 0 && (
          <>
            <Button variant="ghost" onClick={clear}>
              Clear
            </Button>
            {searchName === null ? (
              <Button variant="ghost" onClick={() => setSearchName(active.join(", "))}>
                <Save className="mr-2 h-4 w-4" aria-hidden="true" />
                Save search
              </Button>
            ) : (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!searchName.trim()) return
                  saveSearch(searchName.trim(), filters)
                  setSaved({ address, name: searchName.trim() })
                  setSearchName(null)
                }}
              >
                <Input
                  aria-label="Name for this search"
                  autoFocus
                  maxLength={60}
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="w-52 bg-white/80"
                />
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Save
                </Button>
              </form>
            )}
          </>
        )}
      </div>

      <div role="status" className="space-y-1 text-sm text-slate-700">
        <p>
          <strong>
            {result.companies.length} {result.companies.length === 1 ? "company" : "companies"}
          </strong>
          {active.length > 0 && <> for {active.join(", ")}</>}
          {readBy === "gemini" && <span className="text-slate-600"> (search read by Gemini)</span>}
          {readBy === "rules" && <span className="text-slate-600"> (search read by keyword rules)</span>}
        </p>
        {readBy && readBy !== "edited" && asksToExclude(asked) && <p>Search can’t exclude things yet, so the “not” part was left out.</p>}
        {result.partial && <p>None match every word, so these match some of them.</p>}
        {saved.name && saved.address === address && <p>Saved as “{saved.name}”.</p>}
      </div>

      {result.companies.length > 0 ? (
        <CompanyTable data={result.companies} view={view} onViewChange={changeView} />
      ) : (
        <p className="rounded-2xl p-8 text-slate-700 frost-card">
          No companies match. Try fewer words, or clear the filters.
        </p>
      )}
    </div>
  )
}
