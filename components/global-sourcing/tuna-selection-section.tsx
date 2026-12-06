"use client"

import { useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { ArrowRight, MagnifyingGlassPlus } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/ui/reveal"
import { SectionIntro } from "@/components/ui/section-intro"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  TUNA_SELECTION_ITEMS,
  type ProductInterestOption,
  type TunaSelectionItem,
} from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

interface TunaSelectionSectionProps {
  onRequestInformation: (
    productInterest: ProductInterestOption,
    productName: string
  ) => void
}

function TunaLoinCard({
  item,
  name,
  species,
  imageAlt,
  description,
  specs,
  inspectLabel,
  inspectAria,
  requestLabel,
  onInspect,
  onRequestInformation,
}: {
  item: TunaSelectionItem
  name: string
  species: string
  imageAlt: string
  description: string
  specs: { label: string; value: string }[]
  inspectLabel: string
  inspectAria: string
  requestLabel: string
  onInspect: (item: TunaSelectionItem) => void
  onRequestInformation: (
    productInterest: ProductInterestOption,
    productName: string
  ) => void
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-tafc-ink/10 bg-tafc-paper shadow-[0_1px_0_rgb(10_15_41/0.04)] transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:border-tafc-ink/20 hover:shadow-[0_40px_80px_-48px_rgb(10_15_41/0.45)] motion-reduce:hover:translate-y-0">
      <button
        type="button"
        onClick={() => onInspect(item)}
        aria-label={inspectAria}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-tafc-ink text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"
      >
        <Image
          src={item.image}
          alt={imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 560px"
          className={cn(
            "photo-grade object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
            item.imagePosition
          )}
        />
        <span
          className={cn(
            "glass-surface-ink absolute end-4 bottom-4 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/25 bg-tafc-ink/60 px-3.5 py-1.5 text-[0.7rem] font-medium tracking-[0.08em] text-white uppercase backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform] duration-200 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100",
            "[@media(prefers-reduced-transparency:reduce)]:bg-tafc-ink [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
          )}
        >
          <MagnifyingGlassPlus
            aria-hidden="true"
            className="size-3.5 text-tafc-accent-bright"
          />
          {inspectLabel}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <span className="text-meta italic text-tafc-accent">{species}</span>

        <h3 className="mt-2 font-display text-h3 font-medium tracking-[0.01em] text-tafc-ink">
          {name}
        </h3>

        <p className="mt-3 flex-1 text-body text-pretty text-tafc-ink/70">
          {description}
        </p>

        <dl className="mt-5 divide-y divide-tafc-ink/10 border-t border-tafc-ink/10">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-center justify-between gap-4 py-2.5 text-meta"
            >
              <dt className="tracking-[0.08em] text-tafc-ink/60 uppercase">
                {spec.label}
              </dt>
              <dd className="text-end font-medium text-tafc-ink">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <Button
            type="button"
            variant="ink"
            size="lg"
            onClick={() => onRequestInformation(item.productInterest, name)}
            className="w-full cursor-pointer sm:w-auto"
          >
            <span>{requestLabel}</span>
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="index-rule absolute inset-x-0 bottom-0"
      />
    </article>
  )
}

export function TunaSelectionSection({
  onRequestInformation,
}: TunaSelectionSectionProps) {
  const t = useTranslations("globalSourcing.selection")
  const [inspectedItem, setInspectedItem] =
    useState<TunaSelectionItem | null>(null)

  const items = TUNA_SELECTION_ITEMS.filter((item) => item.enabled)

  const sharedSpecs = [
    { label: t("specOriginLabel"), value: t("specOriginValue") },
  ]

  return (
    <section
      id="tuna-selection"
      className="relative isolate scroll-mt-24 overflow-clip bg-tafc-salt text-tafc-ink"
    >
      {/* ---- Top Nautical Current Divider (Origin paper -> Selection salt) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mt-px w-full select-none leading-none"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="block h-12 w-full sm:h-16 lg:h-20"
        >
          {/* Seamless paper-to-salt curved horizon */}
          <path
            d="M0,0 L1440,0 L1440,26 C1160,26 980,60 720,60 C460,60 280,26 0,26 Z"
            fill="var(--tafc-paper)"
          />
          {/* Braided counter-current teal contour */}
          <path
            d="M0,48 C320,48 500,20 720,20 C940,20 1120,48 1440,48"
            fill="none"
            stroke="var(--tafc-accent)"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          {/* Primary boundary hairline */}
          <path
            d="M0,26 C280,26 460,60 720,60 C980,60 1160,26 1440,26"
            fill="none"
            stroke="var(--tafc-ink)"
            strokeOpacity="0.11"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {/* Unstretched centered nautical meridian diamond */}
        <span className="absolute top-[75%] left-1/2 flex size-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center border border-tafc-accent/35 bg-tafc-paper">
          <span className="size-1 bg-tafc-accent" />
        </span>
      </div>

      <div className="container-tafc pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        {/* ---- Section Header --------------------------------------------- */}
        <div className="pb-10 md:pb-12">
          <SectionIntro
            tone="salt"
            align="center"
            title={t("title")}
            deck={t("deck")}
            size="h1"
            className="mx-auto max-w-2xl"
          />
        </div>

        {/* ---- Two-Column Tuna Loin Showcase ------------------------------ */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {items.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.08} className="h-full">
              <TunaLoinCard
                key={item.id}
                item={item}
                name={t(`items.${item.id}.name`)}
                species={t(`items.${item.id}.species`)}
                imageAlt={t(`items.${item.id}.imageAlt`)}
                description={t(`items.${item.id}.description`)}
                specs={sharedSpecs}
                inspectLabel={t("inspect")}
                inspectAria={t("inspectAria", {
                  name: t(`items.${item.id}.name`),
                })}
                requestLabel={t("requestInfo")}
                onInspect={setInspectedItem}
                onRequestInformation={onRequestInformation}
              />
            </Reveal>
          ))}
        </div>
      </div>

      {/* ---- Bottom Deep-Ocean Swell Divider (Selection salt -> Journey ink) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative -mb-px w-full select-none leading-none"
      >
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          className="block h-14 w-full sm:h-20 lg:h-24"
        >
          {/* Upper harmonic bathymetric current line */}
          <path
            d="M0,24 C320,24 520,56 780,50 C1040,44 1220,18 1440,22"
            fill="none"
            stroke="var(--tafc-accent)"
            strokeOpacity="0.24"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          {/* Subsurface ocean-teal wash */}
          <path
            d="M0,58 C260,34 520,30 780,48 C1040,66 1240,46 1440,34 L1440,96 L0,96 Z"
            fill="var(--tafc-accent)"
            fillOpacity="0.1"
          />
          {/* Deep maritime ink horizon seamlessly joining JourneySection */}
          <path
            d="M0,68 C300,84 580,42 900,52 C1150,60 1310,76 1440,64 L1440,96 L0,96 Z"
            fill="var(--tafc-ink)"
          />
          {/* Specular bright-teal rim along the ink crest */}
          <path
            d="M0,68 C300,84 580,42 900,52 C1150,60 1310,76 1440,64"
            fill="none"
            stroke="var(--tafc-accent-bright)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* ---- Format Inspector Dialog ------------------------------------ */}
      <Dialog
        open={Boolean(inspectedItem)}
        onOpenChange={(open) => {
          if (!open) setInspectedItem(null)
        }}
      >
        <DialogContent className="max-w-2xl overflow-hidden rounded-sm border-tafc-ink/15 bg-tafc-paper p-0 text-tafc-ink">
          {inspectedItem && (
            <div>
              <div className="relative aspect-[16/10] w-full bg-tafc-ink">
                <Image
                  src={inspectedItem.image}
                  alt={t(`items.${inspectedItem.id}.imageAlt`)}
                  fill
                  sizes="(max-width: 768px) 100vw, 672px"
                  className={cn("photo-grade object-cover", inspectedItem.imagePosition)}
                />
              </div>
              <div className="p-6 sm:p-8">
                <DialogHeader className="text-start">
                  <div className="mb-2">
                    <span className="text-meta italic text-tafc-accent">
                      {t(`items.${inspectedItem.id}.species`)}
                    </span>
                  </div>
                  <DialogTitle className="font-display text-h2 font-normal text-tafc-ink">
                    {t(`items.${inspectedItem.id}.name`)}
                  </DialogTitle>
                  <DialogDescription className="pt-2 text-body leading-relaxed text-tafc-ink/75">
                    {t(`items.${inspectedItem.id}.description`)}
                  </DialogDescription>
                </DialogHeader>

                <dl className="mt-6 divide-y divide-tafc-ink/10 border-y border-tafc-ink/10">
                  {sharedSpecs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-3 text-meta"
                    >
                      <dt className="tracking-[0.08em] text-tafc-ink/60 uppercase">
                        {spec.label}
                      </dt>
                      <dd className="text-end font-medium text-tafc-ink">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="onLight"
                    onClick={() => setInspectedItem(null)}
                    className="cursor-pointer"
                  >
                    {t("close")}
                  </Button>
                  <Button
                    type="button"
                    variant="ink"
                    onClick={() => {
                      const target = inspectedItem
                      setInspectedItem(null)
                      onRequestInformation(
                        target.productInterest,
                        t(`items.${target.id}.name`)
                      )
                    }}
                    className="cursor-pointer"
                  >
                    <span>{t("requestInfo")}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 rtl:rotate-180"
                    />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
