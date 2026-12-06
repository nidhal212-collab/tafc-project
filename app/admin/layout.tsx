import type React from "react"
import type { Metadata } from "next"
import { Schibsted_Grotesk } from "next/font/google"
import { Toaster } from "@/components/ui/toaster"
import "../globals.css"

const schibsted = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-schibsted",
  display: "swap",
})

export const metadata: Metadata = {
  title: "TAFC Commercial Desk | Admin",
  description: "Internal TAFC Global Sourcing inquiry management portal.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={schibsted.variable}>
      <body className="min-h-[100dvh] bg-tafc-salt font-sans text-tafc-ink antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
