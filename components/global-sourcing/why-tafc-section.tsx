"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import {
  Briefcase,
  GlobeHemisphereEast,
  Handshake,
  ShieldCheck,
} from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { WHY_TAFC_ITEMS, type WhyTafcItem } from "@/lib/global-sourcing-data"

const WHY_ICONS: Record<WhyTafcItem["icon"], React.ElementType> = {
  globe: GlobeHemisphereEast,
  shield: ShieldCheck,
  briefcase: Briefcase,
  handshake: Handshake,
}

/**
 * Bento layout: one hero photograph anchors four proof tiles. The photo
 * tile carries the section's emotional weight so the tiles can stay terse.
 */
export function WhyTafcSection() {
  const t = useTranslations("globalSourcing.whyTafc")

  return (
    <SectionShell
      id="why-tafc"
      tone="paper"
      className="scroll-mt-24 border-b border-tafc-ink/10"
    >
      <SectionIntro
        tone="paper"
        title={t("title")}
        deck={t("deck")}
        size="h1"
        className="max-w-2xl"
      />

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:grid-rows-2 lg:gap-5">
        {/* Photographic anchor tile */}
        <Reveal
          y={0}
          duration={0.45}
          amount="some"
          className="group relative min-h-[22rem] overflow-hidden rounded-sm bg-tafc-ink sm:col-span-2 lg:row-span-2 lg:min-h-0"
        >
          <Image
            src="/global-sourcing/tuna-fresh.jpg"
            alt={t("imageAlt")}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="photo-grade object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-tafc-ink/90 via-tafc-ink/30 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
            <span className="text-[0.68rem] font-medium tracking-[0.14em] text-tafc-accent-bright uppercase">
              {t("eyebrow")}
            </span>
            <p className="mt-3 max-w-md font-display text-h2 text-balance text-white">
              {t("imageCaption")}
            </p>
          </div>
        </Reveal>

        {WHY_TAFC_ITEMS.map((item, index) => {
          const Icon = WHY_ICONS[item.icon]
          return (
            <Reveal
              key={item.number}
              delay={0.04 + index * 0.04}
              duration={0.45}
              y={16}
              amount="some"
              className="group relative flex flex-col justify-between overflow-hidden rounded-sm border border-tafc-ink/10 bg-tafc-salt p-6 transition-[border-color,box-shadow] duration-300 hover:border-tafc-ink/20 hover:shadow-[0_30px_60px_-40px_rgb(10_15_41/0.35)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="flex size-11 items-center justify-center rounded-full bg-tafc-paper text-tafc-accent ring-1 ring-tafc-ink/10 transition-[background-color,color] duration-300 group-hover:bg-tafc-ink group-hover:text-tafc-accent-bright">
                  <Icon weight="regular" className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-index text-tafc-ink/40 tabular">
                  {item.number}
                </span>
              </div>

              <div className="mt-10">
                <h3 className="font-display text-h3 text-tafc-ink">
                  {t(`items.${item.number}.title`)}
                </h3>
                <p className="mt-2.5 text-body text-pretty text-tafc-ink/70">
                  {t(`items.${item.number}.description`)}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="index-rule absolute inset-x-0 bottom-0"
              />
            </Reveal>
          )
        })}
      </div>
    </SectionShell>
  )
}
