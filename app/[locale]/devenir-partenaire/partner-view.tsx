"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  CircleNotch,
  EnvelopeSimple,
  WhatsappLogo,
} from "@phosphor-icons/react"

import { Link } from "@/i18n/navigation"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { DataLabel } from "@/components/ui/spec"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const BENEFIT_KEYS = ["direct", "quality", "logistics", "support"] as const
const PROFILE_KEYS = ["distributors", "horeca", "retail", "producers"] as const
const STEP_KEYS = ["contact", "samples", "agreement", "supply"] as const
const VOLUME_OPTIONS = ["under1t", "1to5t", "5to20t", "container"] as const

const REQUIRED_FIELDS = ["name", "company", "email", "message"] as const
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FIELD_CLASS =
  "h-12 rounded-sm border-tafc-ink/15 bg-tafc-salt text-tafc-ink placeholder:text-tafc-ink/55 focus-visible:border-tafc-accent focus-visible:ring-3 focus-visible:ring-tafc-accent/20 aria-[invalid=true]:border-tafc-invalid/70 aria-[invalid=true]:focus-visible:ring-tafc-invalid/20"
const LABEL_CLASS = "mb-2 block text-eyebrow text-tafc-ink/65 uppercase"
const ERROR_TEXT_CLASS = "mt-2 text-start text-meta text-tafc-invalid"

interface PartnerFormState {
  name: string
  company: string
  email: string
  phone: string
  country: string
  volume: string
  message: string
}

const INITIAL_FORM_STATE: PartnerFormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  country: "",
  volume: "",
  message: "",
}

