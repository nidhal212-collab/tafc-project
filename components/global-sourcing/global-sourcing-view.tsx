"use client"

import { useCallback, useState } from "react"
import { HeroSection } from "./hero-section"
import { OriginSection } from "./origin-section"
import { TunaSelectionSection } from "./tuna-selection-section"
import { JourneySection } from "./journey-section"
import { WhyTafcSection } from "./why-tafc-section"
import { WhoWeSupplySection } from "./who-we-supply-section"
import { PartnerBannerSection } from "./partner-banner-section"
import { QualityFilmSection } from "./quality-film-section"
import { SourcingFaqSection } from "./sourcing-faq-section"
import {
  BusinessInquirySection,
  type InquiryTypeOption,
} from "./business-inquiry-section"
import type { ProductInterestOption } from "@/lib/global-sourcing-data"

export function GlobalSourcingView() {
  const [preselectedInquiryType, setPreselectedInquiryType] = useState<
    InquiryTypeOption | ""
  >("")
  const [preselectedProductInterest, setPreselectedProductInterest] = useState<
    ProductInterestOption | ""
  >("")
  const [preselectedProductNote, setPreselectedProductNote] = useState("")
  const [selectionVersion, setSelectionVersion] = useState(0)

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
    (productInterest: ProductInterestOption, productName: string) => {
      setPreselectedProductInterest(productInterest)
      setPreselectedProductNote(productName)
      setPreselectedInquiryType((prev) => prev || "Buyer")
      setSelectionVersion((v) => v + 1)
      scrollToSection("business-inquiry")
    },
    [scrollToSection]
  )

  const handlePartnerInquiryType = useCallback(
    (type: InquiryTypeOption) => {
      setPreselectedInquiryType(type)
      setSelectionVersion((v) => v + 1)
      scrollToSection("business-inquiry")
    },
    [scrollToSection]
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
      <BusinessInquirySection
        preselectedInquiryType={preselectedInquiryType}
        preselectedProductInterest={preselectedProductInterest}
        preselectedProductNote={preselectedProductNote}
        selectionVersion={selectionVersion}
      />
    </main>
  )
}
