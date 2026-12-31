import { expect, it } from "vitest"
import { companiesToCsv } from "@/lib/csv"

const company = {
  id: "a", name: 'Say "Hi", Inc', url: "https://a.test", description: "=HYPERLINK(1)", industry: "B2B", tags: [],
  location: "Pune, India", batch: "Fall 2026", teamSize: null, hiring: true, ycUrl: "https://www.ycombinator.com/companies/a",
}

it("quotes commas and quotation marks, disarms formulas and includes notes", () => {
  const [header, row] = companiesToCsv([company], { a: "Call\nback" }).split("\r\n")
  expect(header).toContain('"Name","Description"')
  expect(row).toBe(
    `"Say ""Hi"", Inc","'=HYPERLINK(1)","B2B","Fall 2026","Pune, India","","Yes","https://a.test","https://www.ycombinator.com/companies/a","Call\nback"`,
  )
})

it.each(["=1", "+1", "-1", "@x"])("disarms %s", (name) => {
  expect(companiesToCsv([{ ...company, name, hiring: false }])).toContain(`"'${name}"`)
  expect(companiesToCsv([{ ...company, hiring: false }])).toContain('"Not listed"')
})
