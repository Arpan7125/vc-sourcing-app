"use client"

import Link from "next/link"
import { Trash2 } from "lucide-react"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Button } from "@/components/ui/button"
import { describeFilters, filtersToParams } from "@/lib/search"
import { useHydrated, useStore } from "@/lib/store"

const EMPTY = "rounded-2xl p-6 text-slate-700 frost-card"

const focusOn = (id: string) => document.getElementById(id)?.focus()

export default function SavedPage() {
  const hydrated = useHydrated()
  const { savedCompanies, savedSearches, removeSearch, toggleSaved } = useStore()

  return (
    <div className="space-y-10 p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-800">Saved</h1>
      {hydrated && (
        <>
          <section className="space-y-4">
            <h2 id="companies" tabIndex={-1} className="text-xl font-semibold text-slate-800 outline-none">Companies</h2>
            {savedCompanies.length === 0 ? (
              <p className={EMPTY}>Nothing saved yet. Open a company and choose Save.</p>
            ) : (
              <CompanyTable data={savedCompanies} onRemove={(company) => {
                  toggleSaved(company)
                  focusOn("companies")
                }}
              />
            )}
          </section>

          <section className="space-y-4">
            <h2 id="searches" tabIndex={-1} className="text-xl font-semibold text-slate-800 outline-none">Searches</h2>
            {savedSearches.length === 0 ? (
              <p className={EMPTY}>No saved searches yet. Search in Discover, then choose Save search.</p>
            ) : (
              <ul className="divide-y divide-slate-200 rounded-2xl px-5 frost-card">
                {savedSearches.map((search) => (
                  <li key={search.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link
                        href={`/companies?${filtersToParams(search.filters)}`}
                        className="font-medium text-blue-700 underline underline-offset-2 [overflow-wrap:anywhere]"
                      >
                        {search.name}
                      </Link>
                      <p className="text-sm text-slate-600">{describeFilters(search.filters).join(", ")}</p>
                    </div>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${search.name}`} onClick={() => {
                      removeSearch(search.id)
                      focusOn("searches")
                    }}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
