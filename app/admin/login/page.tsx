import { redirect } from "next/navigation"
import { getAuthorizedAdmin, isSupabaseConfigured } from "@/lib/supabase/server"
import { AdminLoginForm } from "@/components/admin/admin-login-form"

export const dynamic = "force-dynamic"

type Props = {
  searchParams: Promise<{ error?: string }>
}

export default async function AdminLoginPage({ searchParams }: Props) {
  const configured = isSupabaseConfigured()
  const query = await searchParams

  if (configured) {
    const { user, isAdmin } = await getAuthorizedAdmin()
    if (user && isAdmin) {
      redirect("/admin")
    }
  }

  return (
    <AdminLoginForm
      isConfigured={configured}
      unauthorized={query.error === "unauthorized"}
    />
  )
}
