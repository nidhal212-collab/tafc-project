# TAFC Website — Complete Site Summary

> Purpose: a standalone brief for an AI that cannot see the code. Verified against the repo at commit `a9036cf` ("final", 2026-11-28). Anything not verifiable from code is marked **(unverified)**.

## 1. OVERVIEW

- **Business:** TAFC — The Tunisian Algerian Fish Company. A B2B seafood fishing, processing and export business operating between Tunisia and Algeria (`package.json` description; `messages/en.json` about/SEO copy). Product range: Mediterranean fish, shrimp/crustaceans, squid/octopus, salmon, caviar, bottarga/fish roe.
- **Audience:** restaurants, hotels, caterers, fishmongers, specialty stores, wholesalers and food industry buyers — HORECA and export/distribution professionals (`hero.description`, `targetClients.description`, `about` highlights).
- **Main goal:** generate a qualified B2B enquiry. The conversion path is “Contact the team” → `/contact` form, or WhatsApp deep links on product cards/detail pages. Secondary goal: browse the catalogue (`/products`) and request a quote per SKU.
- **Tone of voice:** restrained, editorial, premium, spec-led. French-first copy translated into English and Arabic. Few adjectives, many product facts (origin, fresh/frozen, calibre, packaging). The code comments explicitly position it against “stock photo + navy scrim + coloured pill CTA” competitors (`components/sections/hero.tsx`).
- **Languages:** French (default, unprefixed), English (`/en`), Arabic (`/ar`, RTL).
- **Production domain:** `https://tafc.tn`, hardcoded in `app/[locale]/layout.tsx`, `app/sitemap.ts`, `app/[locale]/products/[slug]/page.tsx`, `public/robots.txt`. Live DNS/HTTPS status **(unverified)**.
- **Contact identity in code:** `sales@tafc.tn`, `info@tafc.tn` (inconsistent), `+216 98 621 128`, `+216 98 62 19 38`, WhatsApp `+21654125401`, Instagram `@tafc.seafood`, Facebook profile `61585917932963`. Office location stated only as “Tunisia & Algeria” / “Tunisia”.

## 2. TECH STACK

| Area | What is used |
|---|---|
| Framework | Next.js `^16.1.4`, App Router, React `19.2.0`, TypeScript `^5` strict (`tsconfig.json`). `reactStrictMode`, `compress`, `poweredByHeader: false`. |
| Styling | Tailwind CSS `^4.1.9` via `@tailwindcss/postcss`; CSS-first config in `app/globals.css` (`@theme inline`), no `tailwind.config.*`. `tw-animate-css` for Radix enter/exit animations. |
| UI libraries | Vendored shadcn/ui, style `new-york` (`components.json`), Radix primitives: dialog, dropdown-menu, label, select, slot, toast. `class-variance-authority`, `clsx`, `tailwind-merge` (extended in `lib/utils.ts` for custom `text-*` steps). |
| Animation | `motion` `^13.1.1` (`motion/react`), `embla-carousel-react` `^8.6.0`, plus CSS keyframes (`marquee`, `shimmer`). |
| Icons | `@phosphor-icons/react` `^2.1.10`. `components.json` still declares `lucide` (drift). |
| Fonts | `next/font/google`: Schibsted Grotesk (`latin`, `latin-ext`, variable `--font-schibsted`); Cairo (`arabic`, `latin`, weights 600/700/800, variable `--font-cairo`); Almarai (`arabic`, weights 300/400/700, variable `--font-almarai`); all `display: swap`. |
| i18n | `next-intl` `^4.7.0`; middleware + `[locale]` segment; messages in `messages/{fr,en,ar}.json`. |
| Forms / email | Native form + client validation in `app/[locale]/contact/page.tsx`; `POST /api/contact` route handler; Zod `3.25.76`; Resend `^6.9.1`. WhatsApp via `wa.me` links. |
| Analytics | `@vercel/analytics` (`<Analytics />` in the locale layout). No cookie banner/consent code. |
| Hosting | Vercel strongly implied (`@vercel/analytics`, `// best for Vercel performance` in the product page). Actual host **(unverified)**. |
| Env var names | `RESEND_API_KEY`, `RESEND_FROM`, `TAFC_TEST_EMAIL` (from `.env.local`; values intentionally omitted). No `NEXT_PUBLIC_*` vars. |
| Repo / tooling | Git remote `github.com/nidhal212-collab/tafc-project`. Scripts: `dev`, `build`, `start`, `lint`, `lint:fix`, `type-check`, `analyze`. No ESLint dependency/config, no tests, no CI config. Both `package-lock.json` and a 5-line `pnpm-lock.yaml` stub exist. |

## 3. SITEMAP AND PAGES

Locale routing: `fr` is default and unprefixed (`/`); `/fr` redirects to `/`. English is `/en/...`, Arabic is `/ar/...`. `localePrefix: 'as-needed'` (`i18n/routing.ts`).

