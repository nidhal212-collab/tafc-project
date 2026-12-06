"use client"

import { useCallback } from "react"
import { useRouter } from "@/i18n/navigation"
import { HeroSection } from "./hero-section"
import { OriginSection } from "./origin-section"
import { TunaSelectionSection } from "./tuna-selection-section"
import { JourneySection } from "./journey-section"
import { WhyTafcSection } from "./why-tafc-section"
import { WhoWeSupplySection } from "./who-we-supply-section"
import { PartnerBannerSection } from "./partner-banner-section"
import { QualityFilmSection } from "./quality-film-section"
import { SourcingFaqSection } from "./sourcing-faq-section"
import type { ProductInterestOption } from "@/lib/global-sourcing-data"

const PRODUCT_QUERY_SLUGS: Record<ProductInterestOption, string> = {
  "Yellowfin Tuna Loins": "yellowfin",
  "Skipjack Tuna Loins": "skipjack",
  Other: "other",
}

export function GlobalSourcingView() {
  const router = useRouter()

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (!element) return
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    })
  }, [])

  const handleRequestProductInfo = useCallback(
    (productInterest: ProductInterestOption) => {
      const slug = PRODUCT_QUERY_SLUGS[productInterest]
      router.push(`/global-sourcing/inquiry?role=buyer&product=${slug}`)
    },
    [router]
  )

  const handlePartnerInquiryType = useCallback(
    (type: "Supplier" | "Buyer") => {
      const role = type === "Supplier" ? "supplier" : "buyer"
      router.push(`/global-sourcing/inquiry?role=${role}`)
    },
    [router]
  )

  return (
    <main id="main-content" className="relative min-h-screen bg-tafc-salt text-tafc-ink">
      <HeroSection
        onDiscoverClick={() => scrollToSection("our-origin")}
        onPartnerClick={() => scrollToSection("become-partner")}
      />
      <OriginSection />
      <TunaSelectionSection
        onRequestInformation={handleRequestProductInfo}
      />
      <JourneySection />
      <WhyTafcSection />
      <QualityFilmSection />
      <WhoWeSupplySection />
      <PartnerBannerSection
        onSelectInquiryType={handlePartnerInquiryType}
      />
      <SourcingFaqSection />
    </main>
  )
}
