"use client"

import Image from "next/image"
import {
    ArrowUpRight,
    CircleNotch,
    EnvelopeSimple,
    FacebookLogo,
    InstagramLogo,
    Phone,
    WhatsappLogo,
} from "@phosphor-icons/react"
import { useTranslations } from "next-intl"
import { useState, FormEvent } from "react"
import { toast } from "@/hooks/use-toast"

import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Reveal } from "@/components/ui/reveal"
import { Eyebrow } from "@/components/ui/section-intro"
import { cn } from "@/lib/utils"

const FIELD =
    "h-12 rounded-sm border-tafc-ink/15 bg-tafc-salt text-tafc-ink placeholder:text-tafc-ink/60 focus-visible:border-tafc-accent focus-visible:ring-3 focus-visible:ring-tafc-accent/20 aria-[invalid=true]:border-tafc-invalid/70 aria-[invalid=true]:focus-visible:ring-tafc-invalid/20"
const LABEL = "text-eyebrow text-tafc-ink/65 uppercase"
const ERROR_TEXT = "mt-2 text-start text-meta text-tafc-invalid"

const FIELD_ORDER = ["name", "email", "message"] as const
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FlagID = () => (
    <svg viewBox="0 0 3 2" className="h-3.5 w-5 shrink-0 rounded-[2px] border border-black/10" aria-label="Indonésie">
        <rect width="3" height="1" fill="#CE1126" />
        <rect y="1" width="3" height="1" fill="#FFFFFF" />
    </svg>
)

const FlagFR = () => (
    <svg viewBox="0 0 3 2" className="h-3.5 w-5 shrink-0 rounded-[2px] border border-black/10" aria-label="France">
        <rect width="1" height="2" fill="#002395" />
        <rect x="1" width="1" height="2" fill="#FFFFFF" />
        <rect x="2" width="1" height="2" fill="#ED2939" />
    </svg>
)

const FlagSA = () => (
    <svg viewBox="0 0 3 2" className="h-3.5 w-5 shrink-0 rounded-[2px] border border-black/10" aria-label="Arabie Saoudite">
        <rect width="3" height="2" fill="#006C35" />
        <rect x="0.6" y="0.65" width="1.8" height="0.22" rx="0.08" fill="#FFFFFF" />
        <rect x="0.8" y="1.15" width="1.4" height="0.14" rx="0.07" fill="#FFFFFF" />
    </svg>
)

