export default function Loading() {
  return (
    <div className="min-h-[100dvh] bg-tafc-salt pt-28 pb-20 sm:pt-32 lg:pt-36">
      <div className="container-tafc">
        <div className="mb-10 h-4 w-40 animate-pulse rounded-sm bg-tafc-ink/10" />
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-4 lg:col-span-5">
            <div className="h-12 w-3/4 animate-pulse rounded-sm bg-tafc-ink/10" />
            <div className="h-5 w-full animate-pulse rounded-sm bg-tafc-ink/8" />
            <div className="mt-8 h-40 w-full animate-pulse rounded-sm bg-tafc-paper" />
          </div>
          <div className="lg:col-span-7">
            <div className="h-[640px] w-full animate-pulse rounded-sm bg-tafc-paper" />
          </div>
        </div>
      </div>
    </div>
  )
}
