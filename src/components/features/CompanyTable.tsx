"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsUpDown, X } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Company } from "@/lib/companies"
import { batchOrder } from "@/lib/batches"
import { cn } from "@/lib/utils"

type SortKey = "name" | "industry" | "batch" | "location" | "teamSize"

const COLUMNS: { key: SortKey; label: string; className?: string }[] = [
  { key: "name", label: "Company" },
  { key: "industry", label: "Industry", className: "hidden sm:table-cell" },
  { key: "batch", label: "Batch", className: "hidden lg:table-cell" },
  { key: "location", label: "Location", className: "hidden md:table-cell" },
  { key: "teamSize", label: "Team", className: "text-right" },
]

const PAGE_SIZE = 20

const sortValue = (company: Company, key: SortKey) => {
  if (key === "batch") return batchOrder(company.batch)
  if (key === "teamSize") return company.teamSize ?? 0
  return company[key].toLowerCase()
}

export function CompanyTable({ data, onRemove }: { data: Company[]; onRemove?: (company: Company) => void }) {
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean } | null>(null)
  const [requestedPage, setPage] = useState(1)

  const rows = sort
    ? [...data].sort((a, b) => {
        const x = sortValue(a, sort.key)
        const y = sortValue(b, sort.key)
        return (x < y ? -1 : x > y ? 1 : 0) * (sort.descending ? -1 : 1)
      })
    : data

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const page = Math.min(requestedPage, pages)
  const start = (page - 1) * PAGE_SIZE
  const visible = rows.slice(start, start + PAGE_SIZE)

  const sortBy = (key: SortKey) => {
    setSort({ key, descending: sort?.key === key && !sort.descending })
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl frost-card">
        <Table>
          <TableHeader className="bg-slate-50/60">
            <TableRow className="hover:bg-transparent">
              {COLUMNS.map(({ key, label, className }) => {
                const active = sort?.key === key
                const Icon = !active ? ChevronsUpDown : sort.descending ? ChevronDown : ChevronUp
                return (
                  <TableHead
                    key={key}
                    className={className}
                    aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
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
            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page === pages}>
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </span>
        </nav>
      )}
    </div>
  )
}