| URL | File | What it shows | Rendering | Data source |
|---|---|---|---|---|
| `/`, `/en`, `/ar` | `app/[locale]/page.tsx` | Homepage, 9 sections + footer (below) | Static per locale (`generateStaticParams` + `setRequestLocale`) | `messages/*.json`, `lib/products-data.ts`, `lib/categories.ts` |
| `/products` (+ locale) | `app/[locale]/products/page.tsx` | Salt hero (“Catalog 2025-2026”), trust row, sidebar category filter, search, sort, grouped-by-category grid; filtered flat grid when searching/filtering | Client component; `useSearchParams` inside `<Suspense>`; **prerendered HTML is the skeleton only** (verified in `.next/server/app/fr/products.html`: no `<h1>`, no product links) | `lib/products-data.ts` + `messages` |
| `/products/[slug]` | `app/[locale]/products/[slug]/page.tsx` + `product-view.tsx` | Breadcrumb, square photo with zoom dialog, tags, title, Latin name, ref code, description, origin/type, WhatsApp + contact CTAs, usage/packaging lists, variant picker, related products, mobile fixed CTA bar | Static (`dynamic = 'force-static'`, `generateStaticParams` for 35 slugs × 3 locales) | `lib/products-data.ts`, translations |
| `/about` (+ locale) | `app/[locale]/about/page.tsx` | Photo hero “Quality Without Borders”, presentation, mission + competitive advantage, 3 values on ink, vision close on ink | Client component, statically prerendered | `messages.aboutPage` |
| `/contact` (+ locale) | `app/[locale]/contact/page.tsx` | Salt hero “Direct Contact”, three direct channels (WhatsApp/phone/email), ink location panel, Instagram/Facebook, quote form | Client component, statically prerendered | `messages.contactPage` |
| `/privacy`, `/terms` | `app/[locale]/{privacy,terms}/page.tsx` | Legal title, “Last updated: to be set”, placeholder sections | Server component, static | `messages.legal.*` (placeholder copy) |
| `/api/contact` | `app/api/contact/route.ts` | `POST` JSON → Zod → Resend email | Dynamic route handler | Env vars + request body |
| `/sitemap.xml` | `app/sitemap.ts` | Static pages + 35 product pages, language alternates | Build-time | `lib/products-data.ts` |
| `/robots.txt` | `public/robots.txt` | Allow all; disallow `/api/`, `/_next/`; sitemap URL | Static | — |
| `/[locale]/error.tsx`, `not-found.tsx`, `loading.tsx`, `products/[slug]/not-found.tsx` | same paths | Error boundary, locale 404, homepage skeleton, product 404 | Client/server as appropriate | Messages / hardcoded English (error) |

### Homepage sections, in render order

| # | Section | Component file | Purpose |
|---|---|---|---|
| 1 | Hero | `components/sections/hero.tsx` | Split editorial hero: copy left, full-bleed square seafood photo right; h1 + one-line subtext + 2 CTAs. |
| 2 | Claim ticker | `components/sections/marquee.tsx` | Infinite CSS marquee of 7 trust claims (premium, export, sustainability, freshness, traceability, certified, delivery). |
| 3 | Ranges index | `components/sections/categories.tsx` | Numbered index of 6 ranges with counts; sticky desktop photo pane that crossfades on hover/focus. |
| 4 | Best sellers | `components/sections/best-sellers.tsx` | Embla rail of 5 `isBestSeller` products with origin/type specs and arrows/dots. |
| 5 | Process band | `components/sections/process-band.tsx` | 4-step “From sea to table”: landing, selection, cold chain, delivery; alternating photos. |
| 6 | About preview | `components/sections/about-preview.tsx` | First ink band: 3-photo collage, two paragraphs, `15+` years stat, 4 claims, “Learn more about us”, vision/mission/why rows. |
| 7 | HORECA video band | `components/sections/target-clients.tsx` | Full-bleed autoplay facility video under ink scrim; headline “The finest catch…”; 2 CTAs. |
| 8 | Catalogue preview | `components/sections/catalog-preview.tsx` | First 6 products as compact cards, `06 / 35` counter, “View full catalog” + “See more products”. |
| 9 | Contact close | `components/sections/contact-preview.tsx` | Second ink band: contact title/deck, “Contact the team”, socials, email/phone/locations spec columns, location/export strip. |
| 10 | Footer | `components/layout/footer.tsx` | Ink footer: brand + socials, nav, 4 product categories, contact, legal links, ocean image base. |

## 4. DESIGN SYSTEM

Defined in `app/globals.css` as “Salt & Ink”. The page is light; ink is an event, not the default surface.

### Colours (hex)

| Token | Hex | Use |
|---|---|---|
| `--tafc-ink` | `#0a0f29` | Deep indigo navy: two dark bands, footer, primary CTA fill |
| `--tafc-ink-raised` | `#101a3d` | Raised ink surface / CTA hover |
| `--tafc-ink-line` | `#17224e` | Ink hairlines |
| `--tafc-salt` | `#f7f8f8` | Page ground (cool off-white, not beige) |
| `--tafc-paper` | `#ffffff` | Raised light surface: cards, panes, form fields |
| `--tafc-accent` | `#0a7373` | Deep marine; hairline/index/active/focus only; 5.32:1 on salt |
| `--tafc-accent-bright` | `#22c5c5` | Logo cyan; ink surfaces only (8.9:1 on ink; 1.9:1 on salt — forbidden there) |
| `--tafc-invalid` | `#b4291a` | Form errors only; 6.46:1 on paper |
| WhatsApp | `#25D366`, hover `#20BD5A` | WhatsApp CTAs only; label must be ink (9.5:1), never white (2.0:1) |

Removed: coral `#d33922`, gold token, `#020c1b`. Documented AA ratios: ink/white 17.8:1, accent 5.32:1 on salt, bright 8.9:1 on ink, invalid 6.46:1 on paper.

### Typography

