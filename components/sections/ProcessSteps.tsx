"use client"

import { useEffect, useId, useRef, useState } from "react"
import Image from "next/image"
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"
import {
  Anchor,
  ClipboardText,
  Compass,
  Storefront,
} from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

/**
 * Centralized animation & interaction timing constants.
 * Tweak these values to adjust auto-advance pace, entrance stagger, or easing.
 */
export const PROCESS_ANIMATION_CONFIG = {
  /** Auto-advance interval on tablet/desktop (milliseconds). */
  autoAdvanceMs: 4000,
  /** Primary cubic-bezier easing curve shared across entrances & transitions. */
  ease: [0.22, 1, 0.36, 1] as const,
  /** Viewport trigger threshold for once-only entrance animations. */
  viewport: { once: true, amount: 0.3 } as const,
  banner: {
    duration: 0.8,
    initialScale: 1.04,
    parallaxRangePx: 20, // -20px to +20px (~40px total vertical travel)
    captionLeftDelay: 0.15,
    captionRightDelay: 0.3,
    captionDuration: 0.55,
    captionOffsetY: 16,
  },
  steps: {
    duration: 0.6,
    stagger: 0.15,
    offsetY: 32,
    lineDrawDuration: 0.45,
    lineDrawStagger: 0.15,
    hoverLiftY: -4,
  },
  active: {
    boxTransition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
    iconPopScale: [1, 1.12, 1] as number[],
    iconPopTransition: {
      duration: 0.36,
      times: [0, 0.4, 1] as number[],
      ease: [0.22, 1, 0.36, 1] as const,
    },
    dividerSpring: { type: "spring" as const, bounce: 0, duration: 0.34 },
  },
}

export type ProcessStepIcon = "compass" | "clipboard" | "anchor" | "storefront"

export interface ProcessStepItem {
  id: string
  icon: ProcessStepIcon
  title: string
  description: string
}

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    id: "01",
    icon: "compass",
    title: "SOURCING INTERNATIONAL",
    description:
      "Identification des produits thoniers et collaboration directe avec des fournisseurs en Indonésie.",
  },
  {
    id: "02",
    icon: "clipboard",
    title: "QUALITÉ & DOCUMENTATION",
    description:
      "Validation des spécifications produit, contrôle qualité et préparation des documents d'importation requis.",
  },
  {
    id: "03",
    icon: "anchor",
    title: "IMPORTATION INTERNATIONALE",
    description:
      "Coordination des opérations d'importation et du transport dans le respect des exigences de chaîne du froid.",
  },
  {
    id: "04",
    icon: "storefront",
    title: "DISTRIBUTION LOCALE",
    description:
      "Mise en relation des produits importés avec les grossistes, distributeurs et professionnels en Tunisie.",
  },
]

const STEP_ICONS: Record<ProcessStepIcon, React.ElementType> = {
  compass: Compass,
  clipboard: ClipboardText,
  anchor: Anchor,
  storefront: Storefront,
}

export interface ProcessStepsProps {
  steps?: ProcessStepItem[]
  bannerImage?: string
  bannerAlt?: string
  captionLeft?: string
  captionRight?: string
  className?: string
}

