"use client"

import { useId, useState } from "react"
import { useTranslations } from "next-intl"
import { Plus } from "@phosphor-icons/react"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { SOURCING_FAQ_IDS, type SourcingFaqId } from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

/**
 * Sourcing FAQ. Disclosure rows expand with a grid-rows transition (no
 * height measuring, interruptible mid-flight because it is a CSS transition
 * on a toggled state). The first answer is open so the pattern is obvious.
 */
export function SourcingFaqSection() {
  const t = useTranslations("globalSourcing.faq")
  const baseId = useId()
  const [openId, setOpenId] = useState<SourcingFaqId | null>("q1")

  return (
    <SectionShell
      id="sourcing-faq"
      tone="salt"
      className="scroll-mt-24 border-b border-tafc-ink/10"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionIntro
              tone="salt"
              title={t("title")}
              deck={t("deck")}
              size="h1"
            />
          </div>
        </div>

        <Reveal delay={0.08} className="lg:col-span-7">
          <ul className="border-t border-tafc-ink/12">
            {SOURCING_FAQ_IDS.map((id) => {
              const isOpen = openId === id
              const buttonId = `${baseId}-${id}-button`
              const panelId = `${baseId}-${id}-panel`
              return (
                <li key={id} className="border-b border-tafc-ink/12">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : id)}
                      className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 py-6 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent"
                    >
                      <span
                        className={cn(
                          "font-display text-h3 transition-colors duration-200",
                          isOpen ? "text-tafc-ink" : "text-tafc-ink/80 group-hover:text-tafc-ink"
                        )}
                      >
                        {t(`items.${id}.q`)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-[0.92]",
                          isOpen
                            ? "rotate-45 border-tafc-ink bg-tafc-ink text-white"
                            : "border-tafc-ink/15 bg-tafc-paper text-tafc-ink group-hover:border-tafc-ink/40"
                        )}
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden" inert={!isOpen}>
                      <p className="max-w-2xl pe-16 pb-7 text-body text-pretty text-tafc-ink/70">
                        {t(`items.${id}.a`)}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>
    </SectionShell>
  )
}
