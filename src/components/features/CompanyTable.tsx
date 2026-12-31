"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUpDown, X } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Company } from "@/lib/companies"
import { FIRST_VIEW, sortCompanies, type SortKey, type TableView } from "@/lib/table"
import { cn } from "@/lib/utils"

const COLUMNS: { key: SortKey; label: string; className?: string }[] = [
  { key: "name", label: "Company" },
  { key: "industry", label: "Industry", className: "hidden sm:table-cell" },
  { key: "batch", label: "Batch", className: "hidden lg:table-cell" },
  { key: "location", label: "Location", className: "hidden md:table-cell" },
  { key: "teamSize", label: "Team", className: "text-right" },
]

const PAGE_SIZE = 20

interface Props {
  data: Company[]
  onRemove?: (company: Company) => void
  /** Sorting and page, when the caller keeps them, for example in the address. */
  view?: TableView
  onViewChange?: (view: TableView) => void
}

export function CompanyTable({ data, onRemove, view: givenView, onViewChange }: Props) {
  const [ownView, setOwnView] = useState(FIRST_VIEW)
  const view = givenView ?? ownView
  const setView = onViewChange ?? setOwnView
  const top = useRef<HTMLDivElement>(null)

  const rows = sortCompanies(data, view)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const page = Math.min(view.page, pages)
  const start = (page - 1) * PAGE_SIZE
  const visible = rows.slice(start, start + PAGE_SIZE)

  const sortBy = (key: SortKey) =>
    setView({ sort: key, descending: view.sort === key && !view.descending, page: 1 })

  const goTo = (next: number) => {
    setView({ ...view, page: next })
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView()
  }

  return (
    <div ref={top} tabIndex={-1} role="group" aria-label={`Companies, page ${page} of ${pages}`} className="scroll-mt-4 space-y-4 outline-none">
      <div className="overflow-hidden rounded-2xl frost-card">
        <Table>
          <TableHeader className="bg-slate-50/60">
            <TableRow className="hover:bg-transparent">
              {COLUMNS.map(({ key, label, className }) => {
                const active = view.sort === key
                const Icon = !active ? ChevronsUpDown : view.descending ? ChevronDown : ChevronUp
                return (
                  <TableHead
                    key={key}
                    className={className}
                    aria-sort={active ? (view.descending ? "descending" : "ascending") : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => sortBy(key)}
                      className="inline-flex items-center gap-1 rounded py-2 font-semibold text-slate-700 hover:text-slate-900"
                    >
                      {label}
                      <Icon className={cn("h-3.5 w-3.5", !active && "opacity-40")} aria-hidden="true" />
                    </button>
                  </TableHead>
                )
              })}
              {onRemove && (
                <TableHead className="w-12">
                  <span className="sr-only">Remove</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((company) => (
              <TableRow key={company.id}>
                <TableCell>
                  <Link href={`/companies/${company.id}`} className="font-medium text-slate-900 hover:text-blue-700 hover:underline">
                    {company.name}
                  </Link>
                  {company.hiring && (
                    <Badge variant="outline" className="ml-2 border-emerald-600/30 text-emerald-800">
                      Hiring
                    </Badge>
                  )}
                  <p className="mt-0.5 max-w-md text-sm text-slate-600">{company.description}</p>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{company.industry}</TableCell>
                <TableCell className="hidden whitespace-nowrap lg:table-cell">{company.batch}</TableCell>
                <TableCell className="hidden text-slate-600 md:table-cell">{company.location || "Not given"}</TableCell>
                <TableCell className="text-right tabular-nums">{company.teamSize ?? "–"}</TableCell>
                {onRemove && (
                  <TableCell>
                    <Button variant="ghost" size="icon" aria-label={`Remove ${company.name}`} onClick={() => onRemove(company)}>
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-2 text-sm text-slate-600">
          <span>
            {start + 1} to {start + visible.length} of {rows.length}
          </span>
          <span className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => goTo(page - 1)} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => goTo(page + 1)} disabled={page === pages}>
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </span>
        </nav>
      )}
    </div>
  )
}
