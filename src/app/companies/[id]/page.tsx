import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { CompanyProfile } from "@/components/features/CompanyProfile"
import { findCompany, updated } from "@/lib/directory"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = findCompany((await params).id)
  return company ? { title: company.name, description: company.description } : {}
}

export default async function CompanyPage({ params }: Props) {
  const company = findCompany((await params).id)
  if (!company) notFound()

  return (
    <div className="space-y-4 p-4 sm:p-6 lg:p-8">
      <Link href="/companies" className="inline-flex items-center gap-1 py-1 text-sm text-blue-700 hover:underline">
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        All companies
      </Link>
      <CompanyProfile key={company.id} company={company} updated={updated} />
    </div>
  )
}
