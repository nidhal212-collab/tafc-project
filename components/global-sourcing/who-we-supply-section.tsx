"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { CLIENT_SECTORS } from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

const EDGE_PAD =
  "ps-6 pe-6 lg:ps-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))] lg:pe-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]"

/**
 * Industries gallery: a full-bleed, snap-scrolling rail of tall editorial
 * cards (native scroll = native momentum + rubber-banding on touch), with
 * explicit previous/next controls for pointer and keyboard users.
 */
export function WhoWeSupplySection() {
  const t = useTranslations("globalSourcing.whoWeSupply")
  const railRef = useRef<HTMLUListElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const updateEdges = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const max = rail.scrollWidth - rail.clientWidth
    const pos = Math.abs(rail.scrollLeft) // RTL reports negative offsets
    setCanPrev(pos > 4)
    setCanNext(pos < max - 4)
  }, [])

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    updateEdges()
    rail.addEventListener("scroll", updateEdges, { passive: true })
    window.addEventListener("resize", updateEdges)
    return () => {
      rail.removeEventListener("scroll", updateEdges)
      window.removeEventListener("resize", updateEdges)
    }
  }, [updateEdges])

  const scrollByCard = (direction: 1 | -1) => {
    const rail = railRef.current
    if (!rail) return
    const card = rail.querySelector("li")
    const step = card ? card.getBoundingClientRect().width + 20 : rail.clientWidth * 0.8
    const isRtl = getComputedStyle(rail).direction === "rtl"
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    rail.scrollBy({
      left: step * direction * (isRtl ? -1 : 1),
      behavior: prefersReduced ? "auto" : "smooth",
    })
  }

  const navButton =
    "inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-tafc-ink/15 bg-tafc-paper text-tafc-ink transition-[background-color,color,border-color,opacity,transform] duration-150 hover:border-tafc-ink hover:bg-tafc-ink hover:text-white active:scale-[0.94] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"

  return (
    <SectionShell
      id="who-we-supply"
      tone="salt"
      contained={false}
      className="scroll-mt-24 border-b border-tafc-ink/10"
    >
      <div className="container-tafc flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <SectionIntro
          tone="salt"
          title={t("title")}
          deck={t("deck")}
          size="h1"
          className="max-w-2xl"
        />
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            aria-label={t("prev")}
            aria-controls="who-we-supply-rail"
            className={navButton}
          >
            <ArrowLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            aria-label={t("next")}
            aria-controls="who-we-supply-rail"
            className={navButton}
          >
            <ArrowRight aria-hidden="true" className="size-5 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <ul
        id="who-we-supply-rail"
        ref={railRef}
        className={cn(
          "rail scrollbar-hide mt-12 gap-5 pb-2 lg:mt-14",
          "scroll-ps-6 lg:scroll-ps-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]",
          EDGE_PAD
        )}
      >
        {CLIENT_SECTORS.map((sector, index) => (
          <li
            key={sector.id}
            className="w-[78%] sm:w-[46%] lg:w-[calc((min(100vw,84rem)-5rem-2.5rem)/3.3)]"
          >
            <Reveal delay={Math.min(index, 3) * 0.06} className="h-full">
              <article className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-tafc-ink">
                <Image
                  src={sector.image}
                  alt={t(`sectors.${sector.id}.imageAlt`)}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 30vw"
                  className="photo-grade object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-tafc-ink/95 via-tafc-ink/25 to-transparent"
                />
                <span className="absolute start-5 top-5 font-display text-index text-white/80 tabular">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                  <span className="block text-[0.7rem] font-medium tracking-[0.14em] text-tafc-accent-bright uppercase">
                    {t(`sectors.${sector.id}.subtitle`)}
                  </span>
                  <h3 className="mt-2 font-display text-h2 text-balance text-white">
                    {t(`sectors.${sector.id}.title`)}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="index-rule index-rule-ink mt-5 w-full"
                  />
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
