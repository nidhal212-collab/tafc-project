"use client"

import { useRouter } from "next/navigation"
import { SignOut } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

export function AdminSignOutButton() {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.push("/admin/login")
    router.refresh()
  }

  return (
    <Button
      type="button"
      variant="ink"
      size="lg"
      onClick={handleSignOut}
      className="cursor-pointer"
    >
      <SignOut className="size-4" />
      <span>Sign Out</span>
    </Button>
  )
}
