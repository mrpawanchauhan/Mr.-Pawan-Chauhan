export interface InstagramHighlight {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  tags: readonly string[];
  accent: string;
}

export interface InstagramProfileData {
  name: string;
  handle: string;
  url: string;
  avatar: string;
  role: string;
  location: string;
  bio: string;
  followers?: string;
  totalViews?: string;
}

export const INSTAGRAM_PROFILE: InstagramProfileData = {
  name: "Pawan Chauhan",
  handle: "@mrpawanchauhan",
  url: "https://www.instagram.com/mrpawanchauhan/",
  avatar: "images/yt-avatar.jpg",
  role: "Content Creator · Knowledge · Digital Marketing",
  location: "New Delhi & Gurugram, India",
  bio: "Short-form knowledge drops, creative storytelling, digital marketing breakdowns, and unfiltered creator frames crafted to inform and inspire.",
  followers: "",
  totalViews: "",
};

export const INSTAGRAM_HIGHLIGHTS: readonly InstagramHighlight[] = [
  {
    id: "knowledge",
    label: "Knowledge",
    eyebrow: "01 / Knowledge & Explainers",
    title: "Complex ideas distilled into 60 seconds.",
    summary:
      "Curious facts, deep-dive explainers, and everyday learnings simplified into crisp, shareable visual reels.",
    tags: ["#Knowledge", "#LearnDaily", "#Explainers"],
    accent: "from-[#f58529] via-[#dd2a7b] to-[#8134af]",
  },
  {
    id: "storytelling",
    label: "Storytelling",
    eyebrow: "02 / Creative Storytelling",
    title: "Hooks crafted for the first three seconds.",
    summary:
      "Fast-paced visual narratives, creator concepts, and engaging short-form edits built for organic reach and recall.",
    tags: ["#Reels", "#Storytelling", "#CreatorLife"],
    accent: "from-emerald-400 via-[#dd2a7b] to-[#515bd4]",
  },
  {
    id: "growth",
    label: "Digital Growth",
    eyebrow: "03 / Digital Growth & Marketing",
    title: "Turning scroll-stops into real attention.",
    summary:
      "Practical lessons from five years of Meta campaigns, personal branding, hook testing, and content funnels that convert.",
    tags: ["#DigitalGrowth", "#PersonalBrand", "#ContentStrategy"],
    accent: "from-[#dd2a7b] via-[#8134af] to-emerald-400",
  },
  {
    id: "vlogs",
    label: "BTS & Vlogs",
    eyebrow: "04 / Travel & Heritage",
    title: "Untold history, culture & candid frames.",
    summary:
      "Shoot-day behind-the-scenes, historical explorations across Delhi NCR, and unscripted moments from the road.",
    tags: ["#Heritage", "#BehindTheScenes", "#DailyFrames"],
    accent: "from-[#515bd4] via-[#8134af] to-[#f58529]",
  },
];

export const INSTAGRAM_MARQUEE_TOPICS: readonly string[] = [
  "@mrpawanchauhan",
  "Knowledgeable Reels",
  "Creative Storytelling",
  "Digital Marketing",
  "Facts & Explainers",
  "Heritage & Vlogs",
  "Personal Branding",
  "Behind the Scenes",
];
