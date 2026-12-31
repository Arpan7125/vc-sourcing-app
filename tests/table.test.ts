import { expect, it } from "vitest"
import type { Company } from "@/lib/companies"
import { addViewToParams, FIRST_VIEW, sortCompanies, viewFromParams } from "@/lib/table"

const make = (name: string, teamSize: number | null) => ({ name, teamSize, location: "", batch: "Fall 2026" }) as Company
const rows = [make("B", null), make("A", 9), make("C", 2)]
const names = (descending: boolean) => sortCompanies(rows, { sort: "teamSize", descending, page: 1 }).map((c) => c.name)

it("sorts missing values last in both directions", () => {
  expect(names(false)).toEqual(["C", "A", "B"])
  expect(names(true)).toEqual(["A", "C", "B"])
})

it("keeps sorting and page in the address next to the search", () => {
  const view = { sort: "name" as const, descending: true, page: 3 }
  const params = addViewToParams(new URLSearchParams("kw=robotics&page=9"), view)
  expect(params.toString()).toBe("kw=robotics&sort=name&order=desc&page=3")
  expect(viewFromParams(params)).toEqual(view)
})

it("ignores nonsense in the address", () => {
  expect(viewFromParams(new URLSearchParams("sort=__proto__&page=-2"))).toEqual(FIRST_VIEW)
})
