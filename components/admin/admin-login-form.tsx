"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  CircleNotch,
  Eye,
  EyeSlash,
  LockKey,
  WarningCircle,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createSupabaseBrowserClient } from "@/lib/supabase/client"

interface AdminLoginFormProps {
  isConfigured: boolean
  unauthorized?: boolean
}

const FIELD_CLASS =
  "h-12 rounded-sm border-tafc-ink/15 bg-tafc-salt/60 text-tafc-ink placeholder:text-tafc-ink/45 transition-colors focus-visible:border-tafc-accent focus-visible:bg-tafc-paper focus-visible:ring-3 focus-visible:ring-tafc-accent/20"

export function AdminLoginForm({
  isConfigured,
  unauthorized = false,
}: AdminLoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(
    unauthorized
      ? "This account does not have administrator permissions."
      : null
  )
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isConfigured || isLoading) return

    setErrorMessage(null)
    setIsLoading(true)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      router.push("/admin")
      router.refresh()
    } catch {
      setErrorMessage("Unable to sign in right now. Please check your connection.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-[100dvh] flex-col justify-between bg-tafc-salt px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/global-sourcing"
          className="group inline-flex items-center gap-2 text-meta font-medium text-tafc-ink/70 transition-colors hover:text-tafc-accent"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:-translate-x-1"
          />
          <span>Back to TAFC Global Sourcing</span>
        </Link>
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-sm border border-tafc-ink/12 bg-tafc-paper p-7 shadow-[0_24px_48px_-32px_rgb(10_15_41/0.16)] sm:p-9">
        <div className="flex items-center gap-3 border-b border-tafc-ink/10 pb-6">
          <Image
            src="/logo.png"
            width={36}
            height={36}
            alt="TAFC"
            className="size-9"
          />
          <div>
            <p className="font-display text-base font-medium tracking-[0.06em] text-tafc-ink uppercase">
              TAFC Commercial Desk
            </p>
            <p className="text-meta text-tafc-ink/60">
              Global Sourcing Inquiry Portal
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-h3 text-tafc-ink">Admin Sign In</h1>
          <p className="mt-1.5 text-meta text-tafc-ink/65">
            Authorized TAFC team members only.
          </p>
        </div>

        {!isConfigured && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-sm border border-tafc-invalid/30 bg-tafc-invalid/[0.06] p-4 text-meta text-tafc-invalid"
          >
            <WarningCircle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Portal temporarily unavailable</p>
              <p className="mt-1 text-tafc-ink/75">
                Authentication service is not configured yet. Please contact the administrator.
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-sm border border-tafc-invalid/30 bg-tafc-invalid/[0.06] px-4 py-3 text-meta text-tafc-invalid"
          >
            <WarningCircle className="mt-0.5 size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <Label
              htmlFor="admin-email"
              className="mb-2 block text-eyebrow text-tafc-ink/75 uppercase"
            >
              Work Email
            </Label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@tafc.tn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isConfigured || isLoading}
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <Label
              htmlFor="admin-password"
              className="mb-2 block text-eyebrow text-tafc-ink/75 uppercase"
            >
              Password
            </Label>
            <div className="relative">
              <Input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!isConfigured || isLoading}
                className={`${FIELD_CLASS} pe-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-tafc-ink/50 transition-colors hover:text-tafc-ink"
              >
                {showPassword ? (
                  <EyeSlash className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="ink"
            size="xl"
            disabled={!isConfigured || isLoading}
            className="w-full cursor-pointer"
          >
            {isLoading ? (
              <>
                <CircleNotch className="size-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <LockKey className="size-4" />
                <span>Sign In</span>
              </>
            )}
          </Button>
        </form>
      </div>

      <p className="mx-auto w-full max-w-md text-center text-meta text-tafc-ink/50">
        Protected by Supabase Auth &amp; Row Level Security
      </p>
    </main>
  )
}