| Token | Size | Line height | Tracking | Weight |
|---|---|---|---|---|
| `text-eyebrow` | 0.8rem (12.8px) | 1 | 0.12em | 500 |
| `text-data` | 0.8rem | 1.4 | 0.1em | 500 |
| `text-index` | 0.8rem | 1 | 0.04em | 500 |
| `text-meta` | 0.8rem | 1.5 | — | — |
| `text-body` | 1rem | 1.6 | — | — |
| `text-deck` | `clamp(1rem, 0.9167rem + 0.3704vw, 1.25rem)` | 1.6 | — | — |
| `text-h3` | `clamp(1.1875rem, 1.1rem + 0.4vw, 1.5rem)` | 1.25 | -0.015em | 500 |
| `text-h2` | `clamp(1.75rem, 1.4rem + 1.55vw, 2.75rem)` | 1.12 | -0.025em | 400 |
| `text-h1` | `clamp(2.25rem, 1.7rem + 2.4vw, 3.75rem)` | 1.06 | -0.03em | 400 |
| `text-display` | `clamp(2.75rem, 1.9rem + 3.8vw, 5.25rem)` | 1.02 | -0.035em | 400 |
| `text-stat` | same as h2 | 1.1 | -0.025em | 400 |

Fonts: `--font-sans` and `--font-display` = Schibsted Grotesk; for Arabic, `--font-arabic-body` = Almarai (weights 300/400/700) and `--font-arabic-display` = Cairo (weights 600/700/800), applied via `html[lang="ar"]` rules. Display is deliberately weight 400, not 700.

### Layout, spacing, shape, motion

- `.section-y`: `padding-block: clamp(5rem,12vw,12rem)`; bottom `clamp(6rem,13vw,13rem)`. `.section-y-tight`: `clamp(3.5rem,7vw,8rem)` / `clamp(4rem,7.75vw,8.75rem)`.
- `.container-tafc`: max-width 84rem, inline padding 1.5rem, 2.5rem at ≥1024px. `.container-narrow`: 56rem. `.measure`: 68ch.
- Radius: one value, **2px** (`--radius-sm` through `--radius-3xl` all `0.125rem`); `--radius-full: 9999px` only for genuine circles. Photography is 0px.
- Shadow: exactly one — `--shadow-float: 0 24px 48px -32px rgb(10 15 41 / 0.22)`, floating chrome only. Cards never lift.
- Motion: `--ease-out: cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out: cubic-bezier(0.77,0,0.175,1)`, `--ease-drawer: cubic-bezier(0.32,0.72,0,1)`. Controls 200ms, entrances 0.4–0.75s, marquee 48s linear. Reduced motion collapses animation to 0.01ms / transitions to 120ms.
- Z-index scale: 0 base, 10 in-section lifts, 20 secondary chrome, 30 sticky rails, 40 fixed CTA bars, 50 header/overlay, 100 skip link/toasts.
- Extras: `.photo-grade` filter `saturate(.94) contrast(1.04) brightness(.97)` on every photo; fixed grain overlay at 2.5% opacity; `.tabular` numerals; `.rail` native scroll-snap; `.scrollbar-hide`; `.glass-surface` reduced-transparency fallback.

### Signature interactions

1. `.index-rule` — an accent hairline draws in from the reading edge on hover/focus/active; reused in ranges index, process numbers, about values, footer nav, product filters. Transform-origin flips in RTL.
2. Sticky category pane crossfades between six photos as rows are hovered.
3. Embla product rail with next-card peek, edge-disabled arrows, dot indicators.
4. CSS marquee that pauses on hover and reverses in RTL.
5. `Reveal` scroll entrance (opacity + 20–24px translate, once).
6. Product photo zoom dialog; variant selection feeds the WhatsApp message; mobile fixed CTA bar.

### Design rules quoted from code

- “The page is light. Ink is architecture, not the default surface: it appears twice on the homepage plus the footer, so a dark band still means something when it arrives. There is one accent, and it is a precision marker — a hairline, an index numeral, an active state, a focus ring — never a fill and never a headline colour.”
- “THE RULE: every surface and every control is 2px. PHOTOGRAPHY IS 0px, so an image reads as a plate rather than as a widget.”
- “SHADOW — exactly one, and it is for floating chrome only… Cards do not lift.”
- “Never `ease-in` on UI — it delays the exact moment the user is watching.”
- “The eyebrow is rationed. Ten sections allow at most three, and the homepage ships two.”
- “Colour is not an emphasis mechanism here; the accent is a hairline.” / “Emphasis is weight of the same face, never a second colour.”

**Dark mode:** a `@custom-variant dark` and dark shadcn tokens are scaffolded, but no `.dark` token overrides or theme toggle exist. The site is light-only.

## 5. COMPONENTS