export default function ContactPage() {
    const t = useTranslations('contactPage')

    const [formData, setFormData] = useState({
        name: "",
        company: "",
        email: "",
        phone: "",
        message: ""
    })
    const [isLoading, setIsLoading] = useState(false)
    const [touched, setTouched] = useState<Record<string, boolean>>({})

    const errorFor = (field: keyof typeof formData): string | null => {
        if (!touched[field]) return null
        if (field === "name" && !formData.name.trim()) return t('form.errors.nameRequired')
        if (field === "email") {
            if (!formData.email.trim()) return t('form.errors.emailRequired')
            if (!EMAIL_RE.test(formData.email)) return t('form.errors.emailInvalid')
        }
        if (field === "message" && !formData.message.trim()) return t('form.errors.messageRequired')
        return null
    }

    const formIsValid = () =>
        Boolean(formData.name.trim()) &&
        Boolean(formData.email.trim()) &&
        EMAIL_RE.test(formData.email) &&
        Boolean(formData.message.trim())

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setTouched(prev => ({ ...prev, [e.target.id]: true }))
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        setTouched({ name: true, email: true, message: true })
        if (!formIsValid()) {
            const firstInvalid = FIELD_ORDER.find(f => errorFor(f) !== null || (
                f === "name" ? !formData.name.trim() :
                f === "email" ? (!formData.email.trim() || !EMAIL_RE.test(formData.email)) :
                !formData.message.trim()
            ))
            if (firstInvalid) {
                document.getElementById(firstInvalid)?.focus()
            }
            return
        }

        setIsLoading(true)

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            })

            const data = await response.json()

            if (data.success) {
                toast({ title: t('form.success') })
                setFormData({
                    name: "",
                    company: "",
                    email: "",
                    phone: "",
                    message: ""
                })
                setTouched({})
            } else {
                toast({ title: data.error || t('form.error'), variant: "destructive" })
            }
        } catch {
            toast({ title: t('form.error'), variant: "destructive" })
        } finally {
            setIsLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.id]: e.target.value
        }))
    }

    const fieldError = (id: string) => {
        const err = errorFor(id as keyof typeof formData)
        if (!err) return null
        return <p className={ERROR_TEXT} role="alert">{err}</p>
    }

    return (
        <>
            <Header />
            <main id="main-content" className="min-h-screen bg-tafc-salt">

                {/* ---- Hero band --------------------------------------------- */}
                <section className="border-b border-tafc-ink/12 bg-tafc-salt pt-28 pb-14 md:pt-32 md:pb-18">
                    <div className="container-tafc">
                        <Reveal y={20} className="max-w-3xl">
                            <h1 className="font-display text-h1 text-balance text-tafc-ink">
                                {t('hero.title')}
                            </h1>
                            <p className="mt-6 max-w-xl text-deck text-pretty text-tafc-ink/65">
                                {t('hero.subtitle')}
                            </p>
                        </Reveal>
                    </div>
                </section>

                <div className="container-tafc section-y-tight">

                    {/* ---- Map banner ---------------------------------------- */}
                    <Reveal y={16} className="mb-10">
                        <div className="overflow-hidden rounded-sm border border-tafc-ink/12 bg-tafc-paper">
                            <Image
                                src="/Carte.webp"
                                alt={t('cards.location.title')}
                                width={2008}
                                height={783}
                                sizes="(max-width: 1280px) 100vw, 1280px"
                                className="h-auto w-full object-cover"
                                priority
                            />
                        </div>
                    </Reveal>

                    {/* ---- Direct channels ----------------------------------- */}
                    <Reveal y={16} delay={0.08}>
                        <div className="grid gap-6 md:grid-cols-3">

                            {/* 1. WHATSAPP */}
                            <div className="flex flex-col rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 transition-colors duration-300 hover:border-tafc-ink/25 md:p-8">
                                <div className="flex items-start justify-between gap-4 border-b border-tafc-ink/10 pb-5">
                                    <div>
                                        <h2 className="text-data font-medium tracking-wider text-tafc-ink uppercase">
                                            {t('cards.whatsapp.title')}
                                        </h2>
                                        <p className="mt-1.5 text-meta text-tafc-ink/60">
                                            {t('cards.whatsapp.subtitle')}
                                        </p>
                                    </div>
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-tafc-ink/10 bg-tafc-salt text-tafc-ink/80">
                                        <WhatsappLogo weight="regular" className="size-5" aria-hidden="true" />
                                    </span>
                                </div>

                                <div className="mt-6 flex flex-1 flex-col gap-3">
                                    <a
                                        href="https://wa.me/628212403522"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`WhatsApp ${t('team.hakim')}`}
                                        className="group flex items-center justify-between gap-4 rounded-sm border border-tafc-ink/10 bg-tafc-salt/60 px-4 py-3.5 transition-all duration-300 hover:border-tafc-ink/30 hover:bg-tafc-salt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"
                                    >
                                        <span className="text-meta font-medium tracking-wide text-tafc-ink uppercase">
                                            {t('team.hakim')}
                                        </span>
                                        <span className="inline-flex size-8 items-center justify-center rounded-full border border-tafc-ink/12 bg-tafc-paper text-tafc-ink/70 transition-colors duration-300 group-hover:border-tafc-ink group-hover:bg-tafc-ink group-hover:text-white">
                                            <ArrowUpRight className="size-4" aria-hidden="true" />
                                        </span>
                                    </a>

                                    <a
                                        href="https://wa.me/6285221809835"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`WhatsApp ${t('team.zied')}`}
                                        className="group flex items-center justify-between gap-4 rounded-sm border border-tafc-ink/10 bg-tafc-salt/60 px-4 py-3.5 transition-all duration-300 hover:border-tafc-ink/30 hover:bg-tafc-salt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tafc-accent"
                                    >
                                        <span className="text-meta font-medium tracking-wide text-tafc-ink uppercase">
                                            {t('team.zied')}
                                        </span>
                                        <span className="inline-flex size-8 items-center justify-center rounded-full border border-tafc-ink/12 bg-tafc-paper text-tafc-ink/70 transition-colors duration-300 group-hover:border-tafc-ink group-hover:bg-tafc-ink group-hover:text-white">
                                            <ArrowUpRight className="size-4" aria-hidden="true" />
                                        </span>
                                    </a>
                                </div>
                            </div>

                            {/* 2. APPEL DIRECT */}
                            <div className="flex flex-col rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 transition-colors duration-300 hover:border-tafc-ink/25 md:p-8">
                                <div className="flex items-start justify-between gap-4 border-b border-tafc-ink/10 pb-5">
                                    <div>
                                        <h2 className="text-data font-medium tracking-wider text-tafc-ink uppercase">
                                            {t('cards.phone.title')}
                                        </h2>
                                        <p className="mt-1.5 text-meta text-tafc-ink/60">
                                            {t('cards.phone.subtitle')}
                                        </p>
                                    </div>
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-tafc-ink/10 bg-tafc-salt text-tafc-ink/80">
                                        <Phone weight="regular" className="size-5" aria-hidden="true" />
                                    </span>
                                </div>

                                <ul className="mt-6 space-y-2.5 text-meta text-tafc-ink">
                                    <li>
                                        <a
                                            href="tel:+628212403522"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span className="inline-flex items-center gap-3 tabular-nums">
                                                <FlagID />
                                                <span dir="ltr">+62 821-2403-522</span>
                                            </span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="tel:+6285221809835"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span className="inline-flex items-center gap-3 tabular-nums">
                                                <FlagID />
                                                <span dir="ltr">+62 852-2180-9835</span>
                                            </span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="tel:+33760446185"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span className="inline-flex items-center gap-3 tabular-nums">
                                                <FlagFR />
                                                <span dir="ltr">+33 7 60 44 61 85</span>
                                            </span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="tel:+966535627417"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span className="inline-flex items-center gap-3 tabular-nums">
                                                <FlagSA />
                                                <span dir="ltr">+966 535-627-417</span>
                                            </span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            {/* 3. EMAIL */}
                            <div className="flex flex-col rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 transition-colors duration-300 hover:border-tafc-ink/25 md:p-8">
                                <div className="flex items-start justify-between gap-4 border-b border-tafc-ink/10 pb-5">
                                    <div>
                                        <h2 className="text-data font-medium tracking-wider text-tafc-ink uppercase">
                                            {t('cards.email.title')}
                                        </h2>
                                        <p className="mt-1.5 text-meta text-tafc-ink/60">
                                            {t('cards.email.subtitle')}
                                        </p>
                                    </div>
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-tafc-ink/10 bg-tafc-salt text-tafc-ink/80">
                                        <EnvelopeSimple weight="regular" className="size-5" aria-hidden="true" />
                                    </span>
                                </div>

                                <ul className="mt-6 space-y-2.5 text-meta text-tafc-ink">
                                    <li>
                                        <a
                                            href="mailto:imports@tafc.tn"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span dir="ltr">imports@tafc.tn</span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="mailto:exports@tafc.tn"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span dir="ltr">exports@tafc.tn</span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="mailto:sales@tafc.tn"
                                            className="group flex items-center justify-between rounded-sm px-2.5 py-2 -mx-2.5 transition-colors duration-200 hover:bg-tafc-salt hover:text-tafc-accent"
                                        >
                                            <span dir="ltr">sales@tafc.tn</span>
                                            <ArrowUpRight className="size-3.5 text-tafc-ink/35 transition-colors duration-200 group-hover:text-tafc-accent" aria-hidden="true" />
                                        </a>
                                    </li>
                                </ul>
                            </div>

                        </div>
                    </Reveal>

                    {/* ---- Context + form ------------------------------------ */}
                    <div className="mt-16 grid items-start gap-8 lg:grid-cols-12">

                        {/* Left: location + socials */}
                        <div className="space-y-4 lg:col-span-4">
                            <Reveal x={-24} y={0}>
                                <div className="bg-tafc-ink p-8 md:p-10">
                                    <Eyebrow tone="ink">{t('cards.location.subtitle')}</Eyebrow>
                                    <h2 className="mt-6 font-display text-h3 text-white">
                                        {t('cards.location.title')}
                                    </h2>
                                    <p className="mt-4 text-meta leading-relaxed text-white/65">
                                        {t('cards.location.desc')}
                                    </p>
                                </div>
                            </Reveal>

                            <Reveal x={-24} y={0} delay={0.1}>
                                <div className="grid grid-cols-2 gap-4">
                                    <a
                                        href="https://www.instagram.com/tafc.seafood/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group inline-flex items-center gap-3 rounded-sm border border-tafc-ink/15 bg-tafc-paper px-5 py-4 transition-colors duration-300 hover:border-tafc-accent focus-visible:ring-3 focus-visible:ring-tafc-accent/30 focus-visible:outline-none"
                                    >
                                        <InstagramLogo
                                            aria-hidden="true"
                                            className="size-4.5 text-tafc-ink/70 transition-colors duration-300 group-hover:text-tafc-accent"
                                        />
                                        <span className="text-meta font-medium text-tafc-ink/75">
                                            {t('cards.socials.instagram')}
                                        </span>
                                    </a>

                                    <a
                                        href="https://www.facebook.com/profile.php?id=61585917932963"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group inline-flex items-center gap-3 rounded-sm border border-tafc-ink/15 bg-tafc-paper px-5 py-4 transition-colors duration-300 hover:border-tafc-accent focus-visible:ring-3 focus-visible:ring-tafc-accent/30 focus-visible:outline-none"
                                    >
                                        <FacebookLogo
                                            aria-hidden="true"
                                            className="size-4.5 text-tafc-ink/70 transition-colors duration-300 group-hover:text-tafc-accent"
                                        />
                                        <span className="text-meta font-medium text-tafc-ink/75">
                                            {t('cards.socials.facebook')}
                                        </span>
                                    </a>
                                </div>
                            </Reveal>
                        </div>

                        {/* Right: quote form */}
                        <Reveal x={24} y={0} delay={0.12} className="lg:col-span-8">
                            <div className="rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 lg:p-10">
                                <div className="mb-8 border-b border-tafc-ink/12 pb-6">
                                    <Eyebrow>{t('form.subtitle')}</Eyebrow>
                                    <h2 className="mt-6 font-display text-h2 text-tafc-ink">{t('form.title')}</h2>
                                </div>

                                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div>
                                            <Label htmlFor="name" className={cn(LABEL, "mb-2 block")}>{t('form.name')}</Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                aria-invalid={errorFor("name") !== null}
                                                className={FIELD}
                                            />
                                            {fieldError("name")}
                                        </div>
                                        <div>
                                            <Label htmlFor="company" className={cn(LABEL, "mb-2 block")}>{t('form.company')}</Label>
                                            <Input
                                                id="company"
                                                value={formData.company}
                                                onChange={handleChange}
                                                className={FIELD}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div>
                                            <Label htmlFor="email" className={cn(LABEL, "mb-2 block")}>{t('form.email')}</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                aria-invalid={errorFor("email") !== null}
                                                className={FIELD}
                                            />
                                            {fieldError("email")}
                                        </div>
                                        <div>
                                            <Label htmlFor="phone" className={cn(LABEL, "mb-2 block")}>{t('form.phone')}</Label>
                                            <Input
                                                id="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className={FIELD}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="message" className={cn(LABEL, "mb-2 block")}>{t('form.message')}</Label>
                                        <Textarea
                                            id="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            aria-invalid={errorFor("message") !== null}
                                            className={cn(FIELD, "h-auto min-h-36 resize-none py-3.5")}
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
                                                    {t('form.sending') || "Sending..."}
                                                </>
                                            ) : (
                                                t('form.submit')
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    )
}