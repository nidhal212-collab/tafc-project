import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { SkeletonBar, SkeletonBarInk } from "@/components/ui/skeleton-bar"

export default function DevenirPartenaireLoading() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-tafc-salt">
        <section className="border-b border-tafc-ink/12 bg-tafc-salt pt-28 pb-16 md:pt-36 md:pb-24">
          <div className="container-tafc">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-7">
                <SkeletonBar className="h-2.5 w-36" />
                <div className="mt-6 space-y-3">
                  <SkeletonBar className="h-12 w-full md:h-16" />
                  <SkeletonBar className="h-12 w-2/3 md:h-16" />
                </div>
                <div className="mt-7 max-w-xl space-y-2.5">
                  <SkeletonBar className="h-4 w-full" />
                  <SkeletonBar className="h-4 w-4/5" />
                </div>
                <div className="mt-10 flex items-center gap-6">
                  <SkeletonBar className="h-14 w-48" />
                  <SkeletonBar className="h-4 w-32" />
                </div>
              </div>
              <div className="lg:col-span-5">
                <SkeletonBar className="aspect-[4/5] w-full" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-tafc-ink section-y">
          <div className="container-tafc">
            <SkeletonBarInk className="h-2.5 w-32" />
            <SkeletonBarInk className="mt-6 h-10 w-2/3 md:h-14" />
            <div className="mt-14 space-y-8 border-t border-white/10 pt-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="grid gap-6 border-b border-white/10 pb-8 md:grid-cols-12">
                  <SkeletonBarInk className="h-3 w-6 md:col-span-1" />
                  <SkeletonBarInk className="h-7 w-3/4 md:col-span-5" />
                  <SkeletonBarInk className="h-4 w-full md:col-span-6" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
