"use client"

import { useRef } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import { ArrowUpRight } from "@phosphor-icons/react"
import { SectionIntro } from "@/components/ui/section-intro"
import {
  SOURCING_JOURNEY_STEPS,
  type JourneyStep,
} from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

/**
 * Critically-damped spring (Apple Fluid Interfaces: damping ratio ≈ 1.0,
 * zero bounce) so discrete mouse-wheel ticks resolve into smooth, physical
 * depth transitions that remain 100% reversible mid-scroll.
 */
const DEPTH_SPRING = {
  stiffness: 300,
  damping: 36,
  mass: 0.3,
} as const

/** Desktop sticky top offsets (px): 88px base + 48px (h-12) per stacked card. */
const DESKTOP_BASE_TOP_PX = 88
const DESKTOP_STEP_PX = 48

interface StageCardProps {
  step: JourneyStep
  index: number
  total: number
  stackProgress: MotionValue<number>
  reduceMotion: boolean
  title: string
  description: string
  tag: string
  location: string
  imageAlt: string
  highlights: [string, string, string]
  onSelectCard: (index: number, cardEl: HTMLElement | null) => void
}

function JourneyStageCard({
  step,
  index,
  total,
  stackProgress,
  reduceMotion,
  title,
  description,
  tag,
  location,
  imageAlt,
  highlights,
  onSelectCard,
}: StageCardProps) {
  const cardRef = useRef<HTMLLIElement>(null)

  // Progressive 3D deck recession as subsequent cards glide over this one
  const isLast = index === total - 1
  const recessionStart = index / total
  const targetScale = 1 - (total - 1 - index) * 0.022

  const cardScale = useTransform(
    stackProgress,
    [recessionStart, 1],
    [1, isLast ? 1 : targetScale]
  )
  const bodyDimOpacity = useTransform(
    stackProgress,
    [recessionStart, Math.min(1, recessionStart + 1 / total)],
    [0, isLast ? 0 : 0.42]
  )

  // Subtle entrance settle on the photograph as the card rises into place
  const { scrollYProgress: enterProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "start 20%"],
  })
  const imageScale = useTransform(enterProgress, [0, 1], [1.08, 1])

  // CSS variables let mobile use a tighter deck offset while lg+ exposes the full 3rem (h-12) index strip
  const mobileTopRem = 4.5 + index * 0.65
  const desktopTopRem = 5.5 + index * 3

  return (
    <li
      ref={cardRef}
      style={
        reduceMotion
          ? undefined
          : ({
              zIndex: index + 1,
              "--mobile-top": `${mobileTopRem}rem`,
              "--desktop-top": `${desktopTopRem}rem`,
            } as React.CSSProperties)
      }
      className={cn(
        "relative",
        !reduceMotion &&
          "sticky top-[var(--mobile-top)] lg:top-[var(--desktop-top)]"
      )}
    >
      <motion.article
        style={reduceMotion ? undefined : { scale: cardScale }}
        className="origin-top overflow-hidden rounded-[24px] border border-white/14 border-t-white/28 bg-[#0d1433] shadow-[0_-24px_60px_-20px_rgb(4_7_20/0.9),0_32px_64px_-32px_rgb(4_7_20/0.85)] will-change-transform"
      >
        {/* ---- Precision Top Strip (remains exposed when stacked) -------- */}
        <button
          type="button"
          onClick={() => onSelectCard(index, cardRef.current)}
          className="group flex h-11 w-full cursor-pointer items-center justify-between gap-4 border-b border-white/12 bg-[#0b112c] px-6 text-start transition-colors duration-200 hover:bg-[#111b42] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-tafc-accent-bright sm:px-7 lg:h-12 lg:px-9"
        >
          <span className="truncate text-[0.72rem] font-medium tracking-[0.14em] text-white/90 uppercase transition-colors group-hover:text-white">
            {title}
          </span>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-[0.68rem] tracking-[0.12em] text-white/55 uppercase sm:inline">
              {location}
            </span>
            <span className="rounded-full border border-white/14 bg-white/[0.04] px-2.5 py-0.5 text-[0.64rem] font-medium tracking-[0.1em] text-tafc-accent-bright uppercase sm:hidden">
              {tag}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 text-white/40 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-tafc-accent-bright rtl:-scale-x-100"
            />
          </div>
        </button>

        {/* ---- Split Editorial Body + Rounded Framed Photography --------- */}
        <div className="relative grid grid-cols-1 lg:min-h-[26.5rem] lg:grid-cols-12">
          {/* Progressive depth dimming overlay as next card covers this body */}
          {!reduceMotion && !isLast && (
            <motion.div
              aria-hidden="true"
              style={{ opacity: bodyDimOpacity }}
              className="pointer-events-none absolute inset-0 z-20 bg-tafc-ink"
            />
          )}

          {/* Start Column: Editorial Copy & Clean Ruled Spec Lines */}
          <div className="order-2 flex flex-col justify-between p-6 sm:p-8 lg:order-1 lg:col-span-6 lg:p-10 xl:p-12">
            <div>
              <span className="font-display text-[clamp(2.25rem,3.4vw,3.25rem)] leading-none font-normal tracking-[-0.04em] text-tafc-accent-bright tabular">
                {step.number}
              </span>

              <h3 className="mt-4 font-display text-h2 text-balance text-white">
                {title}
              </h3>

              <p className="mt-3.5 max-w-md text-body leading-relaxed text-pretty text-white/72">
                {description}
              </p>
            </div>

            {/* 3 Clean Ruled Specification Rows */}
            <ul className="mt-7 divide-y divide-white/10 border-t border-white/10">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="py-2.5 text-meta font-medium text-white/88"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* End Column: Concentric Rounded Photography Frame */}
          <div className="order-1 p-4 pb-0 sm:p-6 sm:pb-0 lg:order-2 lg:col-span-6 lg:p-6 lg:ps-2">
            <div className="relative aspect-[16/10] h-full w-full overflow-hidden rounded-[18px] bg-tafc-ink ring-1 ring-white/12 lg:aspect-auto lg:min-h-[23rem]">
              <motion.div
                style={reduceMotion ? undefined : { scale: imageScale }}
                className="absolute inset-0 origin-center will-change-transform"
              >
                <Image
                  src={step.image}
                  alt={imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="photo-grade object-cover"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </motion.article>
    </li>
  )
}

