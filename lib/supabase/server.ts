import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { createClient } from "@supabase/supabase-js"

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  )
}

/**
 * Cookie-backed Supabase SSR client for Server Components and Route Handlers.
 * Respects Row Level Security for the signed-in user.
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
    )
  }

  const cookieStore = await cookies()

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Server Components cannot mutate cookies during render; middleware refreshes sessions.
        }
      },
    },
  })
}

/**
 * Server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Used exclusively by server API routes to insert validated public inquiries
 * without exposing direct public table write access.
 */
export function createSupabaseServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."
    )
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

export interface AuthorizedAdminResult {
  user: { id: string; email: string } | null
  isAdmin: boolean
  adminProfile: { email: string; full_name: string | null; role: string } | null
}

/**
 * Verifies the active Supabase Auth session and confirms membership in
 * public.admin_users (enforced by RLS).
 */
export async function getAuthorizedAdmin(): Promise<AuthorizedAdminResult> {
  if (!isSupabaseConfigured()) {
    return { user: null, isAdmin: false, adminProfile: null }
  }

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user?.email) {
    return { user: null, isAdmin: false, adminProfile: null }
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("email, full_name, role")
    .eq("email", user.email.toLowerCase())
    .maybeSingle()

  return {
    user: { id: user.id, email: user.email },
    isAdmin: Boolean(adminRow),
    adminProfile: adminRow ?? null,
  }
}
