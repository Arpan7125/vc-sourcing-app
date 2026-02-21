
import { mockCompanies } from "@/lib/mock-data"
import { CompanyTable } from "@/components/features/CompanyTable"
import { Suspense } from "react"

export default function CompaniesPage() {
  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2 mb-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Discover</h2>
          <p className="text-slate-500 mt-1">
            Sourcing pipeline for {new Date().getFullYear()} Fund I
          </p>
        </div>
      </div>
      <Suspense fallback={<div>Loading companies...</div>}>
        <CompanyTable data={mockCompanies} />
      </Suspense>
    </div>
  )
}
