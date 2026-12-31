// Refreshes src/data/companies.json: node scripts/update-companies.mjs
import { writeFile } from "node:fs/promises"

const YEARS = ["2025", "2026"]
const SOURCE = "https://yc-oss.github.io/api"

const get = async (path) => {
  const res = await fetch(`${SOURCE}/${path}`)
  if (!res.ok) throw new Error(`${path} answered ${res.status}`)
  return res.json()
}

const [meta, all] = await Promise.all([get("meta.json"), get("companies/all.json")])

const companies = all
  .filter((c) => c.status === "Active" && YEARS.includes(c.batch.split(" ")[1]))
  .filter((c) => c.website && c.one_liner && URL.canParse(c.website))
  .sort((a, b) => b.launched_at - a.launched_at)
  .map((c) => ({
    id: c.slug,
    name: c.name,
    url: c.website,
    description: c.one_liner.trim(),
    industry: c.industry,
    tags: c.tags,
    location: c.all_locations,
    batch: c.batch,
    teamSize: c.team_size > 0 ? c.team_size : null,
    hiring: c.isHiring,
    ycUrl: c.url,
  }))

if (companies.length < 100) throw new Error(`Only ${companies.length} companies: the source may have changed`)

const file = new URL("../src/data/companies.json", import.meta.url)
const rows = companies.map((c) => JSON.stringify(c)).join(",\n")
await writeFile(file, `{"updated":"${meta.last_updated.slice(0, 10)}","companies":[\n${rows}\n]}\n`)
console.log(`${companies.length} companies, as of ${meta.last_updated.slice(0, 10)}`)
