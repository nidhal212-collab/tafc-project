import { getTranslations } from "next-intl/server"

export async function ContactPreview() {
  const t = await getTranslations("contact")

  return (
    <section className="bg-tafc-ink text-white border-t border-white/10">
      <div className="container-tafc py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 border-b border-white/10 pb-14 sm:pb-16">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-white/50 mb-3">
              {t("channels.based")}
            </p>
            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-white leading-snug">
              {t("location")}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-white/50 mb-3">
              {t("exportLabel")}
            </p>
            <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-white leading-snug">
              {t("exportMarkets")}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}