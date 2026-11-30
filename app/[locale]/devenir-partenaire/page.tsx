import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { PartnerView } from "./partner-view"

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "partnerPage.seo" })
  const baseUrl = "https://tafc.tn"
  const pathPrefix = locale === "fr" ? "" : `/${locale}`
  const title = t("title")
  const description = t("description")

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}${pathPrefix}/devenir-partenaire`,
      languages: {
        fr: `${baseUrl}/devenir-partenaire`,
        en: `${baseUrl}/en/devenir-partenaire`,
        ar: `${baseUrl}/ar/devenir-partenaire`,
      },
    },
    openGraph: {
      title: `${title} | TAFC`,
      description,
      url: `${baseUrl}${pathPrefix}/devenir-partenaire`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | TAFC`,
      description,
    },
  }
}

export default async function DevenirPartenairePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)

  return <PartnerView />
}
