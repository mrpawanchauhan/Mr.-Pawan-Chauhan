/** The person, as the site introduces them. Facts only; nothing here is invented. */
export const PROFILE = {
  name: "Pawan Chauhan",
  first: "Pawan",
  last: "Chauhan",
  title: "Lead Generation (Meta & Google) · Web Design · Real Estate",
  email: "rockpawanchauhan@gmail.com",
  /** Under public/, relative to BASE_URL */
  resume: "pawan-chauhan-resume.pdf",
  resumeDownloadName: "pawan-chauhan-resume.pdf",
  city: "Gurugram, India",
  timeZone: "Asia/Kolkata",
  // Midnight in Gurugram (IST), not UTC
  careerStart: new Date("2021-07-01T00:00:00+05:30"),
  /** The hero statement, two lines in Antonio */
  headline: ["Performance growth.", "Web design & real estate."],
  /** The hero line under the statement */
  tagline:
    "I engineer high-converting websites, Meta & Google Ads lead generation systems, and content engines—five years of driving measurable growth across digital marketing and real estate.",
  intro:
    "Over five years in Gurugram across performance marketing, website designing, content creation, and real estate consulting, I’ve specialized in connecting the full growth loop: scroll-stopping creatives, fast conversion-focused websites, precision Meta & Google Ads lead funnels, and automated CRM tracking that turns online attention into qualified inquiries.",
  links: {
    instagram: "https://www.instagram.com/mrpawanchauhan/",
    youtube: "https://www.youtube.com/@mrpawanchauhan",
    facebook: "https://www.facebook.com/iampawanchauhan",
    linkedin: "https://www.linkedin.com/in/mrpawanchauhan",
  },
  /** How I think: who I am and how I work */
  principles: [
    {
      title: "Story first, noise never.",
      note: "Attention is earned in the first three seconds. Every reel, ad, and property walkthrough starts with a clear hook and real value.",
    },
    {
      title: "Data guides the creative.",
      note: "Creative intuition gets people to stop scrolling; watch time, CTR, and lead quality show what actually converts.",
    },
    {
      title: "Trust compounds over time.",
      note: "Whether scaling a digital brand or advising on a Gurugram home or investment, honest positioning wins in the long run.",
    },
  ],
  /** Closes the Experience list */
  education: {
    year: "2021",
    title: "Digital Marketing, Content Strategy & Real Estate Advisory",
    org: "Gurugram, India",
  },
} as const;

/** The public profiles, in the order the site lists them */
export const SOCIALS: readonly { label: string; href: string; highlight?: boolean }[] = [
  { label: "Instagram", href: PROFILE.links.instagram },
  { label: "LinkedIn", href: PROFILE.links.linkedin },
  { label: "Facebook", href: PROFILE.links.facebook },
  { label: "YouTube", href: PROFILE.links.youtube, highlight: true },
];

/** What I do: five services across content creation, digital marketing, and real estate consulting */
export const SERVICES: { title: string; blurb: string; stack: string[]; proof: { label: string; href: string }[] }[] = [
  {
    title: "Content creation",
    blurb:
      "Short-form reels, brand storytelling, founder videos, and visual campaigns crafted for reach, retention, and recall.",
    stack: ["Reels & Shorts", "Scriptwriting", "Video Storytelling", "Personal Branding", "Creative Direction"],
    proof: [
      { label: "Short-form video & reels engine", href: "#case-short-form-video-growth" },
      { label: "Property walkthrough video series", href: "#case-property-walkthrough-video-series" },
    ],
  },
  {
    title: "Digital marketing",
    blurb:
      "Full-funnel performance campaigns that turn impressions into qualified leads, inquiries, and consistent brand demand.",
    stack: ["Meta Ads", "Google Ads", "SEO & Content", "Funnel Strategy", "Analytics & ROAS"],
    proof: [
      { label: "Performance marketing & lead funnels", href: "#case-performance-marketing-funnels" },
      { label: "High-intent local search capture", href: "#case-local-seo-search-capture" },
    ],
  },
  {
    title: "Social media growth",
    blurb: "Editorial calendars, audience hooks, and multi-platform distribution built for steady organic momentum.",
    stack: ["Instagram Growth", "YouTube Strategy", "LinkedIn Branding", "Community Building", "Trend Adaptation"],
    proof: [
      { label: "Five years making an impact online", href: "#experience" },
      { label: "Founder & creator brand positioning", href: "#case-personal-brand-storytelling" },
    ],
  },
  {
    title: "Real estate consulting",
    blurb:
      "End-to-end property advisory, market comparison, and buyer guidance across residential and commercial projects in Gurugram.",
    stack: [
      "Gurugram Real Estate",
      "Buyer Advisory",
      "Investment Analysis",
      "Site Walkthroughs",
      "Project Positioning",
    ],
    proof: [
      { label: "Buyer & investor property advisory", href: "#case-buyer-investment-advisory" },
      { label: "Gurugram residential launch campaigns", href: "#case-gurugram-luxury-property-campaigns" },
    ],
  },
  {
    title: "Real estate lead generation",
    blurb:
      "Targeted digital campaigns and video property tours engineered to connect high-intent buyers with the right properties.",
    stack: ["Property Campaigns", "Video Tours", "Lead Qualification", "Landing Funnels", "CRM Follow-up"],
    proof: [
      { label: "Real estate lead qualification desk", href: "#case-channel-partner-digital-desk" },
      { label: "Gurugram residential launch campaigns", href: "#case-gurugram-luxury-property-campaigns" },
    ],
  },
];
