import Link from "next/link"
import { redirect } from "next/navigation"
import { WarningCircle } from "@phosphor-icons/react/dist/ssr"
import {
  createSupabaseServerClient,
  getAuthorizedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server"
import type { SourcingInquiryRecord } from "@/lib/supabase/types"
import { InquiriesDashboard } from "@/components/admin/inquiries-dashboard"
import { AdminSignOutButton } from "@/components/admin/admin-signout-button"

export const dynamic = "force-dynamic"

export default async function AdminDashboardPage() {
  const isDev = process.env.NODE_ENV === "development"

  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-tafc-salt px-4 py-12">
        <div className="w-full max-w-lg rounded-sm border border-tafc-ink/12 bg-tafc-paper p-8">
          <div className="flex items-start gap-3">
            <WarningCircle className="mt-0.5 size-6 shrink-0 text-tafc-accent" />
            <div>
              <h1 className="font-display text-h3 text-tafc-ink">
                Service Unavailable
              </h1>
              <p className="mt-2 text-body text-tafc-ink/70">
                {isDev
                  ? "Add your Supabase credentials to .env.local and run supabase/schema.sql in your Supabase SQL Editor to activate the admin dashboard."
                  : "The commercial desk portal is currently unavailable. Please contact the system administrator."}
              </p>
              {isDev && (
                <pre className="mt-4 overflow-x-auto rounded-sm border border-tafc-ink/10 bg-tafc-salt p-4 font-mono text-xs text-tafc-ink">
{`NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key`}
                </pre>
              )}
              <Link
                href="/global-sourcing"
                className="mt-5 inline-block text-sm font-medium text-tafc-accent hover:underline"
              >
                Return to Global Sourcing
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const { user, isAdmin } = await getAuthorizedAdmin()

  if (!user) {
    redirect("/admin/login")
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-tafc-salt px-4 py-12">
        <div className="w-full max-w-lg rounded-sm border border-tafc-ink/12 bg-tafc-paper p-8">
          <h1 className="font-display text-h3 text-tafc-ink">Access Denied</h1>
          <p className="mt-2 text-body text-tafc-ink/75">
            Signed in as <strong className="text-tafc-ink">{user.email}</strong>,
            which does not have administrator permissions for this portal.
          </p>
          {isDev && (
            <pre className="mt-4 overflow-x-auto rounded-sm border border-tafc-ink/10 bg-tafc-salt p-4 font-mono text-xs text-tafc-ink">
{`insert into public.admin_users (email, full_name, role)
values ('${user.email.toLowerCase()}', 'TAFC Admin', 'admin')
on conflict (email) do nothing;`}
            </pre>
          )}
          <div className="mt-6 flex items-center gap-4">
            <AdminSignOutButton />
            <Link
              href="/global-sourcing"
              className="text-sm font-medium text-tafc-accent hover:underline"
            >
              Return to site
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const supabase = await createSupabaseServerClient()
  const { data } = await supabase
    .from("sourcing_inquiries")
    .select("*")
    .order("created_at", { ascending: false })

  const inquiries = (data ?? []) as SourcingInquiryRecord[]

  return (
    <InquiriesDashboard
      initialInquiries={inquiries}
      adminEmail={user.email}
    />
  )
}
