/**
 * Structured data definitions for TAFC's Global Sourcing page (/global-sourcing).
 *
 * Translatable copy lives under `globalSourcing` in `messages/{fr,en,ar}.json`.
 */

export type ProductInterestOption =
  | "Yellowfin Tuna Loins"
  | "Skipjack Tuna Loins"
  | "Other"

export type TunaCategoryId = "yellowfin-tuna-loins" | "skipjack-tuna-loins"

export interface TunaSelectionItem {
  id: TunaCategoryId
  /** Toggle visibility without removing the entry. */
  enabled: boolean
  image: string
  /** Optional object-position utility class for focal-point framing. */
  imagePosition?: string
  /** Maps to the Business Inquiry form's Product Interest select field. */
  productInterest: ProductInterestOption
}

export const TUNA_SELECTION_ITEMS: TunaSelectionItem[] = [
  {
    id: "yellowfin-tuna-loins",
    enabled: true,
    image: "/global-sourcing/yellow.jpeg",
    imagePosition: "object-[50%_35%]",
    productInterest: "Yellowfin Tuna Loins",
  },
  {
    id: "skipjack-tuna-loins",
    enabled: true,
    image: "/global-sourcing/skipp.jpeg",
    productInterest: "Skipjack Tuna Loins",
  },
]

export interface JourneyStep {
  number: "01" | "02" | "03" | "04"
  icon: "compass" | "clipboard" | "anchor" | "storefront"
  /** Photograph shown in the sticky journey frame while this step is active. */
  image: string
}

export const SOURCING_JOURNEY_STEPS: JourneyStep[] = [
  { number: "01", icon: "compass", image: "/global-sourcing/indonesia-tuna-waters.jpg" },
  { number: "02", icon: "clipboard", image: "/global-sourcing/quality-inspection.jpg" },
  { number: "03", icon: "anchor", image: "/global-sourcing/reefer-vessel.jpg" },
  { number: "04", icon: "storefront", image: "/global-sourcing/cold-storage.jpg" },
]

/** Key figures for the stats ribbon. Values derive from the page content itself. */
export interface SourcingStat {
  id: "countries" | "formats" | "stages" | "industries"
  value: number
}

export const SOURCING_STATS: SourcingStat[] = [
  { id: "countries", value: 2 },
  { id: "formats", value: 2 },
  { id: "stages", value: 4 },
  { id: "industries", value: 6 },
]

export const SOURCING_FAQ_IDS = ["q1", "q2", "q3", "q4", "q5"] as const
export type SourcingFaqId = (typeof SOURCING_FAQ_IDS)[number]

export interface WhyTafcItem {
  number: "01" | "02" | "03" | "04"
  icon: "globe" | "shield" | "briefcase" | "handshake"
}

export const WHY_TAFC_ITEMS: WhyTafcItem[] = [
  { number: "01", icon: "globe" },
  { number: "02", icon: "shield" },
  { number: "03", icon: "briefcase" },
  { number: "04", icon: "handshake" },
]

export interface ClientSectorItem {
  id:
    | "wholesalers"
    | "distributors"
    | "horeca"
    | "supermarkets"
    | "processors"
    | "retailers"
  image: string
}

export const CLIENT_SECTORS: ClientSectorItem[] = [
  {
    id: "wholesalers",
    image: "/Terminal.webp",
  },
  {
    id: "distributors",
    image: "/refrigerated-truck-logistics-export-shipping-conta.jpg",
  },
  {
    id: "horeca",
    image: "/global-sourcing/tuna-steaks.jpg",
  },
  {
    id: "supermarkets",
    image: "/Fresh_seafood_displayed_on_ice_0159788b_2K.jpg",
  },
  {
    id: "processors",
    image: "/modern-seafood-processing-facility-quality-control.jpg",
  },
  {
    id: "retailers",
    image: "/fresh-fish-market-selection-mediterranean-premium.jpg",
  },
]
