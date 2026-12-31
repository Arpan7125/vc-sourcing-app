import { batchOrder } from "./batches"
import type { Company } from "./companies"

export const SORT_KEYS = ["name", "industry", "batch", "location", "teamSize"] as const
export type SortKey = (typeof SORT_KEYS)[number]

export interface TableView {
  sort: SortKey | null
  descending: boolean
  page: number
}

export const FIRST_VIEW: TableView = { sort: null, descending: false, page: 1 }

const sortValue = (company: Company, key: SortKey) => {
  if (key === "batch") return batchOrder(company.batch)
  if (key === "teamSize") return company.teamSize
  return company[key].toLowerCase() || null
}

/** Companies with nothing to sort by go last in both directions. */
export function sortCompanies(companies: Company[], { sort, descending }: TableView) {
  if (!sort) return companies
  return [...companies].sort((a, b) => {
    const x = sortValue(a, sort)
    const y = sortValue(b, sort)
    if (x === null || y === null) return Number(x === null) - Number(y === null)
    return (x < y ? -1 : x > y ? 1 : 0) * (descending ? -1 : 1)
  })
}

export function viewFromParams(params: URLSearchParams): TableView {
  const page = Number(params.get("page"))
  return {
    sort: SORT_KEYS.find((key) => key === params.get("sort")) ?? null,
    descending: params.get("order") === "desc",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function addViewToParams(params: URLSearchParams, view: TableView) {
  for (const key of ["sort", "order", "page"]) params.delete(key)
  if (view.sort) params.set("sort", view.sort)
  if (view.sort && view.descending) params.set("order", "desc")
  if (view.page > 1) params.set("page", String(view.page))
  return params
}
