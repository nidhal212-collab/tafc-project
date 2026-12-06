import { NextResponse } from "next/server"
import { z } from "zod"
import {
  createSupabaseServerClient,
  getAuthorizedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server"

const uuidSchema = z.string().uuid()

const updateInquirySchema = z
  .object({
    status: z.enum(["new", "in_review", "contacted", "closed"]).optional(),
    internal_notes: z.string().max(4000).optional(),
  })
  .refine(
    (payload) =>
      payload.status !== undefined || payload.internal_notes !== undefined,
    { message: "At least one field must be provided." }
  )

type RouteContext = {
  params: Promise<{ id: string }>
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (!origin || !host) return true
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { success: false, error: "Forbidden origin" },
        { status: 403 }
      )
    }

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

    const { id } = await context.params
    if (!uuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, error: "Invalid inquiry ID." },
        { status: 400 }
      )
    }

    const body = await request.json()
    const parsed = updateInquirySchema.safeParse(body)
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

    const supabase = await createSupabaseServerClient()
    const { data, error } = await supabase
      .from("sourcing_inquiries")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single()

    if (error) {
      console.error("SUPABASE UPDATE ERROR:", error)
      return NextResponse.json(
        { success: false, error: "Failed to update inquiry." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      inquiry: data,
    })
  } catch (error) {
    console.error("Sourcing inquiry PATCH error:", error)
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { success: false, error: "Forbidden origin" },
        { status: 403 }
      )
    }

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

    const { id } = await context.params
    if (!uuidSchema.safeParse(id).success) {
      return NextResponse.json(
        { success: false, error: "Invalid inquiry ID." },
        { status: 400 }
      )
    }

    const supabase = await createSupabaseServerClient()
    const { error } = await supabase
      .from("sourcing_inquiries")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("SUPABASE DELETE ERROR:", error)
      return NextResponse.json(
        { success: false, error: "Failed to delete inquiry." },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Sourcing inquiry DELETE error:", error)
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    )
  }
}
