import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className="space-y-3 p-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-800">Page not found</h1>
      <p className="text-slate-600">This page or company is not in the directory.</p>
      <Link href="/companies" className="text-blue-700 underline underline-offset-2">
        See all companies
      </Link>
    </div>
  )
}