export function ProcessSteps({
  steps = DEFAULT_PROCESS_STEPS,
  bannerImage = "/refrigerated-truck-logistics-export-shipping-conta.jpg",
  bannerAlt = "Terminal portuaire à conteneurs assurant le transport maritime sous température dirigée",
  captionLeft = "INDONÉSIE VERS LA TUNISIE PAR SOURCING INTERNATIONAL",
  captionRight = "COORDINATION CHAÎNE DU FROID",
  className,
}: ProcessStepsProps) {
  const reduceMotion = useReducedMotion()
  const uid = useId()
  const dividerLayoutId = `process-steps-divider-${uid}`

  const bannerRef = useRef<HTMLDivElement>(null)
  const stepsAreaRef = useRef<HTMLDivElement>(null)
  const stepsInView = useInView(stepsAreaRef, { once: true, amount: 0.1 })

  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [hasManualSelection, setHasManualSelection] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Detect mobile (<768px) after mount to prevent SSR hydration mismatch.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  // Banner scroll parallax (~40px total travel).
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  })
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [
      -PROCESS_ANIMATION_CONFIG.banner.parallaxRangePx,
      PROCESS_ANIMATION_CONFIG.banner.parallaxRangePx,
    ]
  )

  const isPaused = isHovered || isFocused
  const autoAdvanceEnabled =
    !reduceMotion && !isMobile && !hasManualSelection && !isPaused && stepsInView

  // Auto-advance every 4s on tablet/desktop until hovered, focused, or manually clicked.
  useEffect(() => {
    if (!autoAdvanceEnabled || steps.length === 0) return

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length)
    }, PROCESS_ANIMATION_CONFIG.autoAdvanceMs)

    return () => window.clearTimeout(timer)
  }, [autoAdvanceEnabled, activeIndex, steps.length])

  const handleStepClick = (index: number) => {
    setHasManualSelection(true)
    setActiveIndex(index)
  }

  const handleDesktopHover = (index: number) => {
    if (isMobile) return
    setActiveIndex(index)
  }

  const mobileProgressScaleY =
    steps.length > 0 ? (activeIndex + 1) / steps.length : 1

  return (
    <div className={cn("w-full", className)}>
      {/* ---- Top Logistics Banner --------------------------------------- */}
      <motion.figure
        ref={bannerRef}
        initial={
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 0, scale: PROCESS_ANIMATION_CONFIG.banner.initialScale }
        }
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={PROCESS_ANIMATION_CONFIG.viewport}
        transition={
          reduceMotion
            ? { duration: 0.15 }
            : {
                duration: PROCESS_ANIMATION_CONFIG.banner.duration,
                ease: PROCESS_ANIMATION_CONFIG.ease,
              }
        }
        className="relative mx-auto mt-10 max-w-4xl overflow-hidden border border-white/12 bg-tafc-ink-raised md:mt-12"
      >
        <div className="relative h-[200px] w-full overflow-hidden sm:h-[250px] lg:h-[280px]">
          <motion.div
            style={reduceMotion ? undefined : { y: parallaxY }}
            className="absolute -inset-y-6 inset-x-0 will-change-transform"
          >
            <Image
              src={bannerImage}
              alt={bannerAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="photo-grade object-cover object-center"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-tafc-ink/85 via-tafc-ink/20 to-transparent"
          />
        </div>

        <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-data uppercase">
          <motion.span
            initial={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: PROCESS_ANIMATION_CONFIG.banner.captionOffsetY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={PROCESS_ANIMATION_CONFIG.viewport}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : {
                    duration: PROCESS_ANIMATION_CONFIG.banner.captionDuration,
                    delay: PROCESS_ANIMATION_CONFIG.banner.captionLeftDelay,
                    ease: PROCESS_ANIMATION_CONFIG.ease,
                  }
            }
            className="text-white/90"
          >
            {captionLeft}
          </motion.span>

          <motion.span
            initial={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: PROCESS_ANIMATION_CONFIG.banner.captionOffsetY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={PROCESS_ANIMATION_CONFIG.viewport}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : {
                    duration: PROCESS_ANIMATION_CONFIG.banner.captionDuration,
                    delay: PROCESS_ANIMATION_CONFIG.banner.captionRightDelay,
                    ease: PROCESS_ANIMATION_CONFIG.ease,
                  }
            }
            className="text-tafc-accent-bright"
          >
            {captionRight}
          </motion.span>
        </figcaption>
      </motion.figure>

      {/* ---- Steps Container (Desktop 4-col, Tablet 2x2, Mobile vertical) */}
      <div
        ref={stepsAreaRef}
        onMouseEnter={() => {
          if (!isMobile) setIsHovered(true)
        }}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocused(false)
          }
        }}
        className="mt-14 md:mt-16"
      >
        {/* ---- Tablet (2x2) & Desktop (4 columns) ----------------------- */}
        <ol className="hidden gap-8 md:grid md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = STEP_ICONS[step.icon]
            const isActive = activeIndex === index
            const isCompleted = index < activeIndex
            const isAutoAdvancingThisStep = isActive && autoAdvanceEnabled

            return (
              <motion.li
                key={step.id}
                initial={
                  reduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: PROCESS_ANIMATION_CONFIG.steps.offsetY }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={PROCESS_ANIMATION_CONFIG.viewport}
                transition={
                  reduceMotion
                    ? { duration: 0.15 }
                    : {
                        duration: PROCESS_ANIMATION_CONFIG.steps.duration,
                        delay: index * PROCESS_ANIMATION_CONFIG.steps.stagger,
                        ease: PROCESS_ANIMATION_CONFIG.ease,
                      }
                }
                whileHover={
                  reduceMotion || isMobile
                    ? undefined
                    : { y: PROCESS_ANIMATION_CONFIG.steps.hoverLiftY }
                }
                className="relative"
              >
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => handleStepClick(index)}
                  onMouseEnter={() => handleDesktopHover(index)}
                  onFocus={() => setActiveIndex(index)}
                  className="group block w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent-bright"
                >
                  {/* Step Header: Icon box + Number + Sequential/Progress Line */}
                  <div className="flex items-center gap-3">
                    <motion.span
                      animate={
                        isActive
                          ? {
                              backgroundColor: "#22c5c5",
                              borderColor: "#22c5c5",
                              color: "#0a0f29",
                            }
                          : {
                              backgroundColor: "#101a3d",
                              borderColor: "rgba(255, 255, 255, 0.2)",
                              color: "#22c5c5",
                            }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0.05 }
                          : PROCESS_ANIMATION_CONFIG.active.boxTransition
                      }
                      className="relative flex size-12 shrink-0 items-center justify-center rounded-sm border transition-colors group-hover:border-tafc-accent-bright"
                    >
                      <motion.span
                        animate={
                          !reduceMotion && isActive
                            ? { scale: PROCESS_ANIMATION_CONFIG.active.iconPopScale }
                            : { scale: 1 }
                        }
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : PROCESS_ANIMATION_CONFIG.active.iconPopTransition
                        }
                        className="inline-flex items-center justify-center"
                      >
                        <Icon
                          weight="regular"
                          className="size-5"
                          aria-hidden="true"
                        />
                      </motion.span>
                    </motion.span>

                    <span
                      className={cn(
                        "shrink-0 font-display text-index tabular transition-colors duration-200",
                        isActive || isCompleted
                          ? "text-tafc-accent-bright"
                          : "text-white/60"
                      )}
                    >
                      {step.id}
                    </span>

                    {/* Thin horizontal line after the number */}
                    <div className="relative h-[2px] flex-1 overflow-hidden">
                      {/* Gray base line drawing left-to-right sequentially on entrance */}
                      <motion.span
                        aria-hidden="true"
                        initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={PROCESS_ANIMATION_CONFIG.viewport}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                duration:
                                  PROCESS_ANIMATION_CONFIG.steps
                                    .lineDrawDuration,
                                delay:
                                  index *
                                  PROCESS_ANIMATION_CONFIG.steps
                                    .lineDrawStagger,
                                ease: PROCESS_ANIMATION_CONFIG.ease,
                              }
                        }
                        className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 origin-left bg-white/20 rtl:origin-right"
                      />

                      {/* Teal completed / active progress overlay */}
                      {isAutoAdvancingThisStep ? (
                        <motion.span
                          key={`progress-${activeIndex}`}
                          aria-hidden="true"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration:
                              PROCESS_ANIMATION_CONFIG.autoAdvanceMs / 1000,
                            ease: "linear",
                          }}
                          className="absolute inset-0 origin-left bg-tafc-accent-bright rtl:origin-right"
                        />
                      ) : (
                        <motion.span
                          aria-hidden="true"
                          initial={false}
                          animate={{
                            scaleX: isCompleted || isActive ? 1 : 0,
                          }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.3,
                                  ease: PROCESS_ANIMATION_CONFIG.ease,
                                }
                          }
                          className="absolute inset-0 origin-left bg-tafc-accent-bright rtl:origin-right"
                        />
                      )}
                    </div>
                  </div>

                  {/* Step Divider + Title + Description */}
                  <div className="relative mt-7 border-t border-white/12 pt-5">
                    {isActive && (
                      <motion.span
                        layoutId={dividerLayoutId}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : PROCESS_ANIMATION_CONFIG.active.dividerSpring
                        }
                        aria-hidden="true"
                        className="absolute inset-x-0 top-[-1px] h-[2px] bg-tafc-accent-bright"
                      />
                    )}

                    <h3
                      className={cn(
                        "text-data font-semibold tracking-[0.1em] uppercase transition-colors duration-200",
                        isActive ? "text-white" : "text-white/75"
                      )}
                    >
                      {step.title}
                    </h3>

                    <motion.p
                      initial={false}
                      animate={{ opacity: isActive ? 1 : 0.6 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.28,
                              ease: PROCESS_ANIMATION_CONFIG.ease,
                            }
                      }
                      className="mt-3 text-body text-pretty text-white"
                    >
                      {step.description}
                    </motion.p>
                  </div>
                </button>
              </motion.li>
            )
          })}
        </ol>

        {/* ---- Mobile (<768px) Vertical Timeline ------------------------ */}
        <div className="relative md:hidden">
          {/* Static gray vertical rail */}
          <div
            aria-hidden="true"
            className="absolute start-[1.05rem] top-2 bottom-2 w-px bg-white/15"
          />
          {/* Teal vertical fill progressing to the active step */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{ scaleY: mobileProgressScaleY }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: PROCESS_ANIMATION_CONFIG.ease }
            }
            className="absolute start-[1.05rem] top-2 bottom-2 w-[2px] origin-top bg-tafc-accent-bright"
          />

          <ol className="relative space-y-8 ps-10">
            {steps.map((step, index) => {
              const Icon = STEP_ICONS[step.icon]
              const isActive = activeIndex === index
              const isCompleted = index < activeIndex

              return (
                <motion.li
                  key={step.id}
                  initial={
                    reduceMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          y: PROCESS_ANIMATION_CONFIG.steps.offsetY,
                        }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={PROCESS_ANIMATION_CONFIG.viewport}
                  transition={
                    reduceMotion
                      ? { duration: 0.15 }
                      : {
                          duration: PROCESS_ANIMATION_CONFIG.steps.duration,
                          delay:
                            index * PROCESS_ANIMATION_CONFIG.steps.stagger,
                          ease: PROCESS_ANIMATION_CONFIG.ease,
                        }
                  }
                  className="relative"
                >
                  <button
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => handleStepClick(index)}
                    className="group block w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent-bright"
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={
                        isActive
                          ? {
                              backgroundColor: "#22c5c5",
                              borderColor: "#22c5c5",
                              color: "#0a0f29",
                            }
                          : isCompleted
                            ? {
                                backgroundColor: "#0a0f29",
                                borderColor: "#22c5c5",
                                color: "#22c5c5",
                              }
                            : {
                                backgroundColor: "#0a0f29",
                                borderColor: "rgba(255, 255, 255, 0.25)",
                                color: "rgba(255, 255, 255, 0.65)",
                              }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : PROCESS_ANIMATION_CONFIG.active.boxTransition
                      }
                      className="absolute -start-[2.45rem] top-0.5 flex size-8 items-center justify-center rounded-sm border text-[0.72rem] font-medium tabular"
                    >
                      {step.id}
                    </motion.span>

                    <div className="flex items-center gap-3">
                      <motion.span
                        animate={
                          isActive
                            ? {
                                backgroundColor: "#22c5c5",
                                borderColor: "#22c5c5",
                                color: "#0a0f29",
                              }
                            : {
                                backgroundColor: "#101a3d",
                                borderColor: "rgba(255, 255, 255, 0.18)",
                                color: "#22c5c5",
                              }
                        }
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : PROCESS_ANIMATION_CONFIG.active.boxTransition
                        }
                        className="flex size-9 shrink-0 items-center justify-center rounded-sm border"
                      >
                        <motion.span
                          animate={
                            !reduceMotion && isActive
                              ? {
                                  scale:
                                    PROCESS_ANIMATION_CONFIG.active
                                      .iconPopScale,
                                }
                              : { scale: 1 }
                          }
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : PROCESS_ANIMATION_CONFIG.active.iconPopTransition
                          }
                          className="inline-flex items-center justify-center"
                        >
                          <Icon
                            weight="regular"
                            className="size-4.5"
                            aria-hidden="true"
                          />
                        </motion.span>
                      </motion.span>

                      <h3
                        className={cn(
                          "text-data font-semibold tracking-[0.1em] uppercase transition-colors",
                          isActive ? "text-white" : "text-white/75"
                        )}
                      >
                        {step.title}
                      </h3>
                    </div>

                    <div className="mt-3 border-t border-white/12 pt-3">
                      <motion.p
                        initial={false}
                        animate={{ opacity: isActive ? 1 : 0.6 }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                duration: 0.25,
                                ease: PROCESS_ANIMATION_CONFIG.ease,
                              }
                        }
                        className="text-body text-pretty text-white"
                      >
                        {step.description}
                      </motion.p>
                    </div>
                  </button>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}
