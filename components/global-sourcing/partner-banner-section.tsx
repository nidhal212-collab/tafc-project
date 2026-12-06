"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { ArrowRight } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { DataLabel } from "@/components/ui/spec"

interface PartnerBannerSectionProps {
  onSelectInquiryType: (type: "Supplier" | "Buyer") => void
}

export function PartnerBannerSection({
  onSelectInquiryType,
}: PartnerBannerSectionProps) {
  const t = useTranslations("globalSourcing.partnerBanner")

  return (
    <SectionShell
      id="become-partner"
      tone="ink"
      className="scroll-mt-24 border-b border-white/10"
    >
      {/* Background logistics plate under architectural ink scrim */}
      <Image
        src="/Terminal.webp"
        alt={t("imageAlt")}
        fill
        sizes="100vw"
        className="photo-grade -z-20 object-cover object-center opacity-45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-tafc-ink via-tafc-ink/85 to-tafc-ink/55"
      />

      <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <SectionIntro
            tone="ink"
            title={t("title")}
            deck={t("deck")}
            size="display"
          />
        </div>

        {/* Interactive Dual-Path Role Cards */}
        <Reveal delay={0.08} className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
          <div className="flex flex-col justify-between glass-surface-ink rounded-sm border border-white/15 border-t-white/30 bg-white/[0.06] p-6 shadow-[0_40px_80px_-50px_rgb(0_0_0/0.8)] backdrop-blur-2xl backdrop-saturate-150 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-white/30 motion-reduce:hover:translate-y-0 sm:p-8">
            <div>
              <DataLabel tone="ink" className="text-tafc-accent-bright">
                {t("supplierCardLabel")}
              </DataLabel>
              <p className="mt-3 text-body text-pretty text-white/80">
                {t("supplierDesc")}
              </p>
            </div>
            <div className="mt-7">
              <Button
                type="button"
                size="xl"
                variant="salt"
                onClick={() => onSelectInquiryType("Supplier")}
                className="w-full cursor-pointer"
              >
                <span>{t("supplierCta")}</span>
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between glass-surface-ink rounded-sm border border-white/15 border-t-white/30 bg-white/[0.06] p-6 shadow-[0_40px_80px_-50px_rgb(0_0_0/0.8)] backdrop-blur-2xl backdrop-saturate-150 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-white/30 motion-reduce:hover:translate-y-0 sm:p-8">
            <div>
              <DataLabel tone="ink" className="text-tafc-accent-bright">
                {t("buyerCardLabel")}
              </DataLabel>
              <p className="mt-3 text-body text-pretty text-white/80">
                {t("buyerDesc")}
              </p>
            </div>
            <div className="mt-7">
              <Button
                type="button"
                size="xl"
                variant="onInk"
                onClick={() => onSelectInquiryType("Buyer")}
                className="w-full cursor-pointer"
              >
                <span>{t("buyerCta")}</span>
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  )
}
