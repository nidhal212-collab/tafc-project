import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { SkeletonBar, SkeletonBarInk } from "@/components/ui/skeleton-bar"

export default function GlobalSourcingLoading() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-tafc-salt">
        {/* Full-bleed Hero Skeleton */}
        <section className="flex min-h-[100svh] items-end bg-tafc-ink pt-32 pb-16 md:pb-20">
          <div className="container-tafc">
            <div className="max-w-3xl space-y-4">
              <SkeletonBarInk className="h-12 w-full sm:h-16" />
              <SkeletonBarInk className="h-12 w-3/4 sm:h-16" />
              <div className="pt-2 space-y-2.5">
                <SkeletonBarInk className="h-4 w-full max-w-xl" />
                <SkeletonBarInk className="h-4 w-5/6 max-w-xl" />
              </div>
              <div className="pt-4 flex gap-4">
                <SkeletonBarInk className="h-14 w-52" />
                <SkeletonBarInk className="h-14 w-44" />
              </div>
            </div>
          </div>
        </section>

        {/* Origin Section Skeleton */}
        <section className="bg-tafc-paper section-y">
          <div className="container-tafc">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <SkeletonBar className="mx-auto aspect-[4/3] w-full max-w-md lg:col-span-5 lg:mx-0" />
              <div className="space-y-4 lg:col-span-7">
                <SkeletonBar className="h-12 w-4/5" />
                <SkeletonBar className="h-4 w-full" />
                <SkeletonBar className="h-4 w-5/6" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
