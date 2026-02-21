
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VC Sourcing Intelligence",
  description: "AI-powered VC discovery and enrichment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex h-screen overflow-hidden p-4 gap-4">
          <Sidebar />
          <main className="flex-1 overflow-auto frost-panel">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
