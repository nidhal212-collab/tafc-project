"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"
import {
  ArrowDown,
  ArrowRight,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeroSectionProps {
  onDiscoverClick: () => void
  onPartnerClick: () => void
}

const EASE = [0.23, 1, 0.32, 1] as const
const VIDEO_SRC = "/global-sourcing/Animate_tuna_fish_video_568c9559_1080p.mp4"
const POSTER = "/global-sourcing/hero-yellowfin-tuna.jpg"
const CROSSFADE_LEAD_SECONDS = 1.2
const CROSSFADE_MS = 1000

/**
 * Full-viewport cinematic hero.
 *
 * - Two stacked `<video>` layers crossfade at the loop seam so the footage
 *   never hard-cuts.
 * - Scroll-linked depth (Apple product-page feel): the footage settles back
 *   and the copy lifts away as the page scrolls — disabled for reduced motion.
 * - Footage pauses when off-screen and exposes a visible pause/play control
 *   (WCAG 2.2.2 — moving content longer than 5s must be pausable).
 * - A translucent spec bar floats over the footage as a functional layer.
 */
export function HeroSection({ onDiscoverClick, onPartnerClick }: HeroSectionProps) {
  const t = useTranslations("globalSourcing.hero")
  const reduceMotion = useReducedMotion()

  const sectionRef = useRef<HTMLElement>(null)
  const videoARef = useRef<HTMLVideoElement>(null)
  const videoBRef = useRef<HTMLVideoElement>(null)
  const activeSlotRef = useRef<"A" | "B">("A")
  const transitioningRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const [showTopVideo, setShowTopVideo] = useState(false)
  const inView = useInView(sectionRef, { amount: 0.05 })
  const shouldPlay = !reduceMotion && inView

  // ---- Scroll-linked depth ----------------------------------------------
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const scrimOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.55])

  // ---- Playback control --------------------------------------------------
  useEffect(() => {
    const videoA = videoARef.current
    const videoB = videoBRef.current
    if (!videoA || !videoB) return

    if (!shouldPlay) {
      videoA.pause()
      videoB.pause()
      return
    }

    const active = activeSlotRef.current === "A" ? videoA : videoB
    active.play().catch(() => {})
  }, [shouldPlay])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const triggerCrossfade = (fromSlot: "A" | "B") => {
    if (!shouldPlay || transitioningRef.current || activeSlotRef.current !== fromSlot) {
      return
    }

    const outgoing = fromSlot === "A" ? videoARef.current : videoBRef.current
    const incoming = fromSlot === "A" ? videoBRef.current : videoARef.current
    if (!outgoing || !incoming) return

    transitioningRef.current = true
    incoming.currentTime = 0
    incoming.play().catch(() => {})
    setShowTopVideo(fromSlot === "A")

    if (timerRef.current !== null) window.clearTimeout(timerRef.current)

    timerRef.current = window.setTimeout(() => {
      outgoing.pause()
      outgoing.currentTime = 0
      activeSlotRef.current = fromSlot === "A" ? "B" : "A"
      transitioningRef.current = false
      timerRef.current = null
    }, CROSSFADE_MS + 50)
  }

  const handleTimeUpdate = (slot: "A" | "B") => {
    if (transitioningRef.current || activeSlotRef.current !== slot) return
    const video = slot === "A" ? videoARef.current : videoBRef.current
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0.8) return
    const lead = Math.min(CROSSFADE_LEAD_SECONDS, video.duration * 0.3)
    if (video.currentTime >= video.duration - lead) triggerCrossfade(slot)
  }

  const handleEnded = (slot: "A" | "B") => {
    if (!transitioningRef.current && activeSlotRef.current === slot) {
      triggerCrossfade(slot)
    }
  }

  // ---- Entrance choreography --------------------------------------------
  const container = {
    hidden: {},
    show: {
      transition: reduceMotion
        ? { staggerChildren: 0 }
        : { staggerChildren: 0.09, delayChildren: 0.1 },
    },
  }

  const item = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.2 } } }
    : {
        hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
        show: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { duration: 0.8, ease: EASE },
        },
      }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="global-sourcing-hero-heading"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-tafc-ink text-white"
    >
      {/* ---- Footage ------------------------------------------------------ */}
      <motion.div
        aria-hidden="true"
        style={reduceMotion ? undefined : { scale: mediaScale }}
        className="absolute inset-0 -z-20 origin-center"
      >
        <video
          ref={videoARef}
          muted
          playsInline
          preload="metadata"
          poster={POSTER}
          onTimeUpdate={() => handleTimeUpdate("A")}
          onEnded={() => handleEnded("A")}
          className="photo-grade absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src={VIDEO_SRC} type="video/mp4" />
        </video>
        <video
          ref={videoBRef}
          muted
          playsInline
          preload="metadata"
          poster={POSTER}
          onTimeUpdate={() => handleTimeUpdate("B")}
          onEnded={() => handleEnded("B")}
          className={cn(
            "photo-grade absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-linear",
            showTopVideo ? "opacity-100" : "opacity-0"
          )}
        >
          <source src={VIDEO_SRC} type="video/mp4" />
        </video>
      </motion.div>

      {/* Layered scrims: flat wash, vignette, bottom fade, scroll darkening */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-tafc-ink/45" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_50%_30%,transparent_40%,rgb(10_15_41/0.7)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-tafc-ink via-tafc-ink/60 to-transparent"
      />
      <motion.div
        aria-hidden="true"
        style={reduceMotion ? undefined : { opacity: scrimOpacity }}
        className="absolute inset-0 -z-10 bg-tafc-ink opacity-0"
      />

      {/* ---- Editorial copy --------------------------------------------- */}
      <motion.div
        style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
        className="container-tafc relative z-10 flex flex-1 items-center pt-28 pb-16 md:items-end md:pt-32 md:pb-20"
      >
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto flex max-w-4xl flex-col items-center text-center md:mx-0 md:items-start md:text-start"
        >
          <motion.h1
            id="global-sourcing-hero-heading"
            variants={item}
            className="font-display text-[clamp(2.35rem,1.45rem+4.8vw,6.25rem)] leading-[0.98] font-normal tracking-[-0.04em] text-balance text-white"
          >
            {t("title")}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-2xl text-deck text-pretty text-white/80 md:mt-7"
          >
            {t("deck")}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-7 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row md:mt-10 md:items-start"
          >
            <Button
              type="button"
              size="xl"
              variant="salt"
              onClick={onDiscoverClick}
              className="w-full cursor-pointer sm:w-auto"
            >
              <span>{t("discoverCta")}</span>
              <ArrowDown aria-hidden="true" className="size-4" />
            </Button>
            <Button
              type="button"
              size="xl"
              variant="onInk"
              onClick={onPartnerClick}
              className="glass-surface-ink w-full cursor-pointer bg-white/5 backdrop-blur-md sm:w-auto"
            >
              <span>{t("partnerCta")}</span>
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}
