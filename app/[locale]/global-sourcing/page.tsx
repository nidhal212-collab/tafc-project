import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { GlobalSourcingView } from "@/components/global-sourcing/global-sourcing-view"

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "globalSourcing.seo" })
  const baseUrl = "https://tafc.tn"
  const pathPrefix = locale === "fr" ? "" : `/${locale}`
  const pageUrl = `${baseUrl}${pathPrefix}/global-sourcing`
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
        fr: `${baseUrl}/global-sourcing`,
        en: `${baseUrl}/en/global-sourcing`,
        ar: `${baseUrl}/ar/global-sourcing`,
      },
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "TAFC - The Tunisian Algerian Fish Company",
      type: "website",
      images: [
        {
          url: "/global-sourcing/hero-yellowfin-tuna.jpg",
          width: 1280,
          height: 720,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/global-sourcing/hero-yellowfin-tuna.jpg"],
    },
  }
}

export default async function GlobalSourcingPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <>
      <Header />
      <GlobalSourcingView />
      <Footer />
    </>
  )
}
