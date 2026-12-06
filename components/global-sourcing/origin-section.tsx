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
} from "motion/react"
import { Boat } from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { cn } from "@/lib/utils"

/**
 * Origin chapter.
 *
 * One tall photograph with gentle parallax on the start side, and on the end
 * side the narrative followed by a vertical route ledger: Indonesia, cold-chain
 * maritime coordination, Tunisia. The route line fills as the ledger scrolls
 * through the viewport, so the corridor is read in the same direction it is
 * travelled. Reduced motion renders the line fully drawn and the photo static.
 */
export function OriginSection() {
  const t = useTranslations("globalSourcing.origin")
  const reduceMotion = useReducedMotion()
  const plateRef = useRef<HTMLDivElement>(null)
  const routeRef = useRef<HTMLOListElement>(null)

  // Photograph parallax
  const { scrollYProgress: plateProgress } = useScroll({
    target: plateRef,
    offset: ["start end", "end start"],
  })
  const photoY = useTransform(plateProgress, [0, 1], [-28, 28])

  // Route line fill, damped so wheel ticks resolve smoothly
  const { scrollYProgress: routeProgress } = useScroll({
    target: routeRef,
    offset: ["start 75%", "end 55%"],
  })
  const routeFill = useSpring(routeProgress, {
    stiffness: 220,
    damping: 34,
    mass: 0.4,
  })

  const stops = [
    {
      key: "origin",
      tag: t("originTag"),
      value: t("originCountry"),
      sub: t("regionName"),
      node: "origin" as const,
    },
    {
      key: "transit",
      tag: t("transitTag"),
      value: t("transitValue"),
      sub: t("corridorSub"),
      node: "transit" as const,
    },
    {
      key: "destination",
      tag: t("destinationTag"),
      value: t("destinationCountry"),
      sub: null,
      node: "destination" as const,
    },
  ]

  return (
    <SectionShell
      id="our-origin"
      tone="paper"
      className="scroll-mt-24"
    >
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        {/* ---- Photograph ---------------------------------------------- */}
        <div ref={plateRef} className="lg:col-span-6">
          <Reveal y={0}>
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-sm bg-tafc-ink lg:aspect-[4/5]">
              <motion.div
                style={reduceMotion ? undefined : { y: photoY }}
                className="absolute -inset-y-10 inset-x-0"
              >
                <Image
                  src="/global-sourcing/indonesia-tuna-waters.jpg"
                  alt={t("imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="photo-grade object-cover"
                />
              </motion.div>
            </div>
          </Reveal>
        </div>

        {/* ---- Narrative + route ledger -------------------------------- */}
        <div className="lg:col-span-6">
          <SectionIntro
            tone="paper"
            title={t("title")}
            deck={t("lead")}
            size="h1"
          />

          <Reveal delay={0.06}>
            <p className="mt-5 measure text-body text-pretty text-tafc-ink/70">
              {t("body")}
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ol
              ref={routeRef}
              aria-label={t("corridorAria")}
              className="relative mt-12"
            >
              {/* Base rail */}
              <span
                aria-hidden="true"
                className="absolute start-[15px] top-4 bottom-4 w-px bg-tafc-ink/12"
              />
              {/* Filled rail */}
              <motion.span
                aria-hidden="true"
                style={reduceMotion ? undefined : { scaleY: routeFill }}
                className="absolute start-[15px] top-4 bottom-4 w-px origin-top bg-tafc-accent"
              />

              {stops.map((stop, index) => (
                <li
                  key={stop.key}
                  className={cn(
                    "relative grid grid-cols-[32px_1fr] gap-x-5",
                    index < stops.length - 1 && "pb-9"
                  )}
                >
                  {/* Node */}
                  <span
                    aria-hidden="true"
                    className="relative z-10 flex h-8 items-center justify-center"
                  >
                    {stop.node === "transit" ? (
                      <span className="flex size-8 items-center justify-center rounded-full border border-tafc-ink/12 bg-tafc-paper text-tafc-accent shadow-[0_6px_16px_-8px_rgb(10_15_41/0.35)]">
                        <Boat className="size-4" />
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "size-3 rounded-full ring-[6px]",
                          stop.node === "origin"
                            ? "bg-tafc-accent ring-tafc-accent/15"
                            : "bg-tafc-ink ring-tafc-ink/10"
                        )}
                      />
                    )}
                  </span>

                  {/* Stop copy */}
                  <div className="min-w-0 pt-0.5">
                    <span className="block text-data text-tafc-ink/55 uppercase">
                      {stop.tag}
                    </span>
                    <span className="mt-1.5 block font-display text-h3 text-tafc-ink">
                      {stop.value}
                    </span>
                    {stop.sub && (
                      <span className="mt-1 block text-meta text-tafc-ink/60">
                        {stop.sub}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  )
}
