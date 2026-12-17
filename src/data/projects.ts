import {
  Building2,
  Camera,
  Compass,
  Globe,
  Megaphone,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type ProjectCategory =
  | "Content Creation"
  | "Digital Marketing"
  | "Web Design"
  | "Real Estate"
  | "Brand Growth"
  | "Lead Generation";

export interface Project {
  slug: string; // URL friendly identifier
  title: string;
  cardTitle?: string; // The shorter title the Work card shows; falls back to title
  description: string;
  category?: ProjectCategory;
  /** Challenge, strategy and outcome */
  problem?: string;
  solution?: string;
  outcome?: string;
  tags: string[];
  featured?: boolean;
  icon: LucideIcon;
  /** External case/post link if available */
  repo?: string;
  /** A line under the headline for independent work */
  origin?: string;
}

export const projects: Project[] = [
  {
    slug: "short-form-video-growth",
    title: "Short-Form Content & Reels Engine",
    cardTitle: "Short-Form Reels Engine",
    description:
      "Story-led reels and short-form video frameworks designed to earn attention in the first three seconds and build consistent organic reach.",
    category: "Content Creation",
    problem:
      "Audiences scroll past generic promotional posts within seconds, leaving brands with low reach and weak recall",
    solution:
      "Built repeatable hook-story-payoff scripts, crisp pacing, and visual storytelling formats tailored for Instagram and YouTube Shorts",
    outcome: "Consistent organic discovery and higher engagement across ongoing brand and creator series",
    tags: ["Reels & Shorts", "Scriptwriting", "Visual Hooks", "Storytelling", "Organic Growth"],
    icon: Camera,
    featured: true,
    origin: "Content Creation · Organic Reach",
  },
  {
    slug: "gurugram-luxury-property-campaigns",
    title: "Gurugram Residential Launch Campaigns",
    cardTitle: "Gurugram Property Launches",
    description:
      "End-to-end digital positioning and buyer outreach for residential projects across key Gurugram corridors.",
    category: "Real Estate",
    problem:
      "Prospective property buyers are flooded with generic listings and struggle to tell credible projects apart",
    solution:
      "Paired clear location-first video explainers with targeted Meta and search funnels to educate buyers before they book a site visit",
    outcome: "Better-informed property inquiries and higher-intent buyer conversations",
    tags: ["Gurugram Real Estate", "Meta Ads", "Video Explainers", "Project Positioning"],
    icon: Building2,
    featured: true,
    origin: "Real Estate Consulting · Digital Campaigns",
  },
  {
    slug: "performance-marketing-funnels",
    title: "Meta & Google Ads Lead Generation",
    cardTitle: "Meta & Google Lead Gen",
    description:
      "Full-funnel Meta Ads (Instant Forms, Pixel & Conversions API) and Google Search / Performance Max campaigns built for high-intent lead generation.",
    category: "Lead Generation",
    problem:
      "Broad ad targeting and weak tracking burn budgets on low-intent clicks that never convert into real inquiries",
    solution:
      "Architected audience segmentation, custom Meta Pixel + CAPI events, Google Search intent capture, and A/B tested ad creatives with UTM attribution",
    outcome: "Lower cost-per-qualified-lead and consistent inquiry-to-consultation conversion",
    tags: ["Meta Ads", "Google Ads", "Pixel & CAPI", "Lead Generation", "ROAS"],
    icon: Megaphone,
    featured: true,
  },
  {
    slug: "web-design-conversion-pages",
    title: "Website Designing & Conversion Landing Pages",
    cardTitle: "Website Design & Funnels",
    description:
      "Fast, mobile-first websites and high-converting landing pages engineered with clear UX, SEO structure, and direct CRM / WhatsApp lead capture.",
    category: "Web Design",
    problem: "Slow, generic websites leak paid ad traffic before visitors understand the offer or submit an inquiry",
    solution:
      "Designed and built responsive React & modern web interfaces with persuasive copy hierarchy, speed optimization, and integrated lead forms",
    outcome: "Higher landing page conversion rates and stronger trust from first click to inquiry",
    tags: ["Website Design", "Landing Pages", "UI/UX", "CRO", "Responsive Web"],
    icon: Globe,
    featured: true,
  },
  {
    slug: "buyer-investment-advisory",
    title: "Buyer & Investor Real Estate Advisory",
    cardTitle: "Buyer & Investor Advisory",
    description:
      "Transparent consulting for homebuyers and investors evaluating residential and commercial properties in Gurugram.",
    category: "Real Estate",
    problem:
      "First-time buyers and investors face fragmented pricing info, unclear timelines, and high-pressure sales pitches",
    solution:
      "Provided structured micro-market comparisons, connectivity and livability breakdowns, and guided site evaluations",
    outcome: "Confident property shortlisting backed by practical market context",
    tags: ["Buyer Advisory", "Market Comparison", "Gurugram", "Site Visits", "Investment"],
    icon: Compass,
    featured: true,
  },
  {
    slug: "property-walkthrough-video-series",
    title: "Video Property Tours & Walkthroughs",
    cardTitle: "Video Property Walkthroughs",
    description:
      "On-location video tours that show real floor plans, surroundings, and neighborhood context before buyers ever visit in person.",
    category: "Content Creation",
    problem: "Static brochures rarely answer what a neighborhood, approach road, or layout actually feels like",
    solution:
      "Produced concise, candid property walkthroughs answering buyer questions around layout, sunlight, access, and nearby infrastructure",
    outcome: "Pre-qualified buyers arriving at site visits already familiar with the property",
    tags: ["Property Tours", "Video Production", "Storytelling", "Buyer Trust"],
    icon: Sparkles,
    featured: true,
  },
  {
    slug: "personal-brand-storytelling",
    title: "Creator & Brand Positioning",
    cardTitle: "Creator & Brand Growth",
    description:
      "Cohesive visual identity, voice, and content pillars that turn expertise into recognizable online authority.",
    category: "Brand Growth",
    problem: "Inconsistent messaging across Instagram, LinkedIn, and YouTube dilutes trust and slows audience growth",
    solution: "Defined clear content pillars, repeatable formats, and cross-platform repurposing workflows",
    outcome: "Unified brand voice and steady community growth across social channels",
    tags: ["Personal Branding", "Content Pillars", "LinkedIn", "Instagram"],
    icon: TrendingUp,
    featured: true,
  },
  {
    slug: "local-seo-search-capture",
    title: "High-Intent Search & Local SEO",
    description:
      "Capturing active demand through search-optimized content, local listings, and intent-driven landing experiences.",
    category: "Digital Marketing",
    problem: "Relying solely on paid ads stops inquiries the moment campaigns pause",
    solution: "Built search-friendly guides, location pages, and content assets tailored to high-intent local queries",
    outcome: "Compound organic visibility alongside paid acquisition",
    tags: ["SEO", "Search Intent", "Content Strategy", "Local Growth"],
    icon: Search,
  },
  {
    slug: "channel-partner-digital-desk",
    title: "Real Estate Lead Qualification Desk",
    cardTitle: "Lead Qualification Funnel",
    description:
      "A digital inquiry-to-visit workflow combining targeted ads, automated context gathering, and timely follow-up.",
    category: "Lead Generation",
    problem:
      "Unfiltered real estate leads waste hours of follow-up time when budget, timeline, and preference aren't captured early",
    solution:
      "Designed multi-step qualification forms and structured WhatsApp follow-up flows before scheduling consultations",
    outcome: "Higher quality site-visit bookings and faster response times",
    tags: ["Lead Generation", "WhatsApp CRM", "Qualification", "Conversion"],
    icon: Target,
  },
];

/** What the Work section shows, by slug: content & marketing first, then real estate & lead generation, then spotlight */
export const WORK = {
  marketing: [
    "performance-marketing-funnels",
    "web-design-conversion-pages",
    "personal-brand-storytelling",
    "local-seo-search-capture",
    "channel-partner-digital-desk",
  ],
  realEstate: ["gurugram-luxury-property-campaigns", "buyer-investment-advisory", "property-walkthrough-video-series"],
  spotlight: "short-form-video-growth",
} as const;

export const projectBySlug = (slug: string) => {
  const found = projects.find((p) => p.slug === slug);
  if (!found) throw new Error(`Unknown project: ${slug}`);
  return found;
};
