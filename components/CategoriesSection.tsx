"use client"

import { useState } from "react"
import Image from "next/image"
import { useTranslations, useMessages } from "next-intl"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowDown } from "@phosphor-icons/react"
import { products } from "@/lib/products-data"
import { CategoryBlob } from "@/components/CategoryBlob"

type CategoryTranslation = {
  name: string
  description: string
}

type ProductsDataTranslations = {
  categories: Record<string, CategoryTranslation>
}

/** Feature flag: display optional "À partir de X TND/kg" under each category. */
const SHOW_CATEGORY_PRICES = false
const INITIAL_VISIBLE_COUNT = 3
const EASE = [0.23, 1, 0.32, 1] as const

export interface CategoryShowcaseItem {
  id: string
  slug: string
  name: string
  description: string
  fallbackCount: number
  image: string
  blobSvg: string
  isCutout?: boolean
  startingPrice?: string
}

const CATEGORIES_LIST: readonly CategoryShowcaseItem[] = [
  {
    id: "saumon-thon",
    slug: "saumon-thon",
    name: "Saumon & Thon",
    description: "Filets, pavés et blocs de saumon atlantique et thon de qualité export.",
    fallbackCount: 3,
    image: "/fresh-salmon-fillet-premium-seafood-ice.jpg",
    blobSvg: "/blob-blue.svg",
  },
  {
    id: "caviar-haute-gastronomie",
    slug: "caviar-haute-gastronomie",
    name: "Caviar & Haute Gastronomie",
    description: "Caviar d'exception et produits de luxe pour les établissements prestigieux.",
    fallbackCount: 3,
    image: "/luxury-caviar-premium-gourmet-seafood.jpg",
    blobSvg: "/blob-lavender.svg",
  },
  {
    id: "poissons-mediterranee",
    slug: "poissons-mediterranee",
    name: "Poissons Méditerranée",
    description: "Bar, dorade, merlan, sardines et poissons nobles.",
    fallbackCount: 14,
    image: "/fresh-sea-bream-dorade-fish-on-ice.jpg",
    blobSvg: "/blob-mint.svg",
  },
  {
    id: "crevettes-crustaces",
    slug: "crevettes-crustaces",
    name: "Crevettes & Crustacés",
    description: "Crevettes blanches, royales, gambas et crustacés sélectionnés pour l'export.",
    fallbackCount: 7,
    image: "/giant-prawns-shrimp-on-ice-premium.jpg",
    blobSvg: "/blob-pink.svg",
  },
  {
    id: "calamars-poulpes",
    slug: "calamars-poulpes",
    name: "Calamars & Poulpes",
    description: "Calamars tubes, tentacules et poulpes entiers surgelés ou frais.",
    fallbackCount: 4,
    image: "/fresh-calamari-squid-mediterranean-seafood-ice.jpg",
    blobSvg: "/blob-yellow.svg",
  },
  {
    id: "oeufs-de-poisson-boutargue",
    slug: "oeufs-de-poisson-boutargue",
    name: "Boutargue",
    description: "Boutargue séchée et œufs de poisson préparés selon la tradition artisanale.",
    fallbackCount: 4,
    image: "/fish-roe-boutargue-premium-seafood.jpg",
    blobSvg: "/blob-sand.svg",
  },
]

function getCategoryProductCount(slug: string, fallback: number): number {
  const derived = products.filter((product) => product.categorySlug === slug).length
  return derived > 0 ? derived : fallback
}

