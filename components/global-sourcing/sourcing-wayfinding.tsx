"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react"
import { cn } from "@/lib/utils"

const WAYFINDING_ITEMS = [
  { id: "our-origin", key: "origin" },
  { id: "tuna-selection", key: "selection" },
  { id: "source-to-market", key: "journey" },
  { id: "why-tafc", key: "whyTafc" },
  { id: "who-we-supply", key: "industries" },
  { id: "sourcing-faq", key: "faq" },
  { id: "business-inquiry", key: "inquire" },
] as const

interface SourcingWayfindingProps {
  onNavigate: (sectionId: string) => void
}

export function SourcingWayfinding({ onNavigate }: SourcingWayfindingProps) {
  const t = useTranslations("globalSourcing.wayfinding")
  const reduceMotion = useReducedMotion()
  const { scrollY } = useScroll()
  const [visible, setVisible] = useState(false)
  const [activeId, setActiveId] = useState<string>("our-origin")
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const syncActiveSection = useCallback(() => {
    const threshold = window.innerHeight * 0.42
    let current: string = WAYFINDING_ITEMS[0].id

    for (const item of WAYFINDING_ITEMS) {
      const el = document.getElementById(item.id)
      if (!el) continue
      if (el.getBoundingClientRect().top <= threshold) {
        current = item.id
      }
    }

    setActiveId((prev) => (prev !== current ? current : prev))
  }, [])

  useMotionValueEvent(scrollY, "change", (y) => {
    const shouldShow = y > 440
    setVisible((prev) => (prev !== shouldShow ? shouldShow : prev))
    syncActiveSection()
  })

  useEffect(() => {
    syncActiveSection()
    window.addEventListener("resize", syncActiveSection)
    return () => window.removeEventListener("resize", syncActiveSection)
  }, [syncActiveSection])

  // Keep the active item centered inside the horizontal pill on narrow screens.
  useEffect(() => {
    if (!visible) return
    const activeBtn = buttonRefs.current[activeId]
    if (!activeBtn) return
    activeBtn.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }, [activeId, visible, reduceMotion])

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label={t("ariaLabel")}
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 18, scale: 0.96 }
          }
          animate={
            reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 14, scale: 0.97 }
          }
          transition={
            reduceMotion
              ? { duration: 0.16 }
              : { type: "spring", bounce: 0, duration: 0.34 }
          }
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-6"
        >
          <div
            className={cn(
              "glass-surface-ink pointer-events-auto flex max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto scrollbar-hide rounded-full border border-white/15 bg-tafc-ink/88 p-1.5 shadow-float backdrop-blur-xl backdrop-saturate-180 sm:gap-1"
            )}
          >
            {WAYFINDING_ITEMS.map((item) => {
              const isActive = activeId === item.id
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    buttonRefs.current[item.id] = node
                  }}
                  type="button"
                  onClick={() => {
                    setActiveId(item.id)
                    onNavigate(item.id)
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative min-h-9 shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[0.72rem] font-medium tracking-[0.04em] whitespace-nowrap transition-transform duration-100 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent-bright sm:px-4 sm:py-2 sm:text-[0.75rem]",
                    isActive
                      ? "text-tafc-ink"
                      : "text-white/80 hover:text-white"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="gs-wayfinding-active"
                      transition={
                        reduceMotion
                          ? { duration: 0.12 }
                          : { type: "spring", bounce: 0, duration: 0.32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-tafc-salt"
                    />
                  )}
                  <span className="relative z-10">{t(item.key)}</span>
                </button>
              )
            })}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
