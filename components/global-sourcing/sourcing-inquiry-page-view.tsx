"use client"

import { useState, type FormEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  CircleNotch,
  Clock,
  FileText,
  Storefront,
} from "@phosphor-icons/react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import type { ProductInterestOption } from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

export type InquiryTypeOption = "Supplier" | "Buyer"

export interface SourcingInquiryFormState {
  fullName: string
  companyName: string
  businessEmail: string
  countryCode: string
  phoneNumber: string
  country: string
  inquiryType: InquiryTypeOption | ""
  productInterest: ProductInterestOption | ""
  estimatedQuantity: string
  message: string
}

interface SourcingInquiryPageViewProps {
  initialRole?: InquiryTypeOption | ""
  initialProduct?: ProductInterestOption | ""
  initialProductLabel?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const REQUIRED_FIELDS: (keyof SourcingInquiryFormState)[] = [
  "inquiryType",
  "productInterest",
  "fullName",
  "companyName",
  "businessEmail",
  "phoneNumber",
  "country",
  "message",
]

const PRODUCT_OPTIONS: ProductInterestOption[] = [
  "Yellowfin Tuna Loins",
  "Skipjack Tuna Loins",
  "Other",
]

const VOLUME_PRESET_KEYS = ["trial", "small", "container"] as const

const COUNTRY_CODES = [
  { iso: "TN", code: "+216" },
  { iso: "ID", code: "+62" },
  { iso: "DZ", code: "+213" },
  { iso: "MA", code: "+212" },
  { iso: "LY", code: "+218" },
  { iso: "FR", code: "+33" },
  { iso: "IT", code: "+39" },
  { iso: "ES", code: "+34" },
  { iso: "AE", code: "+971" },
  { iso: "SA", code: "+966" },
  { iso: "SG", code: "+65" },
  { iso: "MY", code: "+60" },
  { iso: "TH", code: "+66" },
  { iso: "JP", code: "+81" },
  { iso: "GB", code: "+44" },
  { iso: "US", code: "+1" },
] as const

const CUSTOM_CODE_VALUE = "__custom__"

const FIELD_CLASS =
  "h-12 rounded-sm border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink placeholder:text-tafc-ink/45 transition-colors duration-150 focus-visible:border-tafc-accent focus-visible:bg-tafc-paper focus-visible:ring-3 focus-visible:ring-tafc-accent/20 aria-[invalid=true]:border-tafc-invalid aria-[invalid=true]:focus-visible:ring-tafc-invalid/20"
const LABEL_CLASS =
  "mb-2 flex items-center justify-between text-eyebrow text-tafc-ink/75 uppercase"
const ERROR_TEXT_CLASS = "mt-1.5 text-start text-meta text-tafc-invalid"

export function SourcingInquiryPageView({
  initialRole = "",
  initialProduct = "",
  initialProductLabel = "",
}: SourcingInquiryPageViewProps) {
  const t = useTranslations("globalSourcing.inquiry")
  const locale = useLocale()
  const reduceMotion = useReducedMotion()

  const defaultCountryCode = initialRole === "Supplier" ? "+62" : "+216"

  const buildInitialState = (): SourcingInquiryFormState => ({
    fullName: "",
    companyName: "",
    businessEmail: "",
    countryCode: defaultCountryCode,
    phoneNumber: "",
    country: "",
    inquiryType: initialRole,
    productInterest: initialProduct,
    estimatedQuantity: "",
    message: initialProductLabel
      ? t("notePrefix", { product: initialProductLabel })
      : "",
  })

  const [formData, setFormData] =
    useState<SourcingInquiryFormState>(buildInitialState)
  const [customCodeMode, setCustomCodeMode] = useState(false)
  const [codeManuallySet, setCodeManuallySet] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>(() => ({
    ...(initialRole ? { inquiryType: true } : {}),
    ...(initialProduct ? { productInterest: true } : {}),
  }))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [honeypot, setHoneypot] = useState("")
  const [submittedSummary, setSubmittedSummary] =
    useState<SourcingInquiryFormState | null>(null)

  const validateField = (
    field: keyof SourcingInquiryFormState,
    data: SourcingInquiryFormState
  ): string | null => {
    switch (field) {
      case "fullName":
        return data.fullName.trim().length < 2 ? t("form.errors.fullName") : null
      case "companyName":
        return !data.companyName.trim() ? t("form.errors.companyName") : null
      case "businessEmail":
        if (!data.businessEmail.trim()) {
          return t("form.errors.emailRequired")
        }
        return !EMAIL_RE.test(data.businessEmail.trim())
          ? t("form.errors.emailInvalid")
          : null
      case "phoneNumber":
        return data.phoneNumber.trim().length < 6
          ? t("form.errors.phoneNumber")
          : null
      case "country":
        return !data.country.trim() ? t("form.errors.country") : null
      case "inquiryType":
        return !data.inquiryType ? t("form.errors.inquiryType") : null
      case "productInterest":
        return !data.productInterest ? t("form.errors.productInterest") : null
      case "message":
        return data.message.trim().length < 10 ? t("form.errors.message") : null
      default:
        return null
    }
  }

  const errorFor = (field: keyof SourcingInquiryFormState): string | null => {
    if (!touched[field]) return null
    return validateField(field, formData)
  }

  const isFieldValid = (field: keyof SourcingInquiryFormState): boolean =>
    Boolean(touched[field]) && validateField(field, formData) === null

  const handleBlur = (field: keyof SourcingInquiryFormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    const allTouched: Record<string, boolean> = {}
    for (const field of REQUIRED_FIELDS) {
      allTouched[field] = true
    }
    setTouched((prev) => ({ ...prev, ...allTouched }))

    const firstInvalid = REQUIRED_FIELDS.find(
      (field) => validateField(field, formData) !== null
    )

    if (firstInvalid) {
      document.getElementById(`gs-${firstInvalid}`)?.focus()
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/sourcing-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: formData.inquiryType,
          productInterest: formData.productInterest,
          fullName: formData.fullName.trim(),
          companyName: formData.companyName.trim(),
          businessEmail: formData.businessEmail.trim(),
          countryCode: formData.countryCode.trim(),
          phoneNumber: formData.phoneNumber.trim(),
          country: formData.country.trim(),
          estimatedQuantity: formData.estimatedQuantity.trim(),
          message: formData.message.trim(),
          locale: locale === "en" || locale === "ar" ? locale : "fr",
          website: honeypot,
        }),
      })

      const data = await response.json()

      if (data.success) {
        const snapshot = { ...formData }
        setSubmittedSummary(snapshot)
        setFormData({
          fullName: "",
          companyName: "",
          businessEmail: "",
          countryCode: defaultCountryCode,
          phoneNumber: "",
          country: "",
          inquiryType: "",
          productInterest: "",
          estimatedQuantity: "",
          message: "",
        })
        setCustomCodeMode(false)
        setCodeManuallySet(false)
        setTouched({})
        toast({ title: t("form.toastSuccess") })
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
      } else {
        toast({
          title: data.error || t("form.toastError"),
          variant: "destructive",
        })
      }
    } catch {
      toast({ title: t("form.toastError"), variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData({
      fullName: "",
      companyName: "",
      businessEmail: "",
      countryCode: defaultCountryCode,
      phoneNumber: "",
      country: "",
      inquiryType: "",
      productInterest: "",
      estimatedQuantity: "",
      message: "",
    })
    setCustomCodeMode(false)
    setCodeManuallySet(false)
    setTouched({})
    setSubmittedSummary(null)
  }

  const activeBrief = submittedSummary ?? formData
  const roleLabel =
    activeBrief.inquiryType === "Supplier"
      ? t("form.supplierOption")
      : activeBrief.inquiryType === "Buyer"
        ? t("form.buyerOption")
        : null
  const productLabel = activeBrief.productInterest
    ? t(`form.productOptions.${activeBrief.productInterest}`)
    : null

  return (
    <main
      id="main-content"
      className="min-h-[100dvh] bg-tafc-salt pt-28 pb-20 text-tafc-ink sm:pt-32 sm:pb-24 lg:pt-36"
    >
      <div className="container-tafc">
        {/* ---- Back Navigation ------------------------------------------ */}
        <div className="mb-8 lg:mb-10">
          <Link
            href="/global-sourcing"
            className="group inline-flex items-center gap-2 text-meta font-medium text-tafc-ink/70 transition-colors hover:text-tafc-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1"
            />
            <span>{t("backToSourcing")}</span>
          </Link>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* ---- Left Sticky Editorial Brief ---------------------------- */}
          <aside className="lg:sticky lg:top-28 lg:col-span-5">
            <h1 className="font-display text-h1 text-balance text-tafc-ink">
              {t("title")}
            </h1>
            <p className="mt-4 max-w-md text-deck text-pretty text-tafc-ink/70">
              {t("deck")}
            </p>

            {/* Live Commercial Brief Card */}
            <div className="mt-8 rounded-sm border border-tafc-ink/12 bg-tafc-paper p-6">
              <div className="flex items-center justify-between gap-4 border-b border-tafc-ink/10 pb-4">
                <span className="text-data text-tafc-accent uppercase">
                  {t("liveBriefLabel")}
                </span>
                <span className="text-meta font-medium text-tafc-ink/65">
                  {t("scopeRoute")}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-tafc-ink/10 text-meta">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="tracking-[0.06em] text-tafc-ink/60 uppercase">
                    {t("form.inquiryTypeLabel")}
                  </dt>
                  <dd
                    className={cn(
                      "text-end font-medium transition-colors",
                      roleLabel ? "text-tafc-ink" : "text-tafc-ink/40"
                    )}
                  >
                    {roleLabel ?? t("liveBriefEmptyRole")}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="tracking-[0.06em] text-tafc-ink/60 uppercase">
                    {t("form.productInterestLabel")}
                  </dt>
                  <dd
                    className={cn(
                      "text-end font-medium transition-colors",
                      productLabel ? "text-tafc-ink" : "text-tafc-ink/40"
                    )}
                  >
                    {productLabel ?? t("liveBriefEmptyProduct")}
                  </dd>
                </div>

                {activeBrief.estimatedQuantity.trim() && (
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="tracking-[0.06em] text-tafc-ink/60 uppercase">
                      {t("form.quantitySummaryLabel")}
                    </dt>
                    <dd className="text-end font-medium text-tafc-ink">
                      {activeBrief.estimatedQuantity.trim()}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Trade Desk Guarantees */}
            <ul className="mt-8 space-y-3.5 border-t border-tafc-ink/10 pt-6 text-meta text-tafc-ink/75">
              <li className="flex items-start gap-3">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-tafc-accent"
                />
                <span>{t("guarantees.g1")}</span>
              </li>
              <li className="flex items-start gap-3">
                <FileText
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-tafc-accent"
                />
                <span>{t("guarantees.g2")}</span>
              </li>
              <li className="flex items-start gap-3">
                <Anchor
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-tafc-accent"
                />
                <span>{t("guarantees.g3")}</span>
              </li>
            </ul>

            {/* Direct Contact Fallback */}
            <div className="mt-8 border-t border-tafc-ink/10 pt-5">
              <span className="block text-meta text-tafc-ink/60">
                {t("directPrompt")}
              </span>
              <Link
                href="/contact"
                className="group mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-tafc-accent transition-colors hover:text-tafc-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent"
              >
                <span>{t("directLink")}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                />
              </Link>
            </div>
          </aside>

          {/* ---- Right Structured Form Sheet ---------------------------- */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-tafc-ink/12 bg-tafc-paper p-6 shadow-[0_24px_48px_-32px_rgb(10_15_41/0.12)] sm:p-10">
              <AnimatePresence mode="wait">
                {submittedSummary ? (
                  <motion.div
                    key="submitted-summary"
                    role="status"
                    aria-live="polite"
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12, scale: 0.99 }
                    }
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, scale: 1 }
                    }
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8, scale: 0.99 }
                    }
                    transition={
                      reduceMotion
                        ? { duration: 0.14 }
                        : { type: "spring", bounce: 0, duration: 0.34 }
                    }
                  >
                    <div className="flex items-start gap-4">
                      <CheckCircle
                        weight="regular"
                        aria-hidden="true"
                        className="mt-0.5 size-7 shrink-0 text-tafc-accent"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="block text-data text-tafc-accent uppercase">
                          {t("form.successBadge")}
                        </span>
                        <h2 className="mt-1.5 font-display text-h2 text-tafc-ink">
                          {t("form.successTitle")}
                        </h2>
                        <p className="mt-3 text-body leading-relaxed text-tafc-ink/75">
                          {t("form.successBody")}
                        </p>

                        <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-tafc-ink/12 py-5 text-meta sm:grid-cols-2">
                          <div>
                            <dt className="text-tafc-ink/60 uppercase">
                              {t("form.contactLabel")}
                            </dt>
                            <dd className="mt-1 font-medium text-tafc-ink">
                              {submittedSummary.fullName} ·{" "}
                              {submittedSummary.companyName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-tafc-ink/60 uppercase">
                              {t("form.focusLabel")}
                            </dt>
                            <dd className="mt-1 font-medium text-tafc-ink">
                              {submittedSummary.inquiryType === "Supplier"
                                ? t("form.supplierOption")
                                : t("form.buyerOption")}{" "}
                              ·{" "}
                              {submittedSummary.productInterest
                                ? t(
                                    `form.productOptions.${submittedSummary.productInterest}`
                                  )
                                : ""}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-tafc-ink/60 uppercase">
                              {t("form.countrySummaryLabel")}
                            </dt>
                            <dd className="mt-1 font-medium text-tafc-ink">
                              {submittedSummary.country}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-tafc-ink/60 uppercase">
                              {t("form.quantitySummaryLabel")}
                            </dt>
                            <dd className="mt-1 font-medium text-tafc-ink">
                              {submittedSummary.estimatedQuantity.trim() ||
                                t("form.notSpecified")}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-7 flex flex-wrap items-center gap-4">
                          <Button
                            type="button"
                            variant="ink"
                            size="lg"
                            onClick={handleReset}
                            className="cursor-pointer"
                          >
                            {t("form.newInquiry")}
                          </Button>
                          <Button
                            asChild
                            variant="onLight"
                            size="lg"
                            className="cursor-pointer"
                          >
                            <Link href="/global-sourcing">
                              {t("backToSourcing")}
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="inquiry-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="divide-y divide-tafc-ink/10"
                  >
                    {/* Hidden anti-spam honeypot field */}
                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="gs-website">Website</label>
                      <input
                        id="gs-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>
                    {/* =================================================== */}
                    {/* SECTION 01: TRADE ROLE & PRODUCT                    */}
                    {/* =================================================== */}
                    <fieldset className="space-y-6 pb-8">
                      <legend className="mb-1 font-display text-h3 text-tafc-ink">
                        {t("steps.step1Title")}
                      </legend>

                      {/* Interactive 2-Card Role Selector */}
                      <div>
                        <Label htmlFor="gs-inquiryType" className={LABEL_CLASS}>
                          <span>
                            {t("form.inquiryTypeLabel")}{" "}
                            <span aria-hidden="true">*</span>
                          </span>
                          {isFieldValid("inquiryType") && (
                            <Check
                              aria-hidden="true"
                              className="size-3.5 text-tafc-accent"
                            />
                          )}
                        </Label>
                        <div
                          id="gs-inquiryType"
                          tabIndex={-1}
                          role="radiogroup"
                          aria-label={t("form.inquiryTypeLabel")}
                          aria-invalid={errorFor("inquiryType") !== null}
                          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                        >
                          {(
                            [
                              {
                                value: "Buyer" as const,
                                label: t("form.buyerOption"),
                                desc: t("roleDescriptions.buyer"),
                                icon: Storefront,
                              },
                              {
                                value: "Supplier" as const,
                                label: t("form.supplierOption"),
                                desc: t("roleDescriptions.supplier"),
                                icon: Anchor,
                              },
                            ] as const
                          ).map(({ value, label, desc, icon: Icon }) => {
                            const selected = formData.inquiryType === value
                            return (
                              <button
                                key={value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => {
                                  const suggestedCode =
                                    value === "Supplier" ? "+62" : "+216"
                                  setFormData((prev) => ({
                                    ...prev,
                                    inquiryType: value,
                                    ...(codeManuallySet
                                      ? {}
                                      : { countryCode: suggestedCode }),
                                  }))
                                  setTouched((prev) => ({
                                    ...prev,
                                    inquiryType: true,
                                  }))
                                }}
                                className={cn(
                                  "group flex cursor-pointer flex-col items-start rounded-sm border p-4 text-start transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent",
                                  selected
                                    ? "border-tafc-ink bg-tafc-ink text-white"
                                    : "border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink hover:border-tafc-ink/35 hover:bg-tafc-salt"
                                )}
                              >
                                <div className="flex w-full items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-2 text-sm font-medium">
                                    <Icon
                                      aria-hidden="true"
                                      className={cn(
                                        "size-4",
                                        selected
                                          ? "text-tafc-accent-bright"
                                          : "text-tafc-accent"
                                      )}
                                    />
                                    <span>{label}</span>
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "flex size-4 items-center justify-center rounded-full border transition-colors",
                                      selected
                                        ? "border-tafc-accent-bright bg-tafc-accent-bright text-tafc-ink"
                                        : "border-tafc-ink/25"
                                    )}
                                  >
                                    {selected && (
                                      <Check weight="bold" className="size-2.5" />
                                    )}
                                  </span>
                                </div>
                                <p
                                  className={cn(
                                    "mt-2 text-meta leading-snug text-pretty",
                                    selected ? "text-white/75" : "text-tafc-ink/65"
                                  )}
                                >
                                  {desc}
                                </p>
                              </button>
                            )
                          })}
                        </div>
                        {errorFor("inquiryType") && (
                          <p className={ERROR_TEXT_CLASS} role="alert">
                            {errorFor("inquiryType")}
                          </p>
                        )}
                      </div>

                      {/* 1-Click Product Interest Selector */}
                      <div>
                        <Label
                          htmlFor="gs-productInterest"
                          className={LABEL_CLASS}
                        >
                          <span>
                            {t("form.productInterestLabel")}{" "}
                            <span aria-hidden="true">*</span>
                          </span>
                          {isFieldValid("productInterest") && (
                            <Check
                              aria-hidden="true"
                              className="size-3.5 text-tafc-accent"
                            />
                          )}
                        </Label>
                        <div
                          id="gs-productInterest"
                          tabIndex={-1}
                          role="radiogroup"
                          aria-label={t("form.productInterestLabel")}
                          aria-invalid={errorFor("productInterest") !== null}
                          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                        >
                          {PRODUCT_OPTIONS.map((option) => {
                            const selected = formData.productInterest === option
                            return (
                              <button
                                key={option}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    productInterest: option,
                                  }))
                                  setTouched((prev) => ({
                                    ...prev,
                                    productInterest: true,
                                  }))
                                }}
                                className={cn(
                                  "flex min-h-11 cursor-pointer items-center justify-center rounded-sm border px-3.5 py-2.5 text-center text-sm font-medium transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent",
                                  selected
                                    ? "border-tafc-accent bg-tafc-accent text-white"
                                    : "border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink hover:border-tafc-ink/35 hover:bg-tafc-salt"
                                )}
                              >
                                {t(`form.productOptions.${option}`)}
                              </button>
                            )
                          })}
                        </div>
                        {errorFor("productInterest") && (
                          <p className={ERROR_TEXT_CLASS} role="alert">
                            {errorFor("productInterest")}
                          </p>
                        )}
                      </div>

                      {/* Estimated Quantity with Quick Presets */}
                      <div>
                        <Label
                          htmlFor="gs-estimatedQuantity"
                          className={LABEL_CLASS}
                        >
                          <span>
                            {t("form.quantityLabel")}{" "}
                            <span className="font-normal text-tafc-ink/50 normal-case">
                              {t("form.optionalTag")}
                            </span>
                          </span>
                        </Label>
                        <div className="mb-2.5 flex flex-wrap gap-2">
                          {VOLUME_PRESET_KEYS.map((presetKey) => {
                            const presetValue = t(`volumePresets.${presetKey}`)
                            const active =
                              formData.estimatedQuantity.trim() === presetValue
                            return (
                              <button
                                key={presetKey}
                                type="button"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    estimatedQuantity: active ? "" : presetValue,
                                  }))
                                }
                                className={cn(
                                  "cursor-pointer rounded-sm border px-3 py-1.5 text-meta font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent",
                                  active
                                    ? "border-tafc-ink bg-tafc-ink text-white"
                                    : "border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink/75 hover:border-tafc-ink/35 hover:text-tafc-ink"
                                )}
                              >
                                {presetValue}
                              </button>
                            )
                          })}
                        </div>
                        <Input
                          id="gs-estimatedQuantity"
                          name="estimatedQuantity"
                          placeholder={t("form.quantityPlaceholder")}
                          value={formData.estimatedQuantity}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              estimatedQuantity: e.target.value,
                            }))
                          }
                          className={FIELD_CLASS}
                        />
                      </div>
                    </fieldset>

                    {/* =================================================== */}
                    {/* SECTION 02: COMPANY & CONTACT                       */}
                    {/* =================================================== */}
                    <fieldset className="space-y-6 py-8">
                      <legend className="mb-1 font-display text-h3 text-tafc-ink">
                        {t("steps.step2Title")}
                      </legend>

                      {/* Full Name & Company */}
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="gs-fullName" className={LABEL_CLASS}>
                            <span>
                              {t("form.fullNameLabel")}{" "}
                              <span aria-hidden="true">*</span>
                            </span>
                            {isFieldValid("fullName") && (
                              <Check
                                aria-hidden="true"
                                className="size-3.5 text-tafc-accent"
                              />
                            )}
                          </Label>
                          <Input
                            id="gs-fullName"
                            name="fullName"
                            autoComplete="name"
                            placeholder={t("form.fullNamePlaceholder")}
                            value={formData.fullName}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                fullName: e.target.value,
                              }))
                            }
                            onBlur={() => handleBlur("fullName")}
                            aria-invalid={errorFor("fullName") !== null}
                            className={FIELD_CLASS}
                          />
                          {errorFor("fullName") && (
                            <p className={ERROR_TEXT_CLASS} role="alert">
                              {errorFor("fullName")}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="gs-companyName"
                            className={LABEL_CLASS}
                          >
                            <span>
                              {t("form.companyLabel")}{" "}
                              <span aria-hidden="true">*</span>
                            </span>
                            {isFieldValid("companyName") && (
                              <Check
                                aria-hidden="true"
                                className="size-3.5 text-tafc-accent"
                              />
                            )}
                          </Label>
                          <Input
                            id="gs-companyName"
                            name="companyName"
                            autoComplete="organization"
                            placeholder={t("form.companyPlaceholder")}
                            value={formData.companyName}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                companyName: e.target.value,
                              }))
                            }
                            onBlur={() => handleBlur("companyName")}
                            aria-invalid={errorFor("companyName") !== null}
                            className={FIELD_CLASS}
                          />
                          {errorFor("companyName") && (
                            <p className={ERROR_TEXT_CLASS} role="alert">
                              {errorFor("companyName")}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Email & Phone */}
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <Label
                            htmlFor="gs-businessEmail"
                            className={LABEL_CLASS}
                          >
                            <span>
                              {t("form.emailLabel")}{" "}
                              <span aria-hidden="true">*</span>
                            </span>
                            {isFieldValid("businessEmail") && (
                              <Check
                                aria-hidden="true"
                                className="size-3.5 text-tafc-accent"
                              />
                            )}
                          </Label>
                          <Input
                            id="gs-businessEmail"
                            name="businessEmail"
                            type="email"
                            autoComplete="email"
                            placeholder={t("form.emailPlaceholder")}
                            value={formData.businessEmail}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                businessEmail: e.target.value,
                              }))
                            }
                            onBlur={() => handleBlur("businessEmail")}
                            aria-invalid={errorFor("businessEmail") !== null}
                            className={FIELD_CLASS}
                          />
                          {errorFor("businessEmail") && (
                            <p className={ERROR_TEXT_CLASS} role="alert">
                              {errorFor("businessEmail")}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor="gs-phoneNumber"
                            className={LABEL_CLASS}
                          >
                            <span>
                              {t("form.phoneLabel")}{" "}
                              <span aria-hidden="true">*</span>
                            </span>
                            {isFieldValid("phoneNumber") && (
                              <Check
                                aria-hidden="true"
                                className="size-3.5 text-tafc-accent"
                              />
                            )}
                          </Label>
                          <div
                            dir="ltr"
                            className="flex items-stretch gap-2"
                          >
                            {customCodeMode ? (
                              <Input
                                id="gs-countryCode"
                                name="countryCode"
                                type="tel"
                                aria-label={t("form.countryCodeAria")}
                                placeholder="+..."
                                value={formData.countryCode}
                                onChange={(e) => {
                                  setCodeManuallySet(true)
                                  setFormData((prev) => ({
                                    ...prev,
                                    countryCode: e.target.value,
                                  }))
                                }}
                                className={cn(
                                  FIELD_CLASS,
                                  "w-24 shrink-0 px-2.5 text-center tabular-nums"
                                )}
                              />
                            ) : (
                              <Select
                                value={formData.countryCode}
                                onValueChange={(value) => {
                                  setCodeManuallySet(true)
                                  if (value === CUSTOM_CODE_VALUE) {
                                    setCustomCodeMode(true)
                                    setFormData((prev) => ({
                                      ...prev,
                                      countryCode: "+",
                                    }))
                                    return
                                  }
                                  setFormData((prev) => ({
                                    ...prev,
                                    countryCode: value,
                                  }))
                                }}
                              >
                                <SelectTrigger
                                  id="gs-countryCode"
                                  aria-label={t("form.countryCodeAria")}
                                  className={cn(
                                    FIELD_CLASS,
                                    "w-[7.25rem] shrink-0 cursor-pointer px-2.5 tabular-nums data-[size=default]:h-12"
                                  )}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {COUNTRY_CODES.map((entry) => (
                                    <SelectItem
                                      key={entry.iso}
                                      value={entry.code}
                                    >
                                      {entry.iso} {entry.code}
                                    </SelectItem>
                                  ))}
                                  <SelectItem value={CUSTOM_CODE_VALUE}>
                                    {t("form.customCodeOption")}
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                            <Input
                              id="gs-phoneNumber"
                              name="phoneNumber"
                              type="tel"
                              autoComplete="tel-national"
                              placeholder={t("form.phonePlaceholder")}
                              value={formData.phoneNumber}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  phoneNumber: e.target.value,
                                }))
                              }
                              onBlur={() => handleBlur("phoneNumber")}
                              aria-invalid={errorFor("phoneNumber") !== null}
                              className={cn(FIELD_CLASS, "min-w-0 flex-1")}
                            />
                          </div>
                          {errorFor("phoneNumber") && (
                            <p className={ERROR_TEXT_CLASS} role="alert">
                              {errorFor("phoneNumber")}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Country with Quick-Fill Corridor Chips */}
                      <div>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <Label
                            htmlFor="gs-country"
                            className="flex items-center gap-2 text-eyebrow text-tafc-ink/75 uppercase"
                          >
                            <span>
                              {t("form.countryLabel")}{" "}
                              <span aria-hidden="true">*</span>
                            </span>
                            {isFieldValid("country") && (
                              <Check
                                aria-hidden="true"
                                className="size-3.5 text-tafc-accent"
                              />
                            )}
                          </Label>
                          <div className="flex items-center gap-1.5">
                            {(["tunisia", "indonesia"] as const).map((key) => {
                              const value = t(`countryQuick.${key}`)
                              const active =
                                formData.country.trim().toLowerCase() ===
                                value.toLowerCase()
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    const matchedCode =
                                      key === "tunisia" ? "+216" : "+62"
                                    setFormData((prev) => ({
                                      ...prev,
                                      country: value,
                                      ...(codeManuallySet
                                        ? {}
                                        : { countryCode: matchedCode }),
                                    }))
                                    setTouched((prev) => ({
                                      ...prev,
                                      country: true,
                                    }))
                                  }}
                                  className={cn(
                                    "cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent",
                                    active
                                      ? "border-tafc-ink bg-tafc-ink text-white"
                                      : "border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink/70 hover:border-tafc-ink/35 hover:text-tafc-ink"
                                  )}
                                >
                                  {value}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                        <Input
                          id="gs-country"
                          name="country"
                          autoComplete="country-name"
                          placeholder={t("form.countryPlaceholder")}
                          value={formData.country}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              country: e.target.value,
                            }))
                          }
                          onBlur={() => handleBlur("country")}
                          aria-invalid={errorFor("country") !== null}
                          className={FIELD_CLASS}
                        />
                        {errorFor("country") && (
                          <p className={ERROR_TEXT_CLASS} role="alert">
                            {errorFor("country")}
                          </p>
                        )}
                      </div>
                    </fieldset>

                    {/* =================================================== */}
                    {/* SECTION 03: COMMERCIAL REQUIREMENTS                 */}
                    {/* =================================================== */}
                    <fieldset className="space-y-6 pt-8">
                      <legend className="mb-1 font-display text-h3 text-tafc-ink">
                        {t("steps.step3Title")}
                      </legend>

                      <div>
                        <Label htmlFor="gs-message" className={LABEL_CLASS}>
                          <span>
                            {t("form.messageLabel")}{" "}
                            <span aria-hidden="true">*</span>
                          </span>
                          {isFieldValid("message") && (
                            <Check
                              aria-hidden="true"
                              className="size-3.5 text-tafc-accent"
                            />
                          )}
                        </Label>
                        <Textarea
                          id="gs-message"
                          name="message"
                          placeholder={t("form.messagePlaceholder")}
                          value={formData.message}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              message: e.target.value,
                            }))
                          }
                          onBlur={() => handleBlur("message")}
                          aria-invalid={errorFor("message") !== null}
                          className={cn(
                            FIELD_CLASS,
                            "h-auto min-h-36 resize-y py-3.5"
                          )}
                        />
                        {errorFor("message") && (
                          <p className={ERROR_TEXT_CLASS} role="alert">
                            {errorFor("message")}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col-reverse items-stretch justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                        <p className="text-meta text-tafc-ink/60">
                          {t("form.requiredNote")}
                        </p>
                        <Button
                          type="submit"
                          variant="ink"
                          size="xl"
                          disabled={isSubmitting}
                          className="cursor-pointer"
                        >
                          {isSubmitting ? (
                            <>
                              <CircleNotch
                                aria-hidden="true"
                                className="size-4 animate-spin"
                              />
                              <span>{t("form.submitting")}</span>
                            </>
                          ) : (
                            <>
                              <span>{t("form.submit")}</span>
                              <ArrowRight
                                aria-hidden="true"
                                className="size-4 rtl:rotate-180"
                              />
                            </>
                          )}
                        </Button>
                      </div>
                    </fieldset>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
