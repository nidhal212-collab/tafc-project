"use client"

import { useTranslations } from "next-intl"
import { Reveal } from "@/components/ui/reveal"
import { SOURCING_STATS } from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

/**
 * Key-figures ribbon that continues the hero's ink ground, so the footage
 * resolves into facts before the first light chapter begins.
 */
export function SourcingStatsSection() {
  const t = useTranslations("globalSourcing.stats")

  return (
    <section
      aria-label={t("ariaLabel")}
      className="relative isolate overflow-clip border-b border-white/10 bg-tafc-ink py-14 text-white md:py-20"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(60%_120%_at_50%_0%,rgb(34_197_197/0.10),transparent_70%)]"
      />
      <div className="container-tafc">
        <dl className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {SOURCING_STATS.map((stat, index) => (
            <Reveal
              key={stat.id}
              delay={index * 0.05}
              duration={0.45}
              y={14}
              amount="some"
              className={cn(
                "flex flex-col px-4 sm:px-8",
                index % 2 === 1 && "border-s border-white/12",
                index >= 1 && "lg:border-s lg:border-white/12",
                index % 2 === 0 && "ps-0 sm:ps-0",
                index === 2 && "lg:ps-8"
              )}
            >
              <dt className="order-2 mt-3 max-w-[16ch] text-sm leading-snug text-white/70">
                {t(`items.${stat.id}`)}
              </dt>
              <dd className="order-1 font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-none font-normal tracking-[-0.045em] tabular text-white">
                {String(stat.value).padStart(2, "0")}
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
