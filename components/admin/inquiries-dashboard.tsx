"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Anchor,
  ArrowsClockwise,
  Check,
  CircleNotch,
  DownloadSimple,
  EnvelopeSimple,
  Globe,
  MagnifyingGlass,
  Phone,
  SignOut,
  Storefront,
  Trash,
  WhatsappLogo,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  INQUIRY_STATUSES,
  PRODUCT_DISPLAY_LABELS,
  type InquiryRole,
  type InquiryStatus,
  type SourcingInquiryRecord,
} from "@/lib/supabase/types"
import { cn } from "@/lib/utils"

interface InquiriesDashboardProps {
  initialInquiries: SourcingInquiryRecord[]
  adminEmail: string
}

const STATUS_META: Record<
  InquiryStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "border-tafc-accent/35 bg-tafc-accent/10 text-tafc-accent",
  },
  in_review: {
    label: "In Review",
    badgeClass: "border-tafc-ink/20 bg-tafc-ink/[0.06] text-tafc-ink",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "border-emerald-700/25 bg-emerald-700/10 text-emerald-800",
  },
  closed: {
    label: "Closed",
    badgeClass: "border-tafc-ink/12 bg-tafc-salt text-tafc-ink/55",
  },
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function toWhatsAppDigits(countryCode: string, phoneNumber: string) {
  return `${countryCode}${phoneNumber}`.replace(/[^\d]/g, "")
}

function escapeCsvCell(value: string | null | undefined) {
  const raw = value ?? ""
  // Neutralize Excel/Sheets CSV formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return `"${neutralized.replaceAll('"', '""')}"`
}

