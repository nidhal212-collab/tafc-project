import type React from "react"
import type { Metadata, Viewport } from "next"
import { Schibsted_Grotesk, Cairo, Almarai, Fraunces } from "next/font/google"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/toaster"
import { routing, localeMetadata, type Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import "../globals.css"

const schibsted = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-schibsted",
  display: "swap",
})

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
})

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["300", "400", "700"],
  variable: "--font-almarai",
  display: "swap",
})

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
})

export const viewport: Viewport = {
  themeColor: "#f7f8f8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const messages = await import(`../../messages/${locale}.json`)
  const seo = messages.seo || {}
  const baseUrl = "https://tafc.tn"

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: seo.title || "TAFC - The Tunisian Algerian Fish Company",
      template: seo.titleTemplate || "%s | TAFC",
    },
    description: seo.description || "Premium B2B seafood supplier",
    keywords: [
      "produits de la mer",
      "grossiste poisson",
      "fournisseur B2B",
      "export tunisie",
      "export algerie",
      "poulpe méditerranée",
      "crevettes royales",
      "fruits de mer",
      "HORECA",
      "poisson frais",
      "seafood export",
      "mediterranean fish",
    ],
    authors: [{ name: "TAFC - The Tunisian Algerian Fish Company" }],
    creator: "TAFC",
    publisher: "TAFC",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ar" ? "ar_SA" : locale === "en" ? "en_US" : "fr_FR",
      url: baseUrl,
      siteName: "TAFC - The Tunisian Algerian Fish Company",
      title: seo.ogTitle || "TAFC - Premium Seafood Excellence",
      description: seo.ogDescription || "Premium seafood from Tunisia and Algeria",
      images: [
        {
          url: "/products-hero-seafood-display.jpg",
          width: 1200,
          height: 630,
          alt: "TAFC - Premium Seafood",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.ogTitle || "TAFC - Premium Seafood",
      description: seo.twitterDescription || "Premium seafood export",
      images: ["/products-hero-seafood-display.jpg"],
    },
    icons: {
      icon: [{ url: "/logo.png", type: "image/png" }],
      apple: [{ url: "/logo.png", type: "image/png" }],
    },
    manifest: "/manifest.json",
    alternates: {
      canonical: locale === "fr" ? baseUrl : `${baseUrl}/${locale}`,
      languages: {
        fr: baseUrl,
        en: `${baseUrl}/en`,
        ar: `${baseUrl}/ar`,
      },
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params

  if (!routing.locales.includes(locale as Locale)) {
    notFound()
  }

  setRequestLocale(locale)
  const messages = await getMessages()
  const direction = localeMetadata[locale as Locale]?.direction || "ltr"

  return (
    <html
      lang={locale}
      dir={direction}
      className={cn(
        "scroll-smooth",
        schibsted.variable,
        cairo.variable,
        almarai.variable,
        fraunces.variable
      )}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={cn(
          "font-sans antialiased min-h-screen bg-tafc-salt text-tafc-ink",
          "selection:bg-tafc-ink selection:text-white"
        )}
      >
        <a
          href="#main-content"
          className="sr-only z-[100] bg-tafc-ink px-6 py-3 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:flex focus:items-center focus:outline-2 focus:outline-offset-2 focus:outline-tafc-accent"
        >
          Skip to content
        </a>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
        <div aria-hidden="true" className="grain-overlay" />
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}