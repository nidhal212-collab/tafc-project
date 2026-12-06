"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { Anchor, ArrowRight, Storefront } from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"

interface PartnerBannerSectionProps {
  onSelectInquiryType: (type: "Supplier" | "Buyer") => void
}

/**
 * Architectural dark-ink partnership anchor.
 * Pairs a clean vertical editorial statement and unobstructed panoramic port
 * photograph with a full-width, split interactive corridor selector so both
 * Supplier and Buyer paths carry equal weight without nested card clutter.
 */
export function PartnerBannerSection({
  onSelectInquiryType,
}: PartnerBannerSectionProps) {
  const t = useTranslations("globalSourcing.partnerBanner")

  const paths = [
    {
      type: "Supplier" as const,
      icon: Anchor,
      label: t("supplierCardLabel"),
      cta: t("supplierCta"),
      desc: t("supplierDesc"),
    },
    {
      type: "Buyer" as const,
      icon: Storefront,
      label: t("buyerCardLabel"),
      cta: t("buyerCta"),
      desc: t("buyerDesc"),
    },
  ] as const

  return (
    <SectionShell
      id="become-partner"
      tone="ink"
      className="scroll-mt-24 border-b border-white/10"
    >
      {/* ---- Top Editorial Statement + Crisp Panoramic Plate -------------- */}
      <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionIntro
            tone="ink"
            title={t("title")}
            deck={t("deck")}
            size="display"
            className="max-w-2xl"
          />
        </div>

        <Reveal delay={0.08} className="lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-white/15 bg-tafc-ink-raised">
            <Image
              src="/Terminal.webp"
              alt={t("imageAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="photo-grade object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-tafc-ink/45 via-transparent to-transparent"
            />
          </div>
        </Reveal>
      </div>

      {/* ---- Bottom Full-Width Architectural Dual-Corridor Selector ------- */}
      <Reveal delay={0.12} className="mt-14 border-t border-white/15 lg:mt-16">
        <div className="grid grid-cols-1 divide-y divide-white/12 md:grid-cols-2 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
          {paths.map(({ type, icon: Icon, label, cta, desc }, index) => (
            <button
              key={type}
              type="button"
              onClick={() => onSelectInquiryType(type)}
              className={[
                "group relative flex w-full cursor-pointer flex-col justify-between py-9 text-start transition-transform duration-150 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent-bright sm:py-11",
                index === 0 ? "md:pe-10 lg:pe-14" : "md:ps-10 lg:ps-14",
              ].join(" ")}
            >
              {/* Top role metadata + tactile circular action arrow */}
              <div className="flex w-full items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2.5 text-data text-tafc-accent-bright uppercase">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span>{label}</span>
                </span>

                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:border-white group-hover:bg-white group-hover:text-tafc-ink group-active:scale-[0.94]"
                >
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                </span>
              </div>

              {/* Action headline & description */}
              <div className="mt-7 sm:mt-8">
                <h3 className="font-display text-h2 text-white transition-colors duration-200 group-hover:text-tafc-accent-bright">
                  {cta}
                </h3>
                <p className="mt-3 max-w-md text-body text-pretty text-white/65 transition-colors duration-200 group-hover:text-white/80">
                  {desc}
                </p>
              </div>

              {/* Subtle bottom rule highlight on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-tafc-accent-bright transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-x-100 motion-reduce:transition-none rtl:origin-right"
              />
            </button>
          ))}
        </div>
      </Reveal>
    </SectionShell>
  )
}
