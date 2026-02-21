
import { mockCompanies } from "@/lib/mock-data"
import { CompanyProfile } from "@/components/features/CompanyProfile"
import { notFound } from "next/navigation"

export function generateStaticParams() {
  return mockCompanies.map((company) => ({
    id: company.id,
  }))
}

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const company = mockCompanies.find((c) => c.id === id)

  if (!company) {
    notFound()
  }

  return (
    <div className="h-full flex-1 flex-col space-y-8 p-8 md:flex">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Company Profile</h2>
          <p className="text-muted-foreground">
            Detailed insights and live enrichment
          </p>
        </div>
      </div>
      <CompanyProfile company={company} />
    </div>
  )
}