| Path | What it does / props | Used in | Type |
|---|---|---|---|
| `components/icons/flag-icons.tsx` | `FlagFR`, `FlagGB`, `FlagSA`; prop `className`; `next/image` SVG flags | Language switcher | Reusable |
| `components/layout/header.tsx` | No props. Fixed glass header, scroll shadow, desktop nav, language switcher, ink CTA, mobile Radix Sheet menu | Every page | Shared |
| `components/layout/footer.tsx` | No props. 4-column ink footer, socials, nav, 4 categories, contact, legal, ocean band | Every page | Shared |
| `components/sections/hero.tsx` | No props. Split hero, Motion stagger, 2 CTAs | Homepage | One-off |
| `components/sections/marquee.tsx` | No props. CSS claim ticker, 4 duplicated sets, hover pause | Homepage | One-off |
| `components/sections/categories.tsx` | No props. Numbered 6-range index, sticky crossfade pane, mobile thumbnails | Homepage | One-off |
| `components/sections/best-sellers.tsx` | No props. Embla rail of 5 best sellers, arrows/dots, spec grid | Homepage | One-off |
| `components/sections/process-band.tsx` | No props. 4-step alternating photo list | Homepage | One-off |
| `components/sections/about-preview.tsx` | No props. Ink credibility band, 15+ stat, pillars | Homepage | One-off |
| `components/sections/target-clients.tsx` | No props. Full-bleed lazy video, ink scrim, 2 CTAs | Homepage | One-off |
| `components/sections/catalog-preview.tsx` | No props. First 6 products, count, 2 catalogue links | Homepage | One-off |
| `components/sections/contact-preview.tsx` | No props. Ink contact band, channels, export markets, location strip | Homepage | One-off |
| `components/ui/button.tsx` | `variant` (`ink`,`salt`,`onInk`,`onLight`,`quiet`, shadcn set), `size` (`sm`,`lg`,`xl`,`inline`,`icon*`), `asChild` | Site-wide | Reusable |
| `components/ui/dialog.tsx` | Radix dialog wrappers, `showCloseButton` | Product image zoom | Reusable |
| `components/ui/dropdown-menu.tsx` | Radix dropdown wrappers | Language switcher | Reusable |
| `components/ui/image-with-skeleton.tsx` | `ImageProps` minus `onLoad` + `skeletonClassName`; shimmer overlay + fade | Product card, product detail | Reusable |
| `components/ui/input.tsx` | Native input props; shadcn styling | Contact form | Reusable |
| `components/ui/label.tsx` | Radix label props | Contact form | Reusable |
| `components/ui/language-switcher.tsx` | No props. Flag + short code, dropdown of 3 locales, `router.replace` | Header | One-off |
| `components/ui/product-card.tsx` | `product`, `index?`, `compact?`; stretched link, square photo, spec line, WhatsApp quote | Homepage, catalogue, related | Reusable |
| `components/ui/products-skeleton.tsx` | No props. Full catalogue skeleton | Products `loading.tsx` + Suspense | One-off |
| `components/ui/reveal.tsx` | `children`, `delay`, `y`, `x`, `duration`, `amount`, `as`; one scroll-reveal primitive | Site-wide | Reusable |
| `components/ui/section-intro.tsx` | `eyebrow`, `title`, `deck`, `action`, `tone`, `align`, `as`, `size`; also exports `Eyebrow` | Most sections, product detail | Reusable |
| `components/ui/section-shell.tsx` | `tone` (`salt`/`paper`/`ink`), `contained`, `tight`, `id`, `innerClassName`; also exports `SectionRule` | Sections, legal pages | Reusable |
| `components/ui/select.tsx` | Radix select wrappers | Catalogue sort | Reusable |
| `components/ui/sheet.tsx` | Radix dialog-based drawer wrappers, `side` | Mobile header menu | Reusable |
| `components/ui/skeleton-bar.tsx` | `SkeletonBar`, `SkeletonBarInk`, `SkeletonProductCard` | All `loading.tsx` files | Reusable |
| `components/ui/spec.tsx` | `DataLabel` (`tone`), `SpecStat` (`label`,`value`,`tone`,`size`) | Best sellers, about, catalogue, contact | Reusable |
| `components/ui/spec-line.tsx` | `product` (origin/type/caliber), `tone`, `max`, `className` | Product card | Reusable |
| `components/ui/textarea.tsx` | Native textarea props | Contact form | Reusable |
| `components/ui/toast.tsx` | Radix toast primitives | Toaster | Reusable |
| `components/ui/toaster.tsx` | No props; renders toast queue | Locale layout | Shared |
| `components/ui/use-mobile.tsx` | `useIsMobile()` hook, 768px breakpoint | **Unused** | Dead |
| `components/ui/use-toast.ts` | Toast reducer/hook; byte-identical duplicate of `hooks/use-toast.ts` | **Unused** | Dead |
| `hooks/use-toast.ts` | Same reducer/hook; exports `toast`, `useToast` | Contact page, toaster | Reusable |

## 6. DATA MODEL AND CONTENT

Types in `lib/products-data.ts`: `ProductVariant {kind,value}`, `Product`, `ProductTranslation`, `CategoryTranslation`, `ProductsDataTranslations {categories,products,ui}`, `TranslatedProduct`. `lib/categories.ts` defines `Category {slug,name,description,image,count}`.

| Count | Value |
|---|---|
| Products | **35** (`lib/products-data.ts`, ids 1–42 with gaps: 4, 6, 17, 18, 25–27 missing) |
| Categories | **6** (in two places: `lib/products-data.ts` and `lib/categories.ts`) |
| Best sellers (`isBestSeller: true`) | **5**: `rouget-de-roche`, `filets-de-tilapia`, `tranches-de-saumon-fume`, `boutargue-sechee`, `boutargue-calmar` |
| Products per category | poissons-mediterranee 14, crevettes-crustaces 7, calamars-poulpes 4, oeufs-de-poisson-boutargue 4, caviar-haute-gastronomie 3, saumon-thon 3 |
| Product translations | **34** — `crevette-rose` is missing in all three locale files |
| Message leaves | 510 per locale; key sets are identical across fr/en/ar |
| Declared-but-unused fields | `priceIndicatif` and `caliber` (no product sets either) |

### Three sample entries (English translation)

| Field | Red Grouper | Octopus | Beluga Caviar |
|---|---|---|---|
| id / slug | 1 / `merou-rouge` | 23 / `poulpe` | 34 / `caviar-beluga` |
| Latin | Epinephelus marginatus | Octopus vulgaris | Huso huso |
| Category | Mediterranean Fish | Squid & Octopus | Caviar & Fine Dining |
| Origin / type | Mediterranean / Fresh-Frozen | Mediterranean / Frozen | Controlled farming / Fresh |
| Tags | Premium, Noble Fish, HORECA | Tapas, Grilling, HORECA | Luxury, Ultra-Premium, Gastronomy |
| Formats | Whole fish; steaks on request | IQF bulk; whole pieces | 30g tins; 50g; 100g; 250g |
| Best seller | Yes | No | No |

