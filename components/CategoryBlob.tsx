"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight } from "@phosphor-icons/react"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const EASE = [0.23, 1, 0.32, 1] as const

export interface CategoryBlobProps {
  name: string
  description: string
  countLabel: string
  viewProductsLabel: string
  href: string
  image: string
  blobSvg: string
  isCutout?: boolean
  startingPrice?: string
  showPrice?: boolean
  index: number
  priority?: boolean
}

export function CategoryBlob({
  name,
  description,
  countLabel,
  viewProductsLabel,
  href,
  image,
  blobSvg,
  isCutout = false,
  startingPrice,
  showPrice = false,
  index,
  priority = false,
}: CategoryBlobProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0.01 : 0.6,
        delay: reduceMotion ? 0 : (index % 3) * 0.12,
        ease: EASE,
      }}
    >
      <Link
        href={href}
        className="group flex flex-col items-center rounded-sm text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-tafc-accent"
      >
        {/* ---- Scalloped circular frame --------------------------------- */}
        <div className="relative mx-auto flex h-[160px] w-[160px] items-center justify-center sm:h-[260px] sm:w-[260px] lg:h-[300px] lg:w-[300px]">
          {/* Rotating scalloped pastel SVG from /public */}
          <Image
            src={blobSvg}
            alt=""
            width={300}
            height={300}
            unoptimized
            aria-hidden="true"
            className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
          />

          {/* Centered circular food photo (~78% of shape width) */}
          <div
            className={cn(
              "absolute z-10 h-[78%] w-[78%] rounded-full bg-white ring-3 ring-white shadow-[0_14px_30px_-10px_rgba(10,15,41,0.18)] sm:ring-4",
              isCutout ? "overflow-visible" : "overflow-hidden"
            )}
          >
            <Image
              src={image || "/placeholder.svg"}
              alt={name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 130px, (max-width: 1024px) 210px, 240px"
              className={cn(
                "photo-grade object-cover transition-transform duration-500 ease-out motion-reduce:transition-none",
                isCutout
                  ? "scale-105 group-hover:scale-[1.11] motion-reduce:group-hover:scale-105"
                  : "group-hover:scale-[1.06] motion-reduce:group-hover:scale-100"
              )}
            />
          </div>

          {/* Desktop/tablet hover glass pill CTA */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden items-center justify-center md:flex"
          >
            <span className="inline-flex translate-y-1 scale-95 items-center gap-1.5 rounded-full border border-white/75 bg-white/88 px-4 py-2 text-xs font-semibold text-tafc-ink opacity-0 shadow-[0_8px_24px_rgba(10,15,41,0.16)] backdrop-blur-md transition-[opacity,transform] duration-300 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none">
              <span>{viewProductsLabel}</span>
              <ArrowRight className="size-3.5 text-tafc-accent rtl:rotate-180" weight="bold" />
            </span>
          </span>

          {/* Mobile visible bottom-end arrow button (no hover on touch) */}
          <span
            aria-hidden="true"
            className="absolute end-1.5 bottom-1.5 z-20 flex size-8 items-center justify-center rounded-full bg-white text-tafc-ink shadow-md ring-1 ring-tafc-ink/10 md:hidden"
          >
            <ArrowRight className="size-3.5 text-tafc-accent rtl:rotate-180" weight="bold" />
          </span>
        </div>

        {/* ---- Copy under each shape ------------------------------------ */}
        <h3 className="mt-4 font-serif-display text-[17px] leading-snug font-bold text-tafc-ink sm:mt-6 sm:text-[24px]">
          {name}
        </h3>

        <p className="mt-1.5 line-clamp-2 max-w-[290px] text-[14px] leading-relaxed text-tafc-ink/65 sm:mt-2 sm:text-[15px]">
          {description}
        </p>

        <span className="mt-3 inline-flex items-center rounded-full bg-tafc-ink/[0.05] px-3 py-0.5 text-xs font-medium text-tafc-ink/75 tabular">
          {countLabel}
        </span>

        {showPrice && startingPrice && (
          <span className="mt-1.5 text-xs font-medium text-tafc-ink/60">
            À partir de {startingPrice}
          </span>
        )}
      </Link>
    </motion.div>
  )
}