export function PartnerView() {
  const t = useTranslations("partnerPage")
  const tContact = useTranslations("contactPage")

  const [formData, setFormData] = useState<PartnerFormState>(INITIAL_FORM_STATE)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const errorFor = (field: keyof PartnerFormState): string | null => {
    if (!touched[field]) return null
    if (field === "name" && !formData.name.trim()) return t("form.errors.nameRequired")
    if (field === "company" && !formData.company.trim()) return t("form.errors.companyRequired")
    if (field === "email") {
      if (!formData.email.trim()) return t("form.errors.emailRequired")
      if (!EMAIL_RE.test(formData.email)) return t("form.errors.emailInvalid")
    }
    if (field === "message" && formData.message.trim().length < 10) {
      return t("form.errors.messageRequired")
    }
    return null
  }

  const formIsValid = () =>
    Boolean(formData.name.trim()) &&
    Boolean(formData.company.trim()) &&
    Boolean(formData.email.trim()) &&
    EMAIL_RE.test(formData.email) &&
    formData.message.trim().length >= 10

  const handleBlur = (field: keyof PartnerFormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setTouched({
      name: true,
      company: true,
      email: true,
      message: true,
    })

    if (!formIsValid()) {
      const firstInvalid = REQUIRED_FIELDS.find((field) => {
        if (field === "name") return !formData.name.trim()
        if (field === "company") return !formData.company.trim()
        if (field === "email") return !formData.email.trim() || !EMAIL_RE.test(formData.email)
        return formData.message.trim().length < 10
      })
      if (firstInvalid) {
        document.getElementById(firstInvalid)?.focus()
      }
      return
    }

    setIsLoading(true)

    try {
      const volumeLabel = formData.volume
        ? t(`form.volumes.${formData.volume as (typeof VOLUME_OPTIONS)[number]}`)
        : ""

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          company: formData.company.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          country: formData.country.trim(),
          volume: volumeLabel,
          message: formData.message.trim(),
          inquiryType: "partnership",
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSubmitted(true)
        setFormData(INITIAL_FORM_STATE)
        setTouched({})
        toast({ title: t("form.success") })
      } else {
        toast({ title: data.error || t("form.error"), variant: "destructive" })
      }
    } catch {
      toast({ title: t("form.error"), variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const fieldError = (id: keyof PartnerFormState) => {
    const err = errorFor(id)
    if (!err) return null
    return (
      <p className={ERROR_TEXT_CLASS} role="alert">
        {err}
      </p>
    )
  }

  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen bg-tafc-salt">
        {/* ---- 1. Editorial Hero ----------------------------------------- */}
        <section className="relative isolate border-b border-tafc-ink/12 bg-tafc-salt pt-28 pb-16 md:pt-36 md:pb-24">
          <div className="container-tafc">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal y={20} className="lg:col-span-7">
                <h1 className="font-display text-display text-balance text-tafc-ink">
                  {t("hero.titlePart1")}{" "}
                  <span className="font-medium text-[#00048B]">{t("hero.titleHighlight")}</span>
                  {t("hero.titlePart2") ? ` ${t("hero.titlePart2")}` : ""}
                </h1>
                <p className="mt-7 measure text-deck text-pretty text-tafc-ink/70">
                  {t("hero.description")}
                </p>

                <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-9">
                  <Button asChild size="xl" variant="ink">
                    <a href="#partnership-form">{t("hero.ctaPrimary")}</a>
                  </Button>
                  <Button
                    asChild
                    size="inline"
                    variant="quiet"
                    className="font-medium text-tafc-ink/75 rtl:hover:[&_svg]:-translate-x-1"
                  >
                    <Link href="/products">
                      {t("hero.ctaSecondary")}
                      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </Reveal>

              <Reveal x={24} y={0} delay={0.1} className="lg:col-span-5">
                <div className="relative aspect-square w-full overflow-hidden rounded-[5%] bg-tafc-ink">
                  <Image
                    src="/Storefront_design_for_fish_company.jpg"
                    alt={t("hero.imageAlt")}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="photo-grade object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---- 2. Strategic Advantages ----------------------------------- */}
        <SectionShell tone="paper">
          <SectionIntro
            title={t("benefits.title")}
            deck={t("benefits.deck")}
          />

          <div className="mt-16 grid gap-x-10 gap-y-12 border-t border-tafc-ink/12 pt-12 md:grid-cols-2 lg:mt-20 lg:gap-x-14">
            {BENEFIT_KEYS.map((key, index) => (
              <Reveal key={key} delay={index * 0.06} className="group border-b border-tafc-ink/12 pb-10">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-index text-tafc-accent tabular">0{index + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-h3 text-tafc-ink">
                  {t(`benefits.items.${key}.title`)}
                </h3>
                <p className="mt-3 text-body text-pretty text-tafc-ink/70">
                  {t(`benefits.items.${key}.desc`)}
                </p>
                <span aria-hidden="true" className="index-rule mt-6" />
              </Reveal>
            ))}
          </div>
        </SectionShell>

        {/* ---- 3. Franchise Formats & Profiles (Brand Blue Band) ---------- */}
        <SectionShell tone="ink" className="bg-[#00048B]">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionIntro
              tone="ink"
              title={t("profiles.title")}
              deck={t("profiles.deck")}
              className="max-w-2xl"
            />
            <Reveal delay={0.12} className="border-s border-tafc-accent-bright ps-5 lg:max-w-xs">
              <DataLabel tone="ink">{t("profiles.corridorLabel")}</DataLabel>
              <p className="mt-2 text-meta text-white/80">{t("profiles.corridorValue")}</p>
            </Reveal>
          </div>

          <Reveal y={16}>
            <ol className="mt-16 border-t border-white/10 md:mt-20">
              {PROFILE_KEYS.map((key, index) => (
                <li
                  key={key}
                  className="grid gap-x-10 gap-y-4 border-b border-white/10 py-9 md:grid-cols-12 md:py-12"
                >
                  <span
                    aria-hidden="true"
                    className="text-index text-tafc-accent-bright tabular md:col-span-1"
                  >
                    0{index + 1}
                  </span>
                  <div className="md:col-span-5">
                    <h3 className="font-display text-h3 text-white">
                      {t(`profiles.items.${key}.title`)}
                    </h3>
                    <p className="mt-2 text-data text-white/55 uppercase">
                      {t(`profiles.items.${key}.tag`)}
                    </p>
                  </div>
                  <p className="text-deck text-pretty text-white/70 md:col-span-6">
                    {t(`profiles.items.${key}.desc`)}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </SectionShell>

        {/* ---- 4. How It Works ------------------------------------------- */}
        <SectionShell tone="salt">
          <SectionIntro
            title={t("process.title")}
            deck={t("process.deck")}
          />

          <div className="mt-16 grid gap-8 border-t border-tafc-ink/12 pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {STEP_KEYS.map((key, index) => (
              <Reveal key={key} delay={index * 0.07} className="group flex flex-col">
                <span className="text-index text-tafc-accent tabular">0{index + 1}</span>
                <h3 className="mt-4 font-display text-h3 text-tafc-ink">
                  {t(`process.steps.${key}.title`)}
                </h3>
                <p className="mt-3 flex-1 text-meta leading-relaxed text-pretty text-tafc-ink/70">
                  {t(`process.steps.${key}.desc`)}
                </p>
                <span aria-hidden="true" className="index-rule mt-6" />
              </Reveal>
            ))}
          </div>
        </SectionShell>

        {/* ---- 5. Partnership Application Form --------------------------- */}
        <SectionShell tone="paper" id="partnership-form" className="border-t border-tafc-ink/12">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left column: context & direct channels */}
            <Reveal x={-20} y={0} className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="font-display text-h2 text-balance text-tafc-ink">
                  {t("formSection.title")}
                </h2>
                <p className="mt-5 text-deck text-pretty text-tafc-ink/70">
                  {t("formSection.deck")}
                </p>
              </div>

              <div className="bg-[#00048B] p-8 text-white">
                <DataLabel tone="ink">{t("formSection.commitmentLabel")}</DataLabel>
                <p className="mt-2 font-display text-h3 text-white">
                  {t("formSection.commitmentValue")}
                </p>
                <p className="mt-4 text-meta leading-relaxed text-white/65">
                  {t("formSection.directDesc")}
                </p>
              </div>

              <div className="space-y-6 border-t border-tafc-ink/12 pt-6">
                <div>
                  <DataLabel>{t("formSection.emailsLabel")}</DataLabel>
                  <ul className="mt-3 space-y-2 text-meta text-tafc-ink">
                    <li>
                      <a
                        href="mailto:exports@tafc.tn"
                        className="group inline-flex items-center gap-2 transition-colors hover:text-tafc-accent"
                      >
                        <EnvelopeSimple className="size-4 text-tafc-ink/60 group-hover:text-tafc-accent" aria-hidden="true" />
                        <span dir="ltr">exports@tafc.tn</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href="mailto:imports@tafc.tn"
                        className="group inline-flex items-center gap-2 transition-colors hover:text-tafc-accent"
                      >
                        <EnvelopeSimple className="size-4 text-tafc-ink/60 group-hover:text-tafc-accent" aria-hidden="true" />
                        <span dir="ltr">imports@tafc.tn</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href="mailto:sales@tafc.tn"
                        className="group inline-flex items-center gap-2 transition-colors hover:text-tafc-accent"
                      >
                        <EnvelopeSimple className="size-4 text-tafc-ink/60 group-hover:text-tafc-accent" aria-hidden="true" />
                        <span dir="ltr">sales@tafc.tn</span>
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <DataLabel>{t("formSection.whatsappLabel")}</DataLabel>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <a
                      href="https://wa.me/628212403522"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-sm border border-tafc-ink/12 bg-tafc-salt px-4 py-3 text-meta font-medium text-tafc-ink transition-colors hover:border-tafc-accent"
                    >
                      <span className="inline-flex items-center gap-2">
                        <WhatsappLogo className="size-4 text-tafc-accent" aria-hidden="true" />
                        {tContact("team.hakim")}
                      </span>
                      <ArrowUpRight className="size-3.5 text-tafc-ink/40 group-hover:text-tafc-accent" aria-hidden="true" />
                    </a>
                    <a
                      href="https://wa.me/6285221809835"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-sm border border-tafc-ink/12 bg-tafc-salt px-4 py-3 text-meta font-medium text-tafc-ink transition-colors hover:border-tafc-accent"
                    >
                      <span className="inline-flex items-center gap-2">
                        <WhatsappLogo className="size-4 text-tafc-accent" aria-hidden="true" />
                        {tContact("team.zied")}
                      </span>
                      <ArrowUpRight className="size-3.5 text-tafc-ink/40 group-hover:text-tafc-accent" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    asChild
                    size="inline"
                    variant="quiet"
                    className="font-medium text-tafc-ink/80 rtl:hover:[&_svg]:-translate-x-1"
                  >
                    <Link href="/products">
                      {t("formSection.exploreCatalog")}
                      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Reveal>

            {/* Right column: partnership form */}
            <Reveal x={20} y={0} delay={0.08} className="lg:col-span-7">
              <div className="rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 lg:p-10">
                <div className="mb-8 border-b border-tafc-ink/12 pb-6">
                  <h3 className="font-display text-h2 text-tafc-ink">{t("form.title")}</h3>
                </div>

                {submitted ? (
                  <div className="border border-tafc-accent/30 bg-tafc-salt p-8">
                    <div className="flex items-start gap-4">
                      <CheckCircle
                        className="mt-0.5 size-6 shrink-0 text-tafc-accent"
                        weight="regular"
                        aria-hidden="true"
                      />
                      <div>
                        <h4 className="font-display text-h3 text-tafc-ink">
                          {t("form.successTitle")}
                        </h4>
                        <p className="mt-2 text-body text-tafc-ink/70">{t("form.success")}</p>
                        <Button
                          type="button"
                          variant="onLight"
                          size="lg"
                          className="mt-6"
                          onClick={() => setSubmitted(false)}
                        >
                          {t("form.newRequest")}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="name" className={LABEL_CLASS}>
                          {t("form.name")}
                        </Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={handleChange}
                          onBlur={() => handleBlur("name")}
                          aria-invalid={errorFor("name") !== null}
                          className={FIELD_CLASS}
                        />
                        {fieldError("name")}
                      </div>

                      <div>
                        <Label htmlFor="company" className={LABEL_CLASS}>
                          {t("form.company")}
                        </Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={handleChange}
                          onBlur={() => handleBlur("company")}
                          aria-invalid={errorFor("company") !== null}
                          className={FIELD_CLASS}
                        />
                        {fieldError("company")}
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="email" className={LABEL_CLASS}>
                          {t("form.email")}
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={() => handleBlur("email")}
                          aria-invalid={errorFor("email") !== null}
                          className={FIELD_CLASS}
                        />
                        {fieldError("email")}
                      </div>

                      <div>
                        <Label htmlFor="phone" className={LABEL_CLASS}>
                          {t("form.phone")}
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className={FIELD_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <Label htmlFor="volume" className={LABEL_CLASS}>
                          {t("form.volume")}
                        </Label>
                        <Select
                          value={formData.volume}
                          onValueChange={(value) =>
                            setFormData((prev) => ({ ...prev, volume: value }))
                          }
                        >
                          <SelectTrigger
                            id="volume"
                            className={cn(FIELD_CLASS, "w-full px-3 data-[size=default]:h-12")}
                          >
                            <SelectValue placeholder={t("form.volumePlaceholder")} />
                          </SelectTrigger>
                          <SelectContent>
                            {VOLUME_OPTIONS.map((volKey) => (
                              <SelectItem key={volKey} value={volKey}>
                                {t(`form.volumes.${volKey}`)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="country" className={LABEL_CLASS}>
                          {t("form.country")}
                        </Label>
                        <Input
                          id="country"
                          value={formData.country}
                          onChange={handleChange}
                          placeholder={t("form.countryPlaceholder")}
                          className={FIELD_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="message" className={LABEL_CLASS}>
                        {t("form.message")}
                      </Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={handleChange}
                        onBlur={() => handleBlur("message")}
                        placeholder={t("form.messagePlaceholder")}
                        aria-invalid={errorFor("message") !== null}
                        className={cn(FIELD_CLASS, "h-auto min-h-36 resize-none py-3.5")}
                      />
                      {fieldError("message")}
                    </div>

                    <div className="flex justify-end pt-2">
                      <Button
                        type="submit"
                        size="xl"
                        variant="ink"
                        disabled={isLoading}
                        className="w-full sm:w-auto"
                      >
                        {isLoading ? (
                          <>
                            <CircleNotch aria-hidden="true" className="size-4 animate-spin" />
                            {t("form.sending")}
                          </>
                        ) : (
                          t("form.submit")
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </SectionShell>
      </main>
      <Footer />
    </>
  )
}