Translations live in `messages/fr.json`, `messages/en.json`, `messages/ar.json` under `productsData.products[slug]`, `productsData.categories[slug]` and `productsData.ui`. Product copy in `lib/products-data.ts` is French and is the fallback.

### English copy to judge the writing

| Where | Copy |
|---|---|
| Hero h1 | “Exceptional seafood products” |
| Hero subtext | “between Tunisia and Algeria” |
| Hero buttons | “Contact the team” → `/contact`; “Discover our products” → `/products` |
| Ticker | “PREMIUM QUALITY · INTERNATIONAL EXPORT · SUSTAINABLE FISHING · GUARANTEED FRESHNESS · FULL TRACEABILITY · CERTIFIED PRODUCTS · FAST DELIVERY” |
| Ranges | “Our ranges” / “Structured ranges for your needs” / “Our offer covers all seafood products: shrimp, squid, octopus, mollusks, Mediterranean fish, salmon, tuna, caviar and fish roe.” |
| Best sellers | “Popular products” / “Featured Best Sellers” / “Top-performing products trusted by our international clients and distribution partners.” |
| Process | “From sea to table” / “A short, controlled chain from landing to HORECA delivery. Every step is held by our own teams.” |
| About band | “A strategic alliance between Tunisia and Algeria” / “TAFC is a major player in fishing, processing and export of seafood in the Mediterranean…” / “15+ Years of experience” |
| HORECA band | “The finest catch of the Mediterranean, for your menus.” / “Ultra-fresh products, sourced with precision for restaurants, hotels, chefs and professionals between Tunisia and Algeria.” / “View our products” + “Discover our approach” |
| Catalogue preview | “A preview of our catalog” / “Discover some of our flagship references before exploring all products.” / “View full catalog” / “See more products” |
| Contact band | “Let's discuss your seafood needs” / “Tell us what type of establishment you are, your volumes, your delivery frequencies... Our team will help you define your supply.” / “Contact the team” |
| Footer | “Premium B2B seafood supplier. Quality, traceability and freshness guaranteed for demanding professionals.” |
| Products page | “Catalog 2025-2026” / “Seafood - Discover Shrimp, Lobsters, Fish & much more.” / “Approved by +50 Chefs” |
| About page | “Quality Without Borders” / “Mediterranean fish, a flavor without borders.” |
| Contact page | “Direct Contact” / “Immediate response for your urgent needs.” / “Or send a message” / “We will process your email within 24h” |

Writing critique: the copy is grammatical but reads as translated French — abstract nouns, long decks, no proof. The hero is a fragment (“Exceptional seafood products” + lowercase “between Tunisia and Algeria”). “Featured Best Sellers” is redundant. “A preview of our catalog” undersells. The only numbers are `15+`, `+50 Chefs` and the reference count; none is substantiated in code.

## 7. I18N AND RTL

- **Routing:** `next-intl` middleware (`middleware.ts`) matches `/`, `/(fr|en|ar)/:path*` and a catch-all; `i18n/routing.ts` sets locales `['fr','en','ar']`, default `fr`, `localePrefix: 'as-needed'`. Locale-aware `Link`, `useRouter`, `usePathname` come from `i18n/navigation.ts`.
- **Messages:** one JSON file per locale, nested by namespace (`nav`, `hero`, `about`, `bestSellers`, `categories`, `targetClients`, `catalog`, `contact`, `footer`, `products`, `common`, `notFound`, `process`, `seo`, `aboutPage`, `contactPage`, `productsData`, `legal`). The full bundle is passed to the client via `<NextIntlClientProvider messages={messages}>`.
- **RTL:** `<html lang dir>` from `localeMetadata`; Arabic loads IBM Plex Sans Arabic. Layout uses logical properties (`ms/me/ps/pe/start/end`, `border-s`, `text-start`) throughout; arrows use `rtl:rotate-180`; `.index-rule` flips `transform-origin`; Embla gets `direction: rtl`; marquee uses `animation-direction: reverse`.
- **Verified gaps:** `crevette-rose` has no product translation (falls back to French on `/en`, `/ar`). Hardcoded strings bypass i18n: “Skip to content” (`app/[locale]/layout.tsx:193`), the entire error page (`app/[locale]/error.tsx`), `(Réf: …)` in `components/ui/product-card.tsx:60`, `Premium`/`Export` card labels (`product-card.tsx:96,100`), and the about-page brand line (`app/[locale]/about/page.tsx:77`). API validation/email copy is French-only (`app/api/contact/route.ts`).
- **Unused / dead message keys:** `products.*` namespace, `common.*` namespace, `metadata.*`, `hero.badge`, `hero.description`, `about.badge`, `catalog.badge`, `contact.badge`, `targetClients.badge`, `aboutPage.vision.bgText`, `contactPage.hero.badge`, `legal.nav`. `productsData.categories.mollusques` exists in all locales but no such category exists.
- **RTL defects:** Radix sheet/toast/dialog use physical `right-*` (`components/ui/sheet.tsx:63,75`, `toast.tsx:19`, `dialog.tsx:72`); marquee is forced `dir="ltr"` (`marquee.tsx:37`) and uses uppercase + 0.1em tracking, which is wrong for Arabic; language switcher maps Arabic to the Saudi flag; `best-sellers.tsx:116` bolds the second space-separated word of the title, which is arbitrary in Arabic.
- **Type safety:** no `IntlMessages` global augmentation, so translation keys are not type-checked.

