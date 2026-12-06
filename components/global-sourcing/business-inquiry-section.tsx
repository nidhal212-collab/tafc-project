"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  ArrowRight,
  Check,
  CheckCircle,
  CircleNotch,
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
import { Reveal } from "@/components/ui/reveal"
import { SectionShell } from "@/components/ui/section-shell"
import { SectionIntro } from "@/components/ui/section-intro"
import { DataLabel } from "@/components/ui/spec"
import { toast } from "@/hooks/use-toast"
import type { ProductInterestOption } from "@/lib/global-sourcing-data"
import { cn } from "@/lib/utils"

export type InquiryTypeOption = "Supplier" | "Buyer"

export interface BusinessInquiryFormState {
  fullName: string
  companyName: string
  businessEmail: string
  phoneNumber: string
  country: string
  inquiryType: InquiryTypeOption | ""
  productInterest: ProductInterestOption | ""
  estimatedQuantity: string
  message: string
}

interface BusinessInquirySectionProps {
  preselectedInquiryType?: InquiryTypeOption | ""
  preselectedProductInterest?: ProductInterestOption | ""
  preselectedProductNote?: string
  selectionVersion: number
}

const INITIAL_STATE: BusinessInquiryFormState = {
  fullName: "",
  companyName: "",
  businessEmail: "",
  phoneNumber: "",
  country: "",
  inquiryType: "",
  productInterest: "",
  estimatedQuantity: "",
  message: "",
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const REQUIRED_FIELDS: (keyof BusinessInquiryFormState)[] = [
  "inquiryType",
  "fullName",
  "companyName",
  "businessEmail",
  "phoneNumber",
  "country",
  "productInterest",
  "message",
]

const PRODUCT_OPTIONS: ProductInterestOption[] = [
  "Yellowfin Tuna Loins",
  "Skipjack Tuna Loins",
  "Other",
]

const FIELD_CLASS =
  "h-12 rounded-sm border-tafc-ink/15 bg-tafc-paper text-tafc-ink placeholder:text-tafc-ink/45 transition-colors duration-150 focus-visible:border-tafc-accent focus-visible:ring-3 focus-visible:ring-tafc-accent/20 aria-[invalid=true]:border-tafc-invalid aria-[invalid=true]:focus-visible:ring-tafc-invalid/20"
const LABEL_CLASS =
  "mb-2 flex items-center justify-between text-eyebrow text-tafc-ink/70 uppercase"
const ERROR_TEXT_CLASS = "mt-1.5 text-start text-meta text-tafc-invalid"

export function BusinessInquirySection({
  preselectedInquiryType = "",
  preselectedProductInterest = "",
  preselectedProductNote = "",
  selectionVersion,
}: BusinessInquirySectionProps) {
  const t = useTranslations("globalSourcing.inquiry")
  const reduceMotion = useReducedMotion()
  const [formData, setFormData] =
    useState<BusinessInquiryFormState>(INITIAL_STATE)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedSummary, setSubmittedSummary] =
    useState<BusinessInquiryFormState | null>(null)

  // Apply preselected Inquiry Type or Product Interest from upstream CTAs.
  useEffect(() => {
    if (selectionVersion === 0) return

    setSubmittedSummary(null)
    setFormData((prev) => ({
      ...prev,
      inquiryType: preselectedInquiryType || prev.inquiryType,
      productInterest: preselectedProductInterest || prev.productInterest,
      message:
        preselectedProductNote && !prev.message.trim()
          ? t("notePrefix", { product: preselectedProductNote })
          : prev.message,
    }))
  }, [
    selectionVersion,
    preselectedInquiryType,
    preselectedProductInterest,
    preselectedProductNote,
    t,
  ])

  const validateField = (
    field: keyof BusinessInquiryFormState,
    data: BusinessInquiryFormState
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

  const errorFor = (field: keyof BusinessInquiryFormState): string | null => {
    if (!touched[field]) return null
    return validateField(field, formData)
  }

  const isFieldValid = (field: keyof BusinessInquiryFormState): boolean =>
    Boolean(touched[field]) && validateField(field, formData) === null

  const handleBlur = (field: keyof BusinessInquiryFormState) => {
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
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          company: formData.companyName.trim(),
          email: formData.businessEmail.trim(),
          phone: formData.phoneNumber.trim(),
          country: formData.country.trim(),
          volume: formData.estimatedQuantity.trim(),
          partnershipType: `Global Sourcing (${formData.inquiryType} / ${formData.productInterest})`,
          message: formData.message.trim(),
          inquiryType: "partnership",
        }),
      })

      const data = await response.json()

      if (data.success) {
        const snapshot = { ...formData }
        setSubmittedSummary(snapshot)
        setFormData(INITIAL_STATE)
        setTouched({})
        toast({ title: t("form.toastSuccess") })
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
    setFormData(INITIAL_STATE)
    setTouched({})
    setSubmittedSummary(null)
  }

  return (
    <SectionShell id="business-inquiry" tone="paper" className="scroll-mt-24">
      <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* ---- Left Editorial Column ------------------------------------ */}
        <div className="lg:col-span-5">
          <SectionIntro
            tone="paper"
            title={t("title")}
            deck={t("deck")}
            size="h1"
          />

          <Reveal delay={0.08}>
            <div className="mt-10 rounded-sm border border-tafc-ink/12 bg-tafc-salt p-7">
              <DataLabel tone="light" className="text-tafc-accent">
                {t("scopeLabel")}
              </DataLabel>
              <p className="mt-2 font-display text-h3 text-tafc-ink">
                {t("scopeRoute")}
              </p>
              <p className="mt-3 text-meta leading-relaxed text-tafc-ink/70">
                {t("scopeDesc")}
              </p>

              <div className="mt-6 border-t border-tafc-ink/12 pt-5">
                <span className="block text-[0.72rem] font-medium tracking-[0.1em] text-tafc-ink/60 uppercase">
                  {t("directPrompt")}
                </span>
                <Link
                  href="/contact"
                  className="group mt-2 inline-flex items-center gap-2 text-sm font-medium text-tafc-accent transition-colors hover:text-tafc-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tafc-accent"
                >
                  <span>{t("directLink")}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---- Right B2B Form Column ------------------------------------ */}
        <Reveal x={18} y={0} delay={0.08} className="lg:col-span-7">
          <div className="rounded-sm border border-tafc-ink/12 bg-tafc-salt p-6 sm:p-10">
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
                  className="rounded-sm border border-tafc-accent/35 bg-tafc-paper p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <CheckCircle
                      weight="regular"
                      aria-hidden="true"
                      className="mt-0.5 size-6 shrink-0 text-tafc-accent"
                    />
                    <div className="min-w-0 flex-1">
                      <DataLabel tone="light" className="text-tafc-accent">
                        {t("form.successBadge")}
                      </DataLabel>
                      <h3 className="mt-1.5 font-display text-h3 text-tafc-ink">
                        {t("form.successTitle")}
                      </h3>
                      <p className="mt-3 text-body leading-relaxed text-tafc-ink/75">
                        {t("form.successBody")}
                      </p>

                      <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-tafc-ink/12 py-4 text-meta sm:grid-cols-2">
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

                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <Button
                          type="button"
                          variant="ink"
                          onClick={handleReset}
                          className="cursor-pointer"
                        >
                          {t("form.newInquiry")}
                        </Button>
                        <Button
                          asChild
                          variant="quiet"
                          size="inline"
                          className="ms-auto font-medium text-tafc-accent rtl:hover:[&_svg]:-translate-x-1"
                        >
                          <Link href="/contact">
                            <span>{t("form.directContactCta")}</span>
                            <ArrowRight
                              aria-hidden="true"
                              className="size-4 rtl:rotate-180"
                            />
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
                  className="space-y-6"
                >
                  {/* Segmented Inquiry Type Selector */}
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
                      className="grid grid-cols-2 gap-1.5 rounded-sm border border-tafc-ink/15 bg-tafc-paper p-1"
                    >
                      {(["Supplier", "Buyer"] as const).map((option) => {
                        const selected = formData.inquiryType === option
                        const label =
                          option === "Supplier"
                            ? t("form.supplierOption")
                            : t("form.buyerOption")
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                inquiryType: option,
                              }))
                              setTouched((prev) => ({
                                ...prev,
                                inquiryType: true,
                              }))
                            }}
                            className={cn(
                              "relative flex h-11 cursor-pointer items-center justify-center rounded-sm text-sm font-medium transition-[color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent",
                              selected
                                ? "text-white"
                                : "text-tafc-ink/75 hover:text-tafc-ink"
                            )}
                          >
                            {selected && (
                              <motion.span
                                layoutId="gs-inquiry-type-thumb"
                                transition={
                                  reduceMotion
                                    ? { duration: 0.12 }
                                    : {
                                        type: "spring",
                                        bounce: 0,
                                        duration: 0.3,
                                      }
                                }
                                aria-hidden="true"
                                className="absolute inset-0 rounded-sm bg-tafc-ink"
                              />
                            )}
                            <span className="relative z-10">{label}</span>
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

                  {/* Full Name & Company Name */}
                  <div className="grid gap-6 sm:grid-cols-2">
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
                      <Label htmlFor="gs-companyName" className={LABEL_CLASS}>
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

                  {/* Business Email & Phone Number */}
                  <div className="grid gap-6 sm:grid-cols-2">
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
                      <Label htmlFor="gs-phoneNumber" className={LABEL_CLASS}>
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
                      <Input
                        id="gs-phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        autoComplete="tel"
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
                        className={FIELD_CLASS}
                      />
                      {errorFor("phoneNumber") && (
                        <p className={ERROR_TEXT_CLASS} role="alert">
                          {errorFor("phoneNumber")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Country & Product Interest */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="gs-country" className={LABEL_CLASS}>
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
                      <Select
                        value={formData.productInterest}
                        onValueChange={(value) => {
                          setFormData((prev) => ({
                            ...prev,
                            productInterest: value as ProductInterestOption,
                          }))
                          setTouched((prev) => ({
                            ...prev,
                            productInterest: true,
                          }))
                        }}
                      >
                        <SelectTrigger
                          id="gs-productInterest"
                          aria-invalid={errorFor("productInterest") !== null}
                          className={cn(
                            FIELD_CLASS,
                            "w-full cursor-pointer px-3 data-[size=default]:h-12"
                          )}
                        >
                          <SelectValue
                            placeholder={t("form.productInterestPlaceholder")}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {PRODUCT_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {t(`form.productOptions.${option}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errorFor("productInterest") && (
                        <p className={ERROR_TEXT_CLASS} role="alert">
                          {errorFor("productInterest")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Estimated Quantity */}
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

                  {/* Message */}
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

                  {/* Submit Row */}
                  <div className="flex flex-col items-start justify-between gap-4 border-t border-tafc-ink/10 pt-6 sm:flex-row sm:items-center">
                    <p className="text-meta text-tafc-ink/60">
                      {t("form.requiredNote")}
                    </p>

                    <Button
                      type="submit"
                      size="xl"
                      variant="ink"
                      disabled={isSubmitting}
                      className="w-full cursor-pointer sm:w-auto"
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
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  )
}
