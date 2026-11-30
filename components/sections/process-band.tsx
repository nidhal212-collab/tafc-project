"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/ui/reveal"

const STEPS = [
  { key: "landing", image: "/mediterranean-fishing-fleet-boats-harbor-tunisia.jpg" },
  { key: "selection", image: "/seafood-quality-control-inspection-facility-worker.jpg" },
  { key: "coldChain", image: "/industrial-freezing-facility-seafood-packaging-pro.jpg" },
  { key: "delivery", image: "/refrigerated-truck-logistics-export-shipping-conta.jpg" },
] as const

/**
 * Full-bleed 50/50 split checkerboard process section.
 * Alternates clean white editorial panels and TAFC sky-blue (#66CBEF) panels
 * beside edge-to-edge photography, matching the split editorial layout.
 */
export function ProcessBand() {
  const t = useTranslations("process")

  return (
    <section className="relative isolate overflow-hidden bg-white pb-12 text-tafc-ink sm:pb-16 lg:pb-20">
      {/* ---- Section Header --------------------------------------------- */}
      <div className="border-t border-b border-tafc-ink/10 bg-tafc-salt py-16 md:py-20">
        <div className="container-tafc">
          <Reveal className="max-w-3xl">
            <h2 className="font-serif-display text-3xl leading-[1.14] font-bold tracking-tight text-balance text-tafc-ink sm:text-4xl lg:text-[46px]">
              {t("title")}
            </h2>
            <p className="mt-5 max-w-2xl text-deck text-pretty text-tafc-ink/70">
              {t("description")}
            </p>
          </Reveal>
        </div>
      </div>

      {/* ---- Edge-to-edge 50/50 Split Checkerboard ---------------------- */}
      <ol className="flex flex-col">
        {STEPS.map((step, index) => {
          const isBluePanel = index % 2 === 1
          const textFirstOnDesktop = !isBluePanel

          return (
            <li
              key={step.key}
              className="group grid grid-cols-1 lg:grid-cols-2"
            >
              {/* Text panel */}
              <div
                className={cn(
                  "order-2 flex flex-col justify-center px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 xl:px-24",
                  textFirstOnDesktop ? "lg:order-1" : "lg:order-2",
                  isBluePanel
                    ? "bg-[#66CBEF] text-tafc-ink"
                    : "bg-white text-tafc-ink"
                )}
              >
                <Reveal y={16} className="max-w-xl">
                  <h3 className="font-serif-display text-3xl leading-[1.15] font-semibold tracking-tight text-balance text-tafc-ink sm:text-4xl lg:text-[42px]">
                    {t(`steps.${step.key}.title`)}
                  </h3>

                  <p
                    className={cn(
                      "mt-6 text-[15px] leading-relaxed text-pretty sm:text-base",
                      isBluePanel ? "text-tafc-ink/85" : "text-tafc-ink/75"
                    )}
                  >
                    {t(`steps.${step.key}.description`)}
                  </p>

                  <p
                    className={cn(
                      "mt-6 text-sm font-medium",
                      isBluePanel ? "text-tafc-ink/85" : "text-tafc-ink/75"
                    )}
                  >
                    {t.rich(`steps.${step.key}.note`, {
                      brand: (chunks) => (
                        <span className="font-bold tracking-wide text-[#00048B]">
                          {chunks}
                        </span>
                      ),
                    })}
                  </p>
                </Reveal>
              </div>

              {/* Full-bleed photograph */}
              <div
                className={cn(
                  "relative order-1 min-h-[280px] overflow-hidden bg-tafc-ink sm:min-h-[360px] lg:min-h-[460px]",
                  textFirstOnDesktop ? "lg:order-2" : "lg:order-1"
                )}
              >
                <Image
                  src={step.image}
                  alt={t(`steps.${step.key}.imageAlt`)}
                  fill
                  quality={75}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="photo-grade object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
