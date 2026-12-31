"use client"

import { useState } from "react"
import { Download, Trash2 } from "lucide-react"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Company } from "@/lib/companies"
import { companiesToCsv } from "@/lib/csv"
import { useHydrated, useStore } from "@/lib/store"

function download(name: string, companies: Company[], notes: Record<string, string>) {
  // The mark at the start tells Excel the file is UTF-8.
  const url = URL.createObjectURL(new Blob(["\uFEFF", companiesToCsv(companies, notes)], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "_")}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export default function ListsPage() {
  const hydrated = useHydrated()
  const { lists, notes, createList, deleteList, removeFromList } = useStore()
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-800">My lists</h1>

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          const wanted = name.trim()
          if (!wanted) return
          if (Object.hasOwn(lists, wanted)) return setMessage(`You already have a list called “${wanted}”.`)
          createList(wanted)
          setName("")
          setMessage("")
        }}
      >
        <div className="flex max-w-md gap-2">
          <Input
            aria-label="Name for a new list"
            placeholder="New list name"
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-white/80 placeholder:text-slate-500"
          />
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
            Create
          </Button>
        </div>
        <p role="status" className="text-sm text-slate-700">
          {message}
        </p>
      </form>

      {hydrated && Object.keys(lists).length === 0 && (
        <p className="rounded-2xl p-6 text-slate-700 frost-card">
          No lists yet. Create one, then add companies from their pages.
        </p>
      )}
      {hydrated &&
        Object.entries(lists).map(([listName, companies]) => (
          <section key={listName} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-slate-800">{listName}</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={companies.length === 0} onClick={() => download(listName, companies, notes)}>
                  <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                  Export CSV
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Delete the list ${listName}`}
                  onClick={() => {
                    if (companies.length === 0 || confirm(`Delete “${listName}” and its ${companies.length} companies?`)) deleteList(listName)
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {companies.length > 0 ? (
              <CompanyTable data={companies} onRemove={(company) => removeFromList(listName, company.id)} />
            ) : (
              <p className="text-sm text-slate-600">No companies in this list.</p>
            )}
          </section>
        ))}
    </div>
  )
}