export function CategoriesSection() {
  const t = useTranslations("categories")
  const tUi = useTranslations("productsData.ui")
  const messages = useMessages()
  const productsData = messages.productsData as unknown as ProductsDataTranslations | undefined
  const reduceMotion = useReducedMotion()
  const [expanded, setExpanded] = useState(false)

  const primaryCategories = CATEGORIES_LIST.slice(0, INITIAL_VISIBLE_COUNT)
  const extraCategories = CATEGORIES_LIST.slice(INITIAL_VISIBLE_COUNT)

  const renderCategory = (category: CategoryShowcaseItem, index: number) => {
    const count = getCategoryProductCount(category.slug, category.fallbackCount)
    const countLabel = tUi("productsCountLabel", { count })
    const translation = productsData?.categories?.[category.slug]

    return (
      <CategoryBlob
        key={category.id}
        name={translation?.name || category.name}
        description={translation?.description || category.description}
        countLabel={countLabel}
        viewProductsLabel={t("viewProducts")}
        href={`/products?category=${category.slug}`}
        image={category.image}
        blobSvg={category.blobSvg}
        isCutout={category.isCutout}
        startingPrice={category.startingPrice}
        showPrice={SHOW_CATEGORY_PRICES}
        index={index}
        priority={index < INITIAL_VISIBLE_COUNT}
      />
    )
  }

  return (
    <section
      aria-labelledby="categories-section-title"
      className="relative isolate overflow-hidden bg-tafc-salt py-24 text-tafc-ink"
    >
      <div className="container-tafc relative z-10">
        {/* ---- Centered Header ------------------------------------------ */}
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="categories-section-title"
            className="font-serif-display text-4xl leading-[1.15] font-bold tracking-tight text-balance text-tafc-ink sm:text-5xl lg:text-[56px]"
          >
            {t("titlePart1")}{" "}
            <span className="relative z-10 inline-block px-3.5 py-0.5 text-white">
              {t("titleHighlight")}
              <Image
                src="/brush-highlight.svg"
                alt=""
                width={300}
                height={80}
                unoptimized
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-2 -inset-y-1 -z-10 h-[calc(100%+8px)] w-[calc(100%+16px)] object-fill"
              />
            </span>{" "}
            {t("titlePart2")}
          </h2>

          <p className="mx-auto mt-6 max-w-[650px] text-base leading-relaxed text-pretty text-tafc-ink/65 sm:text-lg">
            {t("description")}
          </p>
        </div>

        {/* ---- Initial 3 Scalloped Categories --------------------------- */}
        <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 sm:gap-x-8 sm:gap-y-14 lg:mt-16 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
          {primaryCategories.map((category, index) => renderCategory(category, index))}
        </div>

        {/* ---- Expandable Extra 3 Categories ---------------------------- */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              id="more-categories-grid"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 sm:mt-14 sm:gap-x-8 sm:gap-y-14 lg:mt-16 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16">
                {extraCategories.map((category, offset) =>
                  renderCategory(category, INITIAL_VISIBLE_COUNT + offset)
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---- Expand/Collapse Button ----------------------------------- */}
        {extraCategories.length > 0 && (
          <div className="mt-14 flex justify-center lg:mt-16">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-controls="more-categories-grid"
              className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-tafc-ink/15 bg-tafc-paper px-6 py-3 text-sm font-semibold text-tafc-ink shadow-sm transition-colors duration-200 hover:border-tafc-accent hover:text-tafc-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent"
            >
              <span>
                {expanded
                  ? t("showLessRanges")
                  : t("showMoreRanges", { count: extraCategories.length })}
              </span>
              <span
                aria-hidden="true"
                className="flex size-7 items-center justify-center rounded-full bg-tafc-salt text-tafc-ink transition-colors duration-200 group-hover:bg-tafc-accent group-hover:text-white"
              >
                <motion.span
                  animate={{ rotate: expanded ? 180 : 0 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.35, ease: EASE }}
                  className="inline-flex items-center justify-center"
                >
                  <motion.span
                    animate={
                      reduceMotion || expanded ? { y: 0 } : { y: [-1, 2, -1] }
                    }
                    transition={
                      reduceMotion || expanded
                        ? { duration: 0.2 }
                        : { duration: 1.8, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }
                    }
                    className="inline-flex items-center justify-center"
                  >
                    <ArrowDown className="size-3.5" weight="bold" />
                  </motion.span>
                </motion.span>
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
