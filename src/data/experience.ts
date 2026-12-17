export interface Experience {
  company: string;
  role: string;
  period: string;
  /** Optional emblem, under public/images */
  logo?: { src: string; dark?: string; width: number; height: number };
  /** Roles sharing a focus form one unbroken lane on the rail */
  platform?: string;
  /** Highlights a milestone card in this role */
  award?: boolean;
  achievements: string[];
  technologies: string[];
}

export const experiences: Experience[] = [
  {
    company: "Performance Marketing, Web & Real Estate",
    role: "Lead Generation Strategist · Web Designer · Real Estate Consultant",
    period: "2024 – Present",
    platform: "Gurugram · Meta & Google Ads, Website Design & Property Advisory",
    achievements: [
      "Architect and scale Meta Ads (Lead Forms, Pixel & Conversions API) and Google Ads (Search & Performance Max) funnels engineered for high-intent lead generation.",
      "Design and build fast, mobile-first websites and conversion-focused landing pages with clean UI/UX, SEO structure, and real-time webhook/CRM lead capture.",
      "Produce engaging short-form reels, property walkthroughs, and storytelling creatives that lower acquisition costs and build audience trust.",
      "Advise residential and commercial property buyers and investors across Gurugram on project selection, location fundamentals, and site visits.",
    ],
    technologies: [
      "Meta Ads & CAPI",
      "Google Ads",
      "Lead Generation",
      "Website Design",
      "Landing Pages & CRO",
      "Fintech Background",
      "CRM Webhooks",
      "Content Creation",
      "Gurugram Real Estate",
    ],
  },
  {
    company: "Digital Growth & Property Advisory",
    role: "Digital Marketing Strategist & Real Estate Consultant",
    period: "2021 – 2024",
    platform: "Gurugram · Campaigns, Web Funnels & Real Estate",
    achievements: [
      "Built and scaled social media content calendars, campaign creatives, and responsive web landing experiences for growing brands and property verticals.",
      "Executed full-funnel performance marketing, Fintech campaign workflows, local SEO, Google Tag Manager tracking, and landing page optimization to turn online traffic into booked consultations.",
      "Guided homebuyers and investors through Gurugram micro-markets, pricing comparisons, developer track records, and walkthrough evaluations.",
      "Developed repeatable content hooks, script frameworks, and audience-retention editing workflows over five years of online growth.",
    ],
    technologies: [
      "Digital Marketing",
      "UI/UX & Web Design",
      "Google Tag Manager",
      "SEO & Search",
      "Performance Analytics",
      "Real Estate Consulting",
      "Site Walkthroughs",
      "Lead Qualification",
    ],
  },
];