export function InquiriesDashboard({
  initialInquiries,
  adminEmail,
}: InquiriesDashboardProps) {
  const router = useRouter()
  const [inquiries, setInquiries] =
    useState<SourcingInquiryRecord[]>(initialInquiries)
  const [selectedId, setSelectedId] = useState<string | null>(
    initialInquiries[0]?.id ?? null
  )
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | "all">("all")
  const [roleFilter, setRoleFilter] = useState<InquiryRole | "all">("all")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [notesDraftById, setNotesDraftById] = useState<Record<string, string>>(
    {}
  )

  const stats = useMemo(() => {
    let newCount = 0
    let buyers = 0
    let suppliers = 0
    for (const item of inquiries) {
      if (item.status === "new") newCount += 1
      if (item.inquiry_type === "Buyer") buyers += 1
      if (item.inquiry_type === "Supplier") suppliers += 1
    }
    return {
      total: inquiries.length,
      newCount,
      buyers,
      suppliers,
    }
  }, [inquiries])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return inquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (roleFilter !== "all" && item.inquiry_type !== roleFilter) return false
      if (!q) return true
      const haystack = [
        item.full_name,
        item.company_name,
        item.business_email,
        item.country,
        item.phone_number,
        item.product_interest,
        item.message,
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [inquiries, search, statusFilter, roleFilter])

  const selected = useMemo(() => {
    if (!filtered.length) return null
    return filtered.find((item) => item.id === selectedId) ?? filtered[0]
  }, [filtered, selectedId])

  const activeNotes = selected
    ? (notesDraftById[selected.id] ?? selected.internal_notes ?? "")
    : ""
  const notesDirty = selected
    ? activeNotes !== (selected.internal_notes ?? "")
    : false

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const res = await fetch("/api/sourcing-inquiries", { cache: "no-store" })
      const data = await res.json()
      if (res.status === 401) {
        router.push("/admin/login")
        return
      }
      if (!res.ok || !data.success) {
        toast({
          title: data.error || "Unable to refresh inquiries.",
          variant: "destructive",
        })
        return
      }
      setInquiries(data.inquiries)
      toast({ title: "Inquiries refreshed." })
    } catch {
      toast({ title: "Network error while refreshing.", variant: "destructive" })
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/sourcing-inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast({
          title: data.error || "Failed to update status.",
          variant: "destructive",
        })
        return
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry : item))
      )
      toast({ title: `Status updated to ${STATUS_META[nextStatus].label}.` })
    } catch {
      toast({ title: "Unable to update status.", variant: "destructive" })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleSaveNotes = async (id: string) => {
    setSavingNotes(true)
    try {
      const res = await fetch(`/api/sourcing-inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internal_notes: activeNotes }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast({
          title: data.error || "Failed to save notes.",
          variant: "destructive",
        })
        return
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? data.inquiry : item))
      )
      setNotesDraftById((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      toast({ title: "Internal notes saved." })
    } catch {
      toast({ title: "Unable to save notes.", variant: "destructive" })
    } finally {
      setSavingNotes(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/sourcing-inquiries/${id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        toast({
          title: data.error || "Failed to delete inquiry.",
          variant: "destructive",
        })
        return
      }
      setInquiries((prev) => prev.filter((item) => item.id !== id))
      setConfirmDeleteId(null)
      toast({ title: "Inquiry deleted." })
    } catch {
      toast({ title: "Unable to delete inquiry.", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Status",
      "Role",
      "Product",
      "Full Name",
      "Company",
      "Email",
      "Phone",
      "Country",
      "Estimated Quantity",
      "Message",
      "Internal Notes",
    ]
    const rows = filtered.map((item) =>
      [
        item.created_at,
        item.status,
        item.inquiry_type,
        PRODUCT_DISPLAY_LABELS[item.product_interest] ?? item.product_interest,
        item.full_name,
        item.company_name,
        item.business_email,
        `${item.country_code} ${item.phone_number}`.trim(),
        item.country,
        item.estimated_quantity ?? "",
        item.message,
        item.internal_notes,
      ]
        .map(escapeCsvCell)
        .join(",")
    )
    const csv = [headers.join(","), ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `tafc-sourcing-inquiries-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.push("/admin/login")
    router.refresh()
  }

  return (
    <div className="min-h-[100dvh] bg-tafc-salt text-tafc-ink">
      {/* ---- Top Navigation Bar ----------------------------------------- */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-tafc-ink text-white">
        <div className="container-tafc flex min-h-16 flex-wrap items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3.5">
            <Link href="/global-sourcing" className="flex items-center gap-3">
              <Image
                src="/logo.png"
                width={32}
                height={32}
                alt="TAFC"
                className="size-8"
              />
              <div>
                <p className="font-display text-sm font-medium tracking-[0.1em] uppercase">
                  TAFC Commercial Desk
                </p>
                <p className="text-xs text-white/60">
                  Global Sourcing Inquiries
                </p>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden text-meta text-white/65 md:inline">
              {adminEmail}
            </span>
            <Button
              type="button"
              variant="onInk"
              size="sm"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="cursor-pointer"
            >
              <DownloadSimple className="size-4" />
              <span>Export CSV</span>
            </Button>
            <Button
              type="button"
              variant="onInk"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="cursor-pointer"
            >
              <ArrowsClockwise
                className={cn("size-4", isRefreshing && "animate-spin")}
              />
              <span>Refresh</span>
            </Button>
            <Button
              type="button"
              variant="salt"
              size="sm"
              onClick={handleSignOut}
              className="cursor-pointer"
            >
              <SignOut className="size-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container-tafc py-8 lg:py-10">
        {/* ---- Compact KPI Strip ---------------------------------------- */}
        <section
          aria-label="Inquiry metrics"
          className="grid grid-cols-2 divide-y divide-tafc-ink/10 rounded-sm border border-tafc-ink/12 bg-tafc-paper sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        >
          <div className="p-5 sm:p-6">
            <p className="text-eyebrow text-tafc-ink/60 uppercase">
              Total Inquiries
            </p>
            <p className="mt-2 font-display text-stat text-tafc-ink tabular">
              {stats.total}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-eyebrow text-tafc-accent uppercase">
              New / Unread
            </p>
            <p className="mt-2 font-display text-stat text-tafc-accent tabular">
              {stats.newCount}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-eyebrow text-tafc-ink/60 uppercase">Buyers</p>
            <p className="mt-2 font-display text-stat text-tafc-ink tabular">
              {stats.buyers}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-eyebrow text-tafc-ink/60 uppercase">Suppliers</p>
            <p className="mt-2 font-display text-stat text-tafc-ink tabular">
              {stats.suppliers}
            </p>
          </div>
        </section>

        {/* ---- Filter & Search Toolbar ---------------------------------- */}
        <section className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <MagnifyingGlass
              aria-hidden="true"
              className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-tafc-ink/45"
            />
            <Input
              type="search"
              placeholder="Search company, name, email, country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-sm border-tafc-ink/15 bg-tafc-paper ps-10 text-sm text-tafc-ink placeholder:text-tafc-ink/45"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-sm border border-tafc-ink/12 bg-tafc-paper p-1">
              {(["all", ...INQUIRY_STATUSES] as const).map((status) => {
                const active = statusFilter === status
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-tafc-ink text-white"
                        : "text-tafc-ink/70 hover:text-tafc-ink"
                    )}
                  >
                    {status === "all" ? "All" : STATUS_META[status].label}
                  </button>
                )
              })}
            </div>

            {/* Role filter */}
            <div className="flex items-center gap-1 rounded-sm border border-tafc-ink/12 bg-tafc-paper p-1">
              {(["all", "Buyer", "Supplier"] as const).map((role) => {
                const active = roleFilter === role
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={cn(
                      "cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-tafc-accent text-white"
                        : "text-tafc-ink/70 hover:text-tafc-ink"
                    )}
                  >
                    {role === "all" ? "All Roles" : role}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---- Master-Detail Split Workspace ---------------------------- */}
        <section className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* Left Queue */}
          <div className="overflow-hidden rounded-sm border border-tafc-ink/12 bg-tafc-paper lg:col-span-5">
            <div className="flex items-center justify-between border-b border-tafc-ink/10 px-5 py-3.5">
              <span className="text-data text-tafc-ink/60 uppercase">
                Queue ({filtered.length})
              </span>
            </div>

            {filtered.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-display text-base font-medium text-tafc-ink">
                  No inquiries found
                </p>
                <p className="mt-1.5 text-meta text-tafc-ink/60">
                  {inquiries.length === 0
                    ? "New submissions from /global-sourcing/inquiry will appear here."
                    : "Try clearing your search or status filter."}
                </p>
              </div>
            ) : (
              <ul className="max-h-[680px] divide-y divide-tafc-ink/10 overflow-y-auto">
                {filtered.map((item) => {
                  const isSelected = selected?.id === item.id
                  const statusInfo = STATUS_META[item.status]
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id)
                          setConfirmDeleteId(null)
                        }}
                        className={cn(
                          "w-full cursor-pointer border-s-2 px-5 py-4 text-start transition-colors",
                          isSelected
                            ? "border-s-tafc-accent bg-tafc-salt"
                            : "border-s-transparent bg-tafc-paper hover:bg-tafc-salt/60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-medium text-tafc-ink">
                              {item.company_name}
                            </p>
                            <p className="mt-0.5 truncate text-meta text-tafc-ink/70">
                              {item.full_name} · {item.country}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-sm border px-2 py-0.5 text-[0.7rem] font-medium uppercase",
                              statusInfo.badgeClass
                            )}
                          >
                            {statusInfo.label}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-tafc-ink/60">
                          <span className="inline-flex items-center gap-1.5 font-medium text-tafc-ink/80">
                            {item.inquiry_type === "Supplier" ? (
                              <Anchor className="size-3.5 text-tafc-accent" />
                            ) : (
                              <Storefront className="size-3.5 text-tafc-accent" />
                            )}
                            <span>{item.inquiry_type}</span>
                            <span>·</span>
                            <span>
                              {PRODUCT_DISPLAY_LABELS[item.product_interest] ??
                                item.product_interest}
                            </span>
                          </span>
                          <span className="tabular">
                            {formatDate(item.created_at)}
                          </span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Right Detail Panel */}
          <div className="rounded-sm border border-tafc-ink/12 bg-tafc-paper p-6 sm:p-8 lg:col-span-7">
            {!selected ? (
              <div className="py-16 text-center">
                <p className="font-display text-h3 text-tafc-ink">
                  Select an inquiry to inspect
                </p>
                <p className="mt-2 text-meta text-tafc-ink/60">
                  Review commercial details, update status, or log internal notes.
                </p>
              </div>
            ) : (
              <div>
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-tafc-ink/10 pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-sm bg-tafc-ink px-2.5 py-1 text-xs font-medium text-white">
                        {selected.inquiry_type === "Supplier" ? (
                          <Anchor className="size-3.5 text-tafc-accent-bright" />
                        ) : (
                          <Storefront className="size-3.5 text-tafc-accent-bright" />
                        )}
                        {selected.inquiry_type}
                      </span>
                      <span className="rounded-sm border border-tafc-accent/30 bg-tafc-accent/10 px-2.5 py-1 text-xs font-medium text-tafc-accent">
                        {PRODUCT_DISPLAY_LABELS[selected.product_interest] ??
                          selected.product_interest}
                      </span>
                      {selected.estimated_quantity && (
                        <span className="rounded-sm border border-tafc-ink/12 bg-tafc-salt px-2.5 py-1 text-xs font-medium text-tafc-ink/80">
                          {selected.estimated_quantity}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 font-display text-h2 text-tafc-ink">
                      {selected.company_name}
                    </h2>
                    <p className="mt-1 text-body text-tafc-ink/75">
                      {selected.full_name}
                    </p>
                  </div>

                  <div className="text-start sm:text-end">
                    <p className="text-meta text-tafc-ink/60 tabular">
                      {formatDate(selected.created_at)}
                    </p>
                    <p className="mt-1 text-xs tracking-[0.08em] text-tafc-ink/50 uppercase">
                      Locale: {selected.locale}
                    </p>
                  </div>
                </div>

                {/* Direct Contact Bar */}
                <div className="grid gap-4 border-b border-tafc-ink/10 py-5 sm:grid-cols-3">
                  <div>
                    <span className="block text-xs tracking-[0.08em] text-tafc-ink/55 uppercase">
                      Email
                    </span>
                    <a
                      href={`mailto:${selected.business_email}`}
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-tafc-accent hover:underline"
                    >
                      <EnvelopeSimple className="size-4 shrink-0" />
                      <span className="break-all">{selected.business_email}</span>
                    </a>
                  </div>

                  <div>
                    <span className="block text-xs tracking-[0.08em] text-tafc-ink/55 uppercase">
                      Phone / WhatsApp
                    </span>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <a
                        href={`tel:${selected.country_code}${selected.phone_number}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-tafc-ink hover:text-tafc-accent"
                      >
                        <Phone className="size-4 shrink-0 text-tafc-accent" />
                        <span dir="ltr" className="tabular-nums">
                          {`${selected.country_code} ${selected.phone_number}`.trim()}
                        </span>
                      </a>
                      {toWhatsAppDigits(
                        selected.country_code,
                        selected.phone_number
                      ) && (
                        <a
                          href={`https://wa.me/${toWhatsAppDigits(
                            selected.country_code,
                            selected.phone_number
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                        >
                          <WhatsappLogo className="size-4" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs tracking-[0.08em] text-tafc-ink/55 uppercase">
                      Country
                    </span>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-tafc-ink">
                      <Globe className="size-4 shrink-0 text-tafc-accent" />
                      <span>{selected.country}</span>
                    </p>
                  </div>
                </div>

                {/* Inquiry Message */}
                <div className="border-b border-tafc-ink/10 py-6">
                  <span className="block text-eyebrow text-tafc-ink/60 uppercase">
                    Commercial Message
                  </span>
                  <div className="mt-3 rounded-sm border border-tafc-ink/10 bg-tafc-salt/70 p-4 text-body leading-relaxed whitespace-pre-wrap text-tafc-ink">
                    {selected.message}
                  </div>
                </div>

                {/* Workflow Status Controls */}
                <div className="border-b border-tafc-ink/10 py-6">
                  <span className="block text-eyebrow text-tafc-ink/60 uppercase">
                    Workflow Status
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INQUIRY_STATUSES.map((status) => {
                      const active = selected.status === status
                      return (
                        <button
                          key={status}
                          type="button"
                          disabled={updatingStatus || active}
                          onClick={() => handleStatusChange(selected.id, status)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-default",
                            active
                              ? "border-tafc-ink bg-tafc-ink text-white"
                              : "border-tafc-ink/15 bg-tafc-paper text-tafc-ink/75 hover:border-tafc-ink/35 hover:text-tafc-ink"
                          )}
                        >
                          {active && <Check weight="bold" className="size-3.5" />}
                          <span>{STATUS_META[status].label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Internal Team Notes */}
                <div className="border-b border-tafc-ink/10 py-6">
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="admin-internal-notes"
                      className="text-eyebrow text-tafc-ink/60 uppercase"
                    >
                      Internal Team Notes
                    </label>
                    <Button
                      type="button"
                      variant="ink"
                      size="sm"
                      disabled={!notesDirty || savingNotes}
                      onClick={() => handleSaveNotes(selected.id)}
                      className="cursor-pointer"
                    >
                      {savingNotes ? (
                        <>
                          <CircleNotch className="size-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>Save Notes</span>
                      )}
                    </Button>
                  </div>
                  <Textarea
                    id="admin-internal-notes"
                    placeholder="Add pricing sent, follow-up date, container specs, or supplier verification notes..."
                    value={activeNotes}
                    onChange={(e) =>
                      setNotesDraftById((prev) => ({
                        ...prev,
                        [selected.id]: e.target.value,
                      }))
                    }
                    className="mt-3 min-h-28 rounded-sm border-tafc-ink/15 bg-tafc-salt/60 text-sm text-tafc-ink placeholder:text-tafc-ink/45 focus-visible:border-tafc-accent focus-visible:bg-tafc-paper"
                  />
                </div>

                {/* Danger Zone: Delete */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-5">
                  <span className="text-xs text-tafc-ink/45 tabular">
                    ID: {selected.id}
                  </span>

                  {confirmDeleteId === selected.id ? (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="onLight"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={deletingId === selected.id}
                        onClick={() => handleDelete(selected.id)}
                        className="cursor-pointer"
                      >
                        {deletingId === selected.id ? (
                          <CircleNotch className="size-4 animate-spin" />
                        ) : (
                          <Trash className="size-4" />
                        )}
                        <span>Confirm Delete</span>
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDeleteId(selected.id)}
                      className="cursor-pointer text-tafc-invalid hover:bg-tafc-invalid/10 hover:text-tafc-invalid"
                    >
                      <Trash className="size-4" />
                      <span>Delete Inquiry</span>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
