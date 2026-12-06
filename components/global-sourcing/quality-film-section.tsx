"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import {
  motion,
  useInView,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"
import {
  ClipboardText,
  Pause,
  Play,
  SealCheck,
  Snowflake,
} from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

const FILM_SRC = "/2882090-Uhd%203840%202160%2024Fps.mp4"
const FILM_POSTER = "/global-sourcing/cold-storage.jpg"

/**
 * Cinematic interlude. A framed film expands to full-bleed as the visitor
 * scrolls (pinned, scroll-scrubbed), then the statement resolves on top.
 * Under reduced motion it renders as a static full-bleed band with the copy
 * already in place and the film paused.
 */
export function QualityFilmSection() {
  const t = useTranslations("globalSourcing.film")
  const reduceMotion = useReducedMotion()
  const trackRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const inView = useInView(trackRef, { amount: 0.15 })
  const nearView = useInView(trackRef, { once: true, margin: "400px 0px" })
  const [userPaused, setUserPaused] = useState<boolean | null>(null)

  const paused = userPaused ?? Boolean(reduceMotion)

  // The <source> is injected lazily, so the element must be told to re-read it.
  useEffect(() => {
    if (nearView) videoRef.current?.load()
  }, [nearView])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !nearView) return
    if (inView && !paused) video.play().catch(() => {})
    else video.pause()
  }, [inView, paused, nearView])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })

  // Frame expands from an inset card to full-bleed over the first half.
  const insetY = useTransform(scrollYProgress, [0, 0.45], [14, 0])
  const insetX = useTransform(scrollYProgress, [0, 0.45], [12, 0])
  const radius = useTransform(scrollYProgress, [0, 0.45], [6, 0])
  const clipPath = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`
  const filmScale = useTransform(scrollYProgress, [0, 0.45], [1.15, 1])

  const titleOpacity = useTransform(scrollYProgress, [0.22, 0.42], [0, 1])
  const titleY = useTransform(scrollYProgress, [0.22, 0.42], [36, 0])
  const chipsOpacity = useTransform(scrollYProgress, [0.34, 0.52], [0, 1])
  const chipsY = useTransform(scrollYProgress, [0.34, 0.52], [20, 0])

  const chips = [
    { icon: ClipboardText, label: t("chips.specs") },
    { icon: SealCheck, label: t("chips.quality") },
    { icon: Snowflake, label: t("chips.coldChain") },
  ]

  return (
    <section
      ref={trackRef}
      aria-labelledby="quality-film-heading"
      className={cn(
        "relative bg-tafc-paper",
        reduceMotion ? "h-auto" : "h-[220vh]"
      )}
    >
      <div
        className={cn(
          "overflow-hidden",
          reduceMotion
            ? "relative h-[85svh] min-h-[560px]"
            : "sticky top-0 h-[100svh]"
        )}
      >
        <motion.div
          style={reduceMotion ? undefined : { clipPath }}
          className="absolute inset-0 bg-tafc-ink"
        >
          <motion.video
            ref={videoRef}
            aria-hidden="true"
            muted
            loop
            playsInline
            preload="none"
            poster={FILM_POSTER}
            style={reduceMotion ? undefined : { scale: filmScale }}
            className="photo-grade absolute inset-0 h-full w-full object-cover"
          >
            {nearView && <source src={FILM_SRC} type="video/mp4" />}
          </motion.video>
          <div aria-hidden="true" className="absolute inset-0 bg-tafc-ink/60" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-tafc-ink/95 via-tafc-ink/55 to-transparent"
          />
        </motion.div>

        <div className="container-tafc relative z-10 flex h-full flex-col items-center justify-center text-center text-white">
          <motion.div
            style={reduceMotion ? undefined : { opacity: titleOpacity, y: titleY }}
            className="flex flex-col items-center"
          >
            <h2
              id="quality-film-heading"
              className="max-w-4xl font-display text-[clamp(2.25rem,1.4rem+3.8vw,4.75rem)] leading-[1.02] font-normal tracking-[-0.035em] text-balance"
            >
              {t("title")}
            </h2>
            <p className="mt-6 max-w-2xl text-deck text-pretty text-white/75">
              {t("deck")}
            </p>
          </motion.div>

          <motion.ul
            style={reduceMotion ? undefined : { opacity: chipsOpacity, y: chipsY }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            {chips.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="glass-surface-ink inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-tafc-ink/80 px-4 py-2 text-sm font-medium text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/0.6)] backdrop-blur-xl backdrop-saturate-150"
              >
                <Icon aria-hidden="true" className="size-4 text-tafc-accent-bright" />
                {label}
              </li>
            ))}
          </motion.ul>
        </div>

        <button
          type="button"
          onClick={() => setUserPaused(!paused)}
          aria-pressed={paused}
          aria-label={paused ? t("playVideo") : t("pauseVideo")}
          className="glass-surface-ink absolute end-5 bottom-6 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-tafc-ink/50 text-white backdrop-blur-xl transition-[background-color,transform] duration-150 hover:bg-tafc-ink/70 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent-bright sm:end-8 sm:bottom-8"
        >
          {paused ? (
            <Play weight="fill" aria-hidden="true" className="size-4" />
          ) : (
            <Pause weight="fill" aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
    </section>
  )
}
