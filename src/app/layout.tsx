import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Sidebar } from "@/components/layout/Sidebar"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: { default: "VCSource.ai", template: "%s | VCSource.ai" },
  description: "Search recent Y Combinator startups, read what their websites say, and keep notes and lists.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex min-h-dvh flex-col gap-3 p-3 md:h-dvh md:flex-row md:gap-4 md:overflow-hidden md:p-4">
          <Sidebar />
          <main className="min-w-0 flex-1 frost-panel md:overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  )
}
