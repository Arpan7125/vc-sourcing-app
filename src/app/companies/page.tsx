import type { Metadata } from "next"
import { Suspense } from "react"
import { Discover } from "@/components/features/Discover"
import { companies, updated } from "@/lib/directory"

export const metadata: Metadata = { title: "Discover" }

export default function CompaniesPage() {
  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Discover</h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          {companies.length.toLocaleString("en-GB")} active startups from Y Combinator’s 2025 and 2026 batches. Data
          from {updated}, through the{" "}
          <a href="https://github.com/yc-oss/api" className="text-blue-700 underline underline-offset-2">
            yc-oss API
          </a>
          . Not affiliated with Y Combinator.
        </p>
      </div>
      <Suspense fallback={<p>Loading companies</p>}>
        <Discover companies={companies} />
      </Suspense>
    </div>
  )
}