## 8. ASSETS

`public/` totals **24.47 MB** (47 product images = 18.98 MB; 28 root files = 5.49 MB).

| Asset | Size / dimensions | Use |
|---|---|---|
| `public/logo.png` | 1301×1267, 159 KB | Header 40–44px, footer, favicon (`metadata.icons`), manifest icon |
| `public/premium-seafood-platter-shrimp-lobster-mediterrane.jpg` | 1024×1024, 142 KB | Homepage hero LCP (priority, quality 85) |
| `public/2882090-Uhd 3840 2160 24Fps.mp4` | 3840×2160, 2.04 MB | HORECA band, lazy-loaded on intersection, poster `fresh-sea-bass-fish-on-ice.jpg` |
| `public/products-hero-seafood-display.jpg` | 1024×1024, 223 KB | Open Graph/Twitter image only |
| `public/ocean-waves-pattern.jpg` | 1024×1024, 176 KB | Footer base band, quality 70 |
| `public/products/crevette_rose.png` | 2528×1696, **7.9 MB** | One product (`crevette-rose`) — largest asset on the site |
| `public/icons8-{france,united-kingdom,saudi-arabia}.svg` | 4.3 / 5.7 / 26 KB | Language switcher flags |
| `app/icon.png` | 48×48, 3.5 KB | Auto favicon (competing with `logo.png` icons) |
| `public/placeholder.svg` | 3.2 KB | Fallback only; every product has an image, so effectively unused |

- **Unused images (~2.6 MB):** `products/bottarga_congelée.jpg`, `Filets_de_tilapia.jpg`, `bottarga_fresh.jpg`, `boutargue_sechee.jpg`, `langouste-roche.jpg`, `crevettes-rouges-entieres.jpg`, `crevettes-blanches-decortiquees.jpg`, `crevettes-blanches-entieres-mix.jpg`, `crevettes-blanches-entieres-20-30.jpg`, `moules-noires.jpg`, `crevettes-rouges-decortiquees.jpg`, plus root `fresh-mussels-shellfish-seafood-ice-premium.jpg` and `industrial-freezing-facility-seafood-packaging-pro.jpg`.
- **Oversized:** `crevette_rose.png` (7.9 MB) must become a ~150–300 KB WebP/AVIF; several product JPEGs are 330–440 KB at ~1–1.5k px.
- **Missing:** a true 1200×630 OG image (the declared 1200×630 is actually 1024×1024), 192/512px PWA icons, an SVG logo, a proper favicon set, and any real TAFC facility/fleet photography (current filenames and style suggest stock/AI imagery; provenance **unverified**).
- **Referenced product images:** all 35 paths exist on disk (verified). Product images are served through `next/image` with AVIF/WebP and 30-day cache.

## 9. SEO, ACCESSIBILITY, PERFORMANCE

### SEO

**Done:** per-locale metadata, OG/Twitter tags, sitemap, robots.txt, Product JSON-LD on detail pages, language alternates, semantic `h1` per page (except the catalogue shell), descriptive titles on product pages, static generation for all products/locales, image formats, `metadataBase`, `poweredByHeader: false`.

**Missing / broken:**
- `/products`, `/about`, `/contact`, `/privacy`, `/terms` have **no page-level metadata**. Built HTML shows every one using the homepage title (verified: `fr/about.html`, `fr/products.html`, `fr/privacy.html`).
- The layout sets `alternates.canonical` and `alternates.languages` globally (`app/[locale]/layout.tsx:132–139`). Every non-product page therefore canonicalises to the locale homepage: `/fr/about` → `https://tafc.tn`, `/en/products` → `https://tafc.tn/en`. Verified in built HTML.
- The `/products` static HTML is only the Suspense skeleton — no `<h1>`, no product links, no intro copy (verified). Crawlers must execute JS to see the catalogue.
- OG image dimensions are declared 1200×630 but the file is 1024×1024 (`layout.tsx:112–119`).
- No `Organization`, `LocalBusiness`, `BreadcrumbList`, `Offer`/`AggregateOffer` or `FAQPage` schema; Product schema has no offers/price.
- No `x-default` hreflang; sitemap lists only unprefixed URLs plus alternates; `lastModified` is always build time (`new Date()`).
- `robots.txt` disallows `/_next/`, which can block CSS/JS needed for rendering.
- No Arabic keywords (keywords array is French/English only, inherited by all locales).
- Footer links to only 4 of 6 categories; no internal links to caviar/roe ranges except the catalogue.
- Legal pages are placeholders, which weakens trust and E-E-A-T.

### Accessibility

**Done:** skip link, `lang`/`dir`, visible focus rings, logical properties, documented contrast ratios, form labels + `aria-invalid` + `role="alert"` + focus-first-invalid, `aria-current` nav, sr-only labels on icon buttons, dialog/sheet titles, reduced-motion and reduced-transparency support, decorative images `alt=""`, video `aria-hidden`.

**Missing / broken:** catalogue search input has only a placeholder, no label (`products/page.tsx:278–283`); mobile filter drawer is a plain `div`, no dialog semantics, focus trap or Escape handling (`products/page.tsx:249–267`); marquee has no pause control (WCAG 2.2.2); autoplay video has no pause control; error page is English on all locales; `Reveal` returns a `<div>` under reduced motion even when `as="article"`/`"section"`, dropping semantics (`reveal.tsx:57–59`); `aria-label` is placed on a generic `<div>` in best-sellers (`:167`); language flags represent languages; physical `right/left` in Radix components breaks RTL alignment; product-card name is announced twice (sr-only link + visible heading); no `aria-live` announcement for result counts.

