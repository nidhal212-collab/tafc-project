import { NextResponse } from "next/server"
import { z } from "zod"
import { Resend } from "resend"
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  getAuthorizedAdmin,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/server"

const createInquirySchema = z.object({
  inquiryType: z.enum(["Buyer", "Supplier"]),
  productInterest: z.enum([
    "Yellowfin Tuna Loins",
    "Skipjack Tuna Loins",
    "Other",
  ]),
  fullName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(1).max(160),
  businessEmail: z.string().trim().email().max(200),
  countryCode: z.string().trim().max(12).optional().default(""),
  phoneNumber: z.string().trim().min(6).max(40),
  country: z.string().trim().min(1).max(100),
  estimatedQuantity: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  locale: z.enum(["fr", "en", "ar"]).optional().default("fr"),
  // Honeypot anti-bot field (must stay empty for real users)
  website: z.string().max(200).optional().default(""),
})

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT_MAX = 5
const ipBuckets = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS
  const recent = (ipBuckets.get(ip) ?? []).filter((ts) => ts > cutoff)

  if (recent.length >= RATE_LIMIT_MAX) {
    ipBuckets.set(ip, recent)
    return true
  }

  recent.push(now)
  ipBuckets.set(ip, recent)

  // Prevent unbounded memory growth on long-lived instances
  if (ipBuckets.size > 2000) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) ipBuckets.delete(key)
    }
  }

  return false
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

function escapeHtml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;")
}

/**
 * POST /api/sourcing-inquiries
 * Public submission endpoint for /global-sourcing/inquiry.
 * Validates payload with Zod, stores in Supabase, and triggers an optional
 * Resend notification email.
 */
export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request)
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests. Please try again in a few minutes.",
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const parsed = createInquirySchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const data = parsed.data

    // Silently accept and drop honeypot bot submissions
    if (data.website.trim().length > 0) {
      return NextResponse.json({ success: true })
    }

    let savedId: string | null = null

    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            process.env.NODE_ENV === "development"
              ? "Supabase is not configured yet (missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)."
              : "Service temporarily unavailable.",
        },
        { status: 500 }
      )
    }

    const supabaseAdmin = createSupabaseServiceClient()
    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("sourcing_inquiries")
      .insert({
        inquiry_type: data.inquiryType,
        product_interest: data.productInterest,
        estimated_quantity: data.estimatedQuantity || null,
        full_name: data.fullName,
        company_name: data.companyName,
        business_email: data.businessEmail,
        country_code: data.countryCode,
        phone_number: data.phoneNumber,
        country: data.country,
        message: data.message,
        locale: data.locale,
        source: "global-sourcing",
      })
      .select("id")
      .single()

    if (insertError) {
      console.error("SUPABASE INSERT ERROR:", insertError)
      return NextResponse.json(
        {
          success: false,
          error: "Unable to save inquiry to database.",
        },
        { status: 500 }
      )
    }

    savedId = inserted?.id ?? null

    // Non-blocking Resend notification email if configured
    const resendKey = process.env.RESEND_API_KEY
    const to = process.env.TAFC_TEST_EMAIL
    const from = process.env.RESEND_FROM ?? "TAFC <sales@tafc.tn>"

    if (resendKey && to) {
      try {
        const resend = new Resend(resendKey)
        const formattedPhone = `${data.countryCode} ${data.phoneNumber}`.trim()
        const safeName = data.fullName.replace(/[\r\n]+/g, " ").trim()

        await resend.emails.send({
          from,
          to: [to],
          replyTo: data.businessEmail,
          subject: `TAFC Global Sourcing | ${data.inquiryType} - ${safeName}`,
          text: [
            `New TAFC Global Sourcing Inquiry`,
            `Role: ${data.inquiryType}`,
            `Product: ${data.productInterest}`,
            `Name: ${data.fullName}`,
            `Company: ${data.companyName}`,
            `Email: ${data.businessEmail}`,
            `Phone: ${formattedPhone}`,
            `Country: ${data.country}`,
            `Estimated Quantity: ${data.estimatedQuantity || "Not specified"}`,
            ``,
            `Message:`,
            data.message,
          ].join("\n"),
          html: `
            <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;line-height:1.6;color:#0a0f29">
              <div style="max-width:640px;margin:0 auto;padding:20px">
                <h2 style="margin:0 0 12px">TAFC Global Sourcing (${escapeHtml(data.inquiryType)})</h2>
                <table style="width:100%;border-collapse:collapse;margin:16px 0">
                  <tr><td style="padding:6px 0;color:#64748b;width:140px">Name</td><td><b>${escapeHtml(data.fullName)}</b></td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Company</td><td>${escapeHtml(data.companyName)}</td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Email</td><td>${escapeHtml(data.businessEmail)}</td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Phone</td><td>${escapeHtml(formattedPhone)}</td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Country</td><td>${escapeHtml(data.country)}</td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Product</td><td>${escapeHtml(data.productInterest)}</td></tr>
                  <tr><td style="padding:6px 0;color:#64748b">Volume</td><td>${escapeHtml(data.estimatedQuantity || "Not specified")}</td></tr>
                </table>
                <div style="border:1px solid #e2e8f0;padding:14px;background:#f7f8f8">
                  <div style="color:#64748b;font-size:12px;margin-bottom:6px">Message</div>
                  <div style="white-space:pre-wrap">${escapeHtml(data.message)}</div>
                </div>
              </div>
            </div>
          `,
        })
      } catch (emailErr) {
        console.error("RESEND NOTIFICATION WARNING:", emailErr)
      }
    }

    return NextResponse.json({
      success: true,
      id: savedId,
    })
  } catch (error) {
    console.error("Sourcing inquiry POST error:", error)
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    )
  }
}

/**
 * GET /api/sourcing-inquiries
 * Protected admin endpoint returning inquiries ordered by newest first.
 */
export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { success: false, error: "Supabase is not configured." },
        { status: 500 }
      )
    }

    const { user, isAdmin } = await getAuthorizedAdmin()
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      )
    }

    const supabase = await createSupabaseServerClient()
    const { data, error } = await supabase
      .from("sourcing_inquiries")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("SUPABASE SELECT ERROR:", error)
      return NextResponse.json(
        { success: false, error: "Failed to fetch inquiries." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      inquiries: data ?? [],
    })
  } catch (error) {
    console.error("Sourcing inquiry GET error:", error)
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    )
  }
}
