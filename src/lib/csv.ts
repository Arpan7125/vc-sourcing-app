import type { Company } from "./companies"

function cell(value: string | number | null) {
  const text = String(value ?? "")
  // A leading = + - or @ would run as a formula in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

export function companiesToCsv(companies: Company[], notes: Record<string, string> = {}) {
  const header = ["Name", "Description", "Industry", "Batch", "Location", "Team size", "Hiring", "Website", "Source", "Notes"]
  const rows = companies.map((c) => [
    c.name,
    c.description,
    c.industry,
    c.batch,
    c.location,
    c.teamSize,
    c.hiring ? "Yes" : "Not listed",
    c.url,
    c.ycUrl,
    notes[c.id] ?? "",
  ])
  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")
}
