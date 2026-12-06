import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import {
  SourcingInquiryPageView,
  type InquiryTypeOption,
} from "@/components/global-sourcing/sourcing-inquiry-page-view"
import type { ProductInterestOption } from "@/lib/global-sourcing-data"

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ role?: string; product?: string }>
}

function parseRole(raw?: string): InquiryTypeOption | "" {
  const normalized = raw?.trim().toLowerCase()
  if (normalized === "supplier") return "Supplier"
  if (normalized === "buyer") return "Buyer"
  return ""
}

function parseProduct(raw?: string): ProductInterestOption | "" {
  const normalized = raw?.trim().toLowerCase()
  if (
    normalized === "yellowfin" ||
    normalized === "yellowfin-tuna-loins" ||
    normalized === "yellowfin tuna loins"
  ) {
    return "Yellowfin Tuna Loins"
  }
  if (
    normalized === "skipjack" ||
    normalized === "skipjack-tuna-loins" ||
    normalized === "skipjack tuna loins"
  ) {
    return "Skipjack Tuna Loins"
  }
  if (normalized === "other") return "Other"
  return ""
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({
    locale,
    namespace: "globalSourcing.inquiry.seo",
  })
  const baseUrl = "https://tafc.tn"
  const pathPrefix = locale === "fr" ? "" : `/${locale}`
  const pageUrl = `${baseUrl}${pathPrefix}/global-sourcing/inquiry`
  const title = t("title")
  const description = t("description")

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: pageUrl,
      languages: {
        fr: `${baseUrl}/global-sourcing/inquiry`,
        en: `${baseUrl}/en/global-sourcing/inquiry`,
        ar: `${baseUrl}/ar/global-sourcing/inquiry`,
      },
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "TAFC - The Tunisian Algerian Fish Company",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export default async function GlobalSourcingInquiryPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params
  const query = await searchParams
  setRequestLocale(locale)

  const initialRole = parseRole(query.role)
  const initialProduct = parseProduct(query.product)

  let initialProductLabel = ""
  if (initialProduct) {
    const t = await getTranslations({
      locale,
      namespace: "globalSourcing.inquiry.form.productOptions",
    })
    initialProductLabel = t(initialProduct)
  }

  return (
    <>
      <Header />
      <SourcingInquiryPageView
        initialRole={initialRole}
        initialProduct={initialProduct}
        initialProductLabel={initialProductLabel}
      />
      <Footer />
    </>
  )
}
