import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BackToResults } from "@/components/features/BackToResults"
import { CompanyProfile } from "@/components/features/CompanyProfile"
import { findCompany, updated } from "@/lib/directory"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = findCompany((await params).id)
  return company ? { title: company.name, description: company.description } : { title: "Page not found" }
}

export default async function CompanyPage({ params }: Props) {
  const company = findCompany((await params).id)
  if (!company) notFound()

  return (
    <div className="space-y-4 p-4 sm:p-6 lg:p-8">
      <BackToResults />
      <CompanyProfile key={company.id} company={company} updated={updated} />
    </div>
  )
}
