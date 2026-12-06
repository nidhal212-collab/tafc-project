import { redirect } from "@/i18n/navigation"

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Clean alias route (/formulaire) redirecting to the canonical Global Sourcing
 * commercial inquiry form while preserving locale and query parameters.
 */
export default async function FormulaireRedirectPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params
  const query = await searchParams

  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") search.set(key, value)
  }

  const suffix = search.toString() ? `?${search.toString()}` : ""
  redirect({ href: `/global-sourcing/inquiry${suffix}`, locale })
}
