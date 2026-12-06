export type InquiryStatus = "new" | "in_review" | "contacted" | "closed"
export type InquiryRole = "Buyer" | "Supplier"
export type InquiryProduct =
  | "Yellowfin Tuna Loins"
  | "Skipjack Tuna Loins"
  | "Other"

export interface SourcingInquiryRecord {
  id: string
  created_at: string
  updated_at: string
  inquiry_type: InquiryRole
  product_interest: InquiryProduct
  estimated_quantity: string | null
  full_name: string
  company_name: string
  business_email: string
  country_code: string
  phone_number: string
  country: string
  message: string
  locale: string
  source: string
  status: InquiryStatus
  internal_notes: string
}

export const INQUIRY_STATUSES: InquiryStatus[] = [
  "new",
  "in_review",
  "contacted",
  "closed",
]

export const PRODUCT_DISPLAY_LABELS: Record<InquiryProduct, string> = {
  "Yellowfin Tuna Loins": "Yellowfin Tuna",
  "Skipjack Tuna Loins": "Skipjack Tuna",
  Other: "Other",
}
