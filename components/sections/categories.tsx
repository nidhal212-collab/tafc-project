"use client"

import { useState } from "react"
import Image from "next/image"
import { useTranslations, useMessages } from "next-intl"
import { Link } from "@/i18n/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowDown, ArrowRight } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { categories, type Category } from "@/lib/categories"

type CategoryTranslation = {
  name: string
  description: string
}

type ProductsDataTranslations = {
  categories: Record<string, CategoryTranslation>
}

const FEATURED_SLUGS = [
  "saumon-thon",
  "caviar-haute-gastronomie",
  "poissons-mediterranee",
] as const

const EASE = [0.23, 1, 0.32, 1] as const

const ORDERED_CATEGORIES: Category[] = [
  ...FEATURED_SLUGS.map((slug) => categories.find((c) => c.slug === slug)).filter(
    (c): c is Category => Boolean(c)
  ),
  ...categories.filter(
    (c) => !(FEATURED_SLUGS as readonly string[]).includes(c.slug)
  ),
]

const PRIMARY_COUNT = FEATURED_SLUGS.length

/**
 * Ranges showcase — 3-up inline category cards (Saumon & Thon, Caviar & Haute
 * Gastronomie, Poissons Méditerranée) with a compact animated-arrow bar
 * underneath to reveal the remaining 3 ranges on demand.
 */
export function Categories() {
  const t = useTranslations("categories")
  const tUi = useTranslations("productsData.ui")
  const messages = useMessages()
  const productsData = messages.productsData as unknown as ProductsDataTranslations | undefined
  const reduceMotion = useReducedMotion()

  const [expanded, setExpanded] = useState(false)

  const getTranslatedCategory = (slug: string, fallbackName: string, fallbackDesc: string) => {
    const translation = productsData?.categories?.[slug]
    return {
      name: translation?.name || fallbackName,
      description: translation?.description || fallbackDesc,
    }
  }

  const translated = ORDERED_CATEGORIES.map((category) =>
    getTranslatedCategory(category.slug, category.name, category.description)
  )

  const primaryCategories = ORDERED_CATEGORIES.slice(0, PRIMARY_COUNT)
  const extraCategories = ORDERED_CATEGORIES.slice(PRIMARY_COUNT)

  const renderCategoryCard = (category: Category, index: number) => (
    <Link
      key={category.slug}
      href={`/products?category=${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-sm border border-tafc-ink/12 bg-tafc-salt transition-colors duration-300 hover:border-tafc-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"
    >
      {/* Compact 16:9 image plate */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-tafc-ink/5">
        <Image
          src={category.image}
          alt={translated[index].name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index < PRIMARY_COUNT}
          className="photo-grade object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-index text-tafc-accent tabular">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-data text-tafc-ink/60 uppercase tabular">
            {tUi("productsCountLabel", { count: category.count })}
          </span>
        </div>

        <h3 className="mt-4 font-display text-h3 text-tafc-ink transition-colors duration-300 group-hover:text-tafc-accent">
          {translated[index].name}
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-meta leading-relaxed text-tafc-ink/65">
          {translated[index].description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-tafc-ink/10 pt-4">
          <span className="text-meta font-medium text-tafc-ink/80 transition-colors duration-200 group-hover:text-tafc-ink">
            {t("viewProducts")}
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-tafc-ink/55 transition-[transform,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1 group-hover:text-tafc-accent rtl:rotate-180 rtl:group-hover:-translate-x-1"
          />
        </div>
      </div>

      <span
        aria-hidden="true"
        className="index-rule absolute inset-x-0 bottom-0"
      />
    </Link>
  )

  return (
    <SectionShell tone="paper">
      {/* ---- Header ------------------------------------------------------ */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <SectionIntro
          title={t("title")}
          deck={t("description")}
          tone="paper"
          className="max-w-2xl"
        />

        <Reveal delay={0.08} className="shrink-0 lg:pb-2">
          <Button
            asChild
            size="inline"
            variant="quiet"
            className="font-medium text-tafc-ink/70 rtl:hover:[&_svg]:-translate-x-1"
          >
            <Link href="/products">
              {t("viewFullCatalog")}
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Link>
          </Button>
        </Reveal>
      </div>

      {/* ---- Inline 3-up category cards ---------------------------------- */}
      <Reveal y={16} className="mt-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {primaryCategories.map((category, index) =>
            renderCategoryCard(category, index)
          )}
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              id="full-categories-grid"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                {extraCategories.map((category, offset) =>
                  renderCategoryCard(category, PRIMARY_COUNT + offset)
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated arrow trigger underneath the cards */}
        {extraCategories.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-controls="full-categories-grid"
            className="group relative mt-8 flex w-full cursor-pointer items-center justify-between gap-4 rounded-sm border border-tafc-ink/12 bg-tafc-salt px-6 py-4 text-start transition-colors duration-300 hover:border-tafc-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"
          >
            <span
              aria-hidden="true"
              className="index-rule absolute inset-x-0 bottom-0"
            />

            <div className="flex min-w-0 items-center gap-4 sm:gap-6">
              <span className="font-display text-index text-tafc-accent tabular">
                {expanded ? "06 / 06" : "03 / 06"}
              </span>

              <div className="min-w-0">
                <span className="block font-display text-base font-medium text-tafc-ink transition-colors duration-300 group-hover:text-tafc-accent">
                  {expanded ? t("showFewerCategories") : t("showAllCategories")}
                </span>
                {!expanded && (
                  <span className="mt-0.5 block truncate text-meta text-tafc-ink/55">
                    {t("moreRangesHint")}
                  </span>
                )}
              </div>
            </div>

            <span
              aria-hidden="true"
              className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-tafc-ink/15 bg-tafc-paper text-tafc-ink transition-colors duration-300 group-hover:border-tafc-ink group-hover:bg-tafc-ink group-hover:text-white"
            >
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.35, ease: EASE }}
                className="inline-flex items-center justify-center"
              >
                <motion.span
                  animate={
                    reduceMotion || expanded
                      ? { y: 0 }
                      : { y: [-1.5, 2.5, -1.5] }
                  }
                  transition={
                    reduceMotion || expanded
                      ? { duration: 0.2 }
                      : {
                          duration: 1.8,
                          repeat: Infinity,
                          ease: [0.45, 0, 0.55, 1],
                        }
                  }
                  className="inline-flex items-center justify-center"
                >
                  <ArrowDown className="size-4" weight="bold" />
                </motion.span>
              </motion.span>
            </span>
          </button>
        )}
      </Reveal>
    </SectionShell>
  )
}
