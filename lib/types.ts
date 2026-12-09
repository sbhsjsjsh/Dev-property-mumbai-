export type PageStatus = 'live' | 'draft';

export type PageType = 'core' | 'location' | 'legal';

export interface SeoContentSection {
  h2: string;
  body: string;
  subsections?: {
    h3: string;
    body: string;
  }[];
}

export interface InternalLinkItem {
  label: string;
  href: string;
  context?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeoPage {
  id: string;
  name: string;
  slug: string; // "/" for home, or "/property-in-dadar-mumbai"
  pageType: PageType;
  primaryKeyword: string;
  relatedKeywords: string[];
  metaTitle: string; // Format: "Primary Keyword | Dev Property"
  metaDescription: string;
  h1: string;
  intro: string;
  heroImage: string;
  heroImageAlt: string;
  locationArea?: string;
  priceRange?: string;
  avgRateSqFt?: string;
  sections: SeoContentSection[];
  internalLinks: InternalLinkItem[];
  faqs: FaqItem[];
  ctaHeading: string;
  ctaSubheading: string;
  indexable: boolean;
  status: PageStatus;
  lastmod: string; // YYYY-MM-DD
  createdAt: string;
  isSystemRoute?: boolean;
}

export interface PropertyListing {
  id: string;
  title: string;
  developer: string;
  microMarket: string;
  locationSlug: string;
  configurations: string;
  carpetArea: string;
  priceDisplay: string;
  priceMinCr: number;
  possession: string;
  reraId: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  featured?: boolean;
  zone: 'South Mumbai' | 'Central Mumbai' | 'Western Suburbs' | 'Eastern Suburbs' | 'Thane';
}

export type LeadStatus = 'new' | 'contacted' | 'site_visit' | 'closed';

export interface BuyerLead {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  preferredLocation: string;
  configuration: string;
  budget: string;
  message: string;
  sourcePage: string;
  status: LeadStatus;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  domain: string; // Custom domain override; if empty falls back to SITE_URL / APP_URL
  contactPhone: string;
  contactEmail: string;
  officeAddress: string;
  reraRegistration: string;
  updatedAt: string;
}