### Performance

**Done:** `next/image` with AVIF/WebP and 30-day cache, priority hero, lazy video (`preload="none"` + IntersectionObserver), CSS-only marquee, native scroll-snap rail, `display: swap` fonts, static pages, no heavy UI framework, `optimizePackageImports`.

**Missing / broken:** 7.9 MB PNG product image; ~2.6 MB unused images shipped; the **entire message bundle** (35–44 KB per locale) is serialised to the client on every page; homepage and catalogue client components import the full 35-product dataset into JS; unnecessary Google Fonts preconnects despite self-hosted `next/font` (`layout.tsx:181–182`); `optimizePackageImports` names packages that are not installed; no bundle analyzer despite the script; no error monitoring; no conversion events; 1024px hero upscaled on large/high-DPI screens.

## 10. BUGS, RISKS AND TECH DEBT

| File:line | Issue |
|---|---|
| `app/[locale]/products/page.tsx:4,108,110,119` | Uses `useRouter` from `next/navigation` and pushes unprefixed `/products` paths. On `/en/products` or `/ar/products`, category changes/clear-filters can silently fall back to French (depends on next-intl cookie detection). |
| `app/[locale]/layout.tsx:132–139` | Global canonical + hreflang inherited by every route; non-product pages canonicalise to the locale homepage. |
| `app/[locale]/products/page.tsx` (whole file) | No `metadata`/`generateMetadata`; client component cannot export it. `/about` and `/contact` have the same gap. |
| `app/[locale]/products/page.tsx:387` | `useSearchParams` forces the whole page into a Suspense fallback; static HTML is a skeleton with no indexable content. |
| `app/api/contact/route.ts:45–48` | Leads are sent to `TAFC_TEST_EMAIL`, not a production sales inbox. `!from` can never be true because of the `??` fallback. |
| `app/api/contact/route.ts:7–13` | No max lengths, no rate limiting, no honeypot/captcha. Subject line interpolates the user name (`:60`) allowing newline/header abuse. |
| `app/api/contact/route.ts:109–119` | Returns raw Resend error message/details to the browser. |
| `messages/*.json` | `crevette-rose` product translation missing in all locales; `/en` and `/ar` show French copy. |
| `components/ui/product-card.tsx:60` | `(Réf: …)` hardcoded French on every locale. |
| `components/ui/product-card.tsx:96,100` | `Premium` / `Export` labels hardcoded English on every locale. |
| `components/sections/best-sellers.tsx:229–231` | Every card’s kicker reads “Popular products” instead of the product category. |
| `app/[locale]/products/page.tsx:96–100,125–134` | Sort is applied only to the filtered flat list; in the default grouped view the sort control does nothing (mobile sort is always visible). |
| `components/sections/hero.tsx:99–113` | Key naming is inverted: `contact.cta` is the primary button, `hero.ctaPrimary` (“Discover our products”) is the secondary link. |
| `components/sections/contact-preview.tsx:48` | Uses `info@tafc.tn`; footer, contact page and API use `sales@tafc.tn`. |
| `components/layout/footer.tsx:14,205` | WhatsApp `+21654125401` is reused for `tel:`; displayed number is `+216 98 621 128`, contact page shows `+216 98 621 128`, contact-preview adds `+216 98 62 19 38`. Inconsistent formatting/ownership. |
| `components/layout/footer.tsx:23–28` | Footer lists only 4 of 6 product categories (caviar and roe omitted). |
| `components/sections/catalog-preview.tsx:22` | Comment says `06 / 32`; actual catalogue is 35 products. The rendered number is dynamic, so only the comment is stale. |
| `lib/categories.ts:8–28` | Comment describes old hardcoded counts and a `mollusques` range that no longer exists; `messages` still ships `productsData.categories.mollusques`. |
| `lib/products-data.ts:105–112` + `lib/categories.ts:30–67` | Two sources of truth for the same 6 categories, with different capitalisation/accents. Drift risk. |
| `next.config.mjs:24` | `optimizePackageImports` references `lucide-react` and `framer-motion`, neither installed. |
| `next.config.mjs:37–39` | ESLint ignored during builds, but ESLint is not installed and `npm run lint` cannot work. |
| `package.json:14,17,26` | `analyze` has no bundle-analyzer dependency; `@emotion/is-prop-valid` and `autoprefixer` are unused (autoprefixer is not in `postcss.config.mjs`). |
| `tsconfig.json:37` | Includes `.vscode/page.tsx`, which does not exist. |
| `components.json:20` | Declares `iconLibrary: "lucide"`; the project uses Phosphor. |
| `components/ui/use-toast.ts`, `components/ui/use-mobile.tsx`, `components/ui/section-shell.tsx:73`, `components/ui/spec.tsx:61` | Dead duplicate hook / unused `useIsMobile`, `SectionRule`, `SpecStat`. `use-toast.ts` is byte-identical to `hooks/use-toast.ts`. |
| `pnpm-lock.yaml` | 5-line stub next to `package-lock.json`; ambiguous package manager. |
| `app/sitemap.ts:2,7` | `categories` imported but unused; `lastModified: new Date()` changes on every build. |
| `public/robots.txt:9` | Disallows `/_next/` (JS/CSS assets); `Crawl-delay` is ignored by Google. |
| `app/[locale]/layout.tsx:40` vs `public/manifest.json:8` | `themeColor` is salt `#f7f8f8` in the viewport but navy `#0a0f29` in the manifest. Manifest `lang` is always `fr`, `start_url` always `/`. |
| `app/[locale]/layout.tsx:127–130` | `logo.png` (1301×1267) used as favicon/apple icon; `app/icon.png` also exists → competing icons. |
| `app/[locale]/error.tsx:40–49` | Hardcoded English error copy on `/fr` and `/ar` (documented as intentional). |
| `components/ui/reveal.tsx:57–59` | Reduced-motion path renders `<div>` regardless of `as`, losing article/section semantics. |
| `components/sections/marquee.tsx:37` | Forced `dir="ltr"` plus uppercase/tracking is inappropriate for Arabic. |
| `components/ui/language-switcher.tsx:54` | `router.replace(pathname, {locale})` drops the query string, so switching language on a filtered catalogue loses the filter. |
| `lib/products-data.ts:18,24` | `caliber` and `priceIndicatif` are declared but never populated; calibre never appears in UI. |
| `app/[locale]/privacy/page.tsx:29`, `app/[locale]/terms/page.tsx:29` | `TODO(legal)`: placeholder legal copy, “Last updated: to be set”. |
| `app/[locale]/layout.tsx:181–182` | Google Fonts preconnects are pointless with self-hosted `next/font`. |
| `.env.local` (names only) | `TAFC_TEST_EMAIL` is wired into the production send path (see above). |