/**
 * "From Source to Market" — Scroll-driven sticky stacking ledger on TAFC deep
 * marine ink with concentric rounded cards and photography.
 */
export function JourneySection() {
  const t = useTranslations("globalSourcing.journey")
  const reduceMotion = useReducedMotion() ?? false
  const stackRef = useRef<HTMLOListElement>(null)

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start 12%", "end 85%"],
  })
  const smoothStackProgress = useSpring(scrollYProgress, DEPTH_SPRING)

  const handleSelectCard = (index: number, cardEl: HTMLElement | null) => {
    const stackEl = stackRef.current
    if (!stackEl || !cardEl) return

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches
    const stickyTopPx = isDesktop
      ? DESKTOP_BASE_TOP_PX + index * DESKTOP_STEP_PX
      : 72 + index * 10

    const stackDocumentTop =
      window.scrollY + stackEl.getBoundingClientRect().top
    const targetScrollY = stackDocumentTop + cardEl.offsetTop - stickyTopPx

    window.scrollTo({
      top: Math.max(0, targetScrollY),
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }

  const total = SOURCING_JOURNEY_STEPS.length

  return (
    <section
      id="source-to-market"
      className="relative scroll-mt-24 border-b border-white/10 bg-tafc-ink py-20 text-white md:py-28 lg:py-32"
    >
      <div className="container-tafc">
        {/* ---- Section Header + Ruled Corridor Metadata ------------------ */}
        <div className="flex flex-col gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
          <SectionIntro
            tone="ink"
            title={t("title")}
            deck={t("deck")}
            size="h1"
            className="max-w-2xl"
          />

          <div className="flex items-center gap-4 text-data text-white/65 uppercase">
            <span>{t("corridorStart")}</span>
            <span aria-hidden="true" className="h-px w-10 bg-tafc-accent-bright" />
            <span className="text-tafc-accent-bright">{t("corridorEnd")}</span>
          </div>
        </div>

        {/* ---- Sticky Stacking Scroll Cards ------------------------------ */}
        <ol
          ref={stackRef}
          className="relative mt-12 flex flex-col gap-10 lg:mt-16 lg:gap-16"
        >
          {SOURCING_JOURNEY_STEPS.map((step, index) => (
            <JourneyStageCard
              key={step.number}
              step={step}
              index={index}
              total={total}
              stackProgress={smoothStackProgress}
              reduceMotion={reduceMotion}
              title={t(`steps.${step.number}.title`)}
              description={t(`steps.${step.number}.description`)}
              tag={t(`steps.${step.number}.tag`)}
              location={t(`steps.${step.number}.location`)}
              imageAlt={t(`steps.${step.number}.imageAlt`)}
              highlights={[
                t(`steps.${step.number}.h1`),
                t(`steps.${step.number}.h2`),
                t(`steps.${step.number}.h3`),
              ]}
              onSelectCard={handleSelectCard}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
