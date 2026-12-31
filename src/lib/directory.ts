import data from "@/data/companies.json"
import type { Company } from "./companies"

export const companies: Company[] = data.companies
export const updated = new Date(data.updated).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

const byId = new Map(companies.map((c) => [c.id, c]))
export const findCompany = (id: string) => byId.get(id)