No `FIXME`/`HACK` comments were found. The only explicit TODO is the legal placeholder.

## 11. STRENGTHS TO KEEP

- A genuinely coherent design system: one accent, one radius, one shadow, documented contrast ratios, fluid type scale, one section rhythm.
- The “spec/data” voice (uppercase tracked labels + tabular values + hairlines) is a real differentiator for a B2B seafood catalogue.
- Excellent code comments that explain *why* decisions were made; unusually disciplined removal of decorative UI.
- Strong RTL foundations (logical properties, direction-aware arrows, mirrored rules) — better than most multilingual sites.
- Accessibility intent is high: skip link, focus states, reduced motion/transparency, dialog titles, form error focus.
- Sensible performance choices: static generation, `next/image`, AVIF/WebP, lazy video, CSS marquee, native scroll-snap.
- Clear, complete product data model with 35 SKUs and 3 locale bundles; all product images resolve.
- A real conversion path (quote form + WhatsApp) instead of a generic contact page.
- Clean visual hierarchy on the homepage: browse → feature → explain → prove → close.
- TypeScript strict passes (`npx tsc --noEmit` clean) and the site builds static pages for all locales/products.

## 12. TOP 10 IMPROVEMENTS

| Rank | Improvement | Why it matters |
|---|---|---|
| 1 | Fix locale-preserving navigation in `/products` (use `@/i18n/navigation`) | English/Arabic buyers currently risk being thrown into French mid-session — direct lead loss. |
| 2 | Route the contact form to the real sales inbox and add spam protection/rate limits | Leads currently go to a “test” address; the form is the site’s primary conversion. |
| 3 | Build a multi-SKU “request a quote” basket (the unused `addToInquiry` key hints at it) | B2B buyers source several references per order; WhatsApp one-offs cap the enquiry value. |
| 4 | Give every page its own metadata, canonical and hreflang; add Organization/LocalBusiness schema | Fixes the homepage-canonical bug and makes /products, /about and /contact rankable. |
| 5 | Make `/products` server-render its catalogue content | The current static HTML is a skeleton; the highest-value commercial page is invisible without JS. |
| 6 | Compress `crevette_rose.png` and delete unused assets; add responsive sizes | Removes ~10 MB of avoidable weight and improves mobile conversion. |
| 7 | Complete i18n (crevette-rose, hardcoded French/English, API emails, legal pages) | Inconsistent language is a trust killer for export buyers. |
| 8 | Replace generic “certified/sustainable” claims with named certifications, audit dates and proof | B2B seafood procurement is credential-driven; the current claims are unsubstantiated. |
| 9 | Add real TAFC photography and a consistent art direction | The current stock/AI-looking imagery undercuts the premium positioning. |
| 10 | Add conversion analytics and error monitoring | There is currently no way to know which CTA, product or locale produces enquiries. |

## 13. QUESTIONS FOR THE OWNER

- What is the legal entity name, registered address and VAT/registration number? (Nothing in the code; legal pages are placeholders.)
- Which certifications are real and current — HACCP, IFS, BRCGS, MSC, ASC, EU export approval number? Can we name them and show certificates?
- What are the real founding year, headcount, tonnage, number of clients and export countries? Is `15+` years and `+50 Chefs` accurate?
- Which markets are actually served (Europe, Africa, Gulf — which countries), and what are the main export routes/lead times?
- What is the pricing policy? `priceIndicatif` exists but is never used; should prices be shown, “on request”, or tiered?
- What are MOQ, packaging units, incoterms, payment terms and delivery frequency per market?
- Is the caviar farmed/re-exported or traded? What are the species and sourcing claims?
- Which claims can be substantiated: “sustainable fishing”, “full traceability”, “certified products”, “24h response”?
- Which inbox and phone numbers are canonical — `sales@tafc.tn` or `info@tafc.tn`; one number or two; who owns the WhatsApp account?
- Is the current photography licensed stock, AI-generated, or the company’s own? Do we have rights and RAW files for a redesign?
- What brand direction is desired — keep “Salt & Ink” editorial, or move warmer/more Mediterranean?
- Which languages matter commercially beyond FR/EN/AR (Italian, Spanish, German)?
- Is the 2025–2026 catalogue current, and who maintains product data/prices?
- What legal/privacy framework applies (Tunisian law, GDPR for EU buyers), and is cookie consent needed for Vercel Analytics?
- Is the site actually deployed on Vercel at `tafc.tn`, and who controls DNS/email?
