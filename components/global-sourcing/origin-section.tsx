"use client"

import { useRef } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"
import { Boat } from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"

/**
 * Origin chapter: layered photography with gentle parallax depth, editorial
 * copy, and a corridor diagram whose route draws itself once in view.
 */
export function OriginSection() {
  const t = useTranslations("globalSourcing.origin")
  const reduceMotion = useReducedMotion()
  const plateRef = useRef<HTMLDivElement>(null)
  const corridorRef = useRef<HTMLDivElement>(null)
  const corridorInView = useInView(corridorRef, { once: true, amount: 0.5 })

  const { scrollYProgress } = useScroll({
    target: plateRef,
    offset: ["start end", "end start"],
  })
  const mainY = useTransform(scrollYProgress, [0, 1], [-30, 30])
  const insetY = useTransform(scrollYProgress, [0, 1], [40, -40])

  const draw = reduceMotion || corridorInView

  return (
    <SectionShell
      id="our-origin"
      tone="paper"
      className="scroll-mt-24 border-b border-tafc-ink/10"
    >
      <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-20">
        {/* ---- Layered photography ------------------------------------- */}
        <div ref={plateRef} className="relative lg:col-span-6">
          <Reveal y={0} className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-tafc-ink sm:aspect-[5/4] lg:aspect-[4/5]">
              <motion.div
                style={reduceMotion ? undefined : { y: mainY }}
                className="absolute -inset-y-10 inset-x-0"
              >
                <Image
                  src="/global-sourcing/indonesia-tuna-waters.jpg"
                  alt={t("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="photo-grade object-cover"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-tafc-ink/80 to-transparent"
              />
              <div className="absolute start-5 bottom-5 sm:start-7 sm:bottom-7">
                <span className="block text-[0.68rem] font-medium tracking-[0.14em] text-tafc-accent-bright uppercase">
                  {t("regionLabel")}
                </span>
                <span className="mt-1 block font-display text-h3 text-white">
                  {t("regionName")}
                </span>
              </div>
            </div>
          </Reveal>

          {/* Inset plate — floats over the main image on large screens */}
          <motion.div
            style={reduceMotion ? undefined : { y: insetY }}
            className="absolute -end-4 -top-8 hidden w-[42%] lg:block xl:-end-10"
          >
            <Reveal delay={0.15} y={30}>
              <div className="relative aspect-square overflow-hidden border-4 border-tafc-paper bg-tafc-ink shadow-[0_40px_80px_-40px_rgb(10_15_41/0.55)]">
                <Image
                  src="/global-sourcing/tuna-whole.jpg"
                  alt=""
                  fill
                  sizes="280px"
                  className="photo-grade object-cover"
                />
              </div>
            </Reveal>
          </motion.div>
        </div>

        {/* ---- Narrative + corridor ------------------------------------ */}
        <div className="lg:col-span-6">
          <SectionIntro
            tone="paper"
            title={t("title")}
            deck={t("lead")}
            size="h1"
          />

          <Reveal delay={0.08}>
            <p className="mt-5 measure text-body text-pretty text-tafc-ink/70">
              {t("body")}
            </p>
          </Reveal>

          {/* Corridor diagram */}
          <Reveal delay={0.12}>
            <div
              ref={corridorRef}
              role="img"
              aria-label={t("corridorAria")}
              className="mt-10 rounded-sm border border-tafc-ink/10 bg-tafc-salt p-6 sm:p-7"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[0.68rem] font-medium tracking-[0.14em] text-tafc-accent uppercase">
                  {t("corridorTitle")}
                </span>
                <span className="text-meta text-tafc-ink/60">{t("corridorSub")}</span>
              </div>

              <div className="relative mt-8 h-10" aria-hidden="true">
                {/* Base dashed route */}
                <div className="absolute inset-x-[6px] top-1/2 h-px -translate-y-1/2 border-t border-dashed border-tafc-ink/20" />
                {/* Drawn route */}
                <motion.div
                  initial={{ scaleX: reduceMotion ? 1 : 0 }}
                  animate={{ scaleX: draw ? 1 : 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.2 }
                  }
                  className="absolute inset-x-[6px] top-1/2 h-[2px] -translate-y-1/2 origin-left bg-gradient-to-r from-tafc-accent via-tafc-accent-bright to-tafc-accent rtl:origin-right"
                />
                {/* Origin / destination nodes */}
                <span className="absolute start-0 top-1/2 size-3 -translate-y-1/2 rounded-full bg-tafc-accent ring-4 ring-tafc-accent/15" />
                <span className="absolute end-0 top-1/2 size-3 -translate-y-1/2 rounded-full bg-tafc-ink ring-4 ring-tafc-ink/10" />
                {/* Vessel travelling the route */}
                <motion.span
                  initial={{ insetInlineStart: reduceMotion ? "50%" : "0%" }}
                  animate={{ insetInlineStart: draw ? "50%" : "0%" }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.2 }
                  }
                  className="absolute top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-tafc-ink/10 bg-tafc-paper text-tafc-accent shadow-[0_8px_20px_-8px_rgb(10_15_41/0.35)] rtl:translate-x-1/2"
                >
                  <Boat weight="regular" className="size-5" />
                </motion.span>
              </div>

              <dl className="mt-6 grid grid-cols-3 gap-4 text-meta">
                <div>
                  <dt className="tracking-[0.1em] text-tafc-ink/60 uppercase">{t("originTag")}</dt>
                  <dd className="mt-1 font-medium text-tafc-ink">{t("originCountry")}</dd>
                </div>
                <div className="text-center">
                  <dt className="tracking-[0.1em] text-tafc-ink/60 uppercase">{t("transitTag")}</dt>
                  <dd className="mt-1 font-medium text-tafc-ink">{t("transitValue")}</dd>
                </div>
                <div className="text-end">
                  <dt className="tracking-[0.1em] text-tafc-ink/60 uppercase">{t("destinationTag")}</dt>
                  <dd className="mt-1 font-medium text-tafc-ink">{t("destinationCountry")}</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  )
}
