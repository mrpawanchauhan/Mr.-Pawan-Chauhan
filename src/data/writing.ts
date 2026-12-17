/**
 * Notes and playbooks from Pawan Chauhan on content creation, digital marketing,
 * and Gurugram real estate consulting.
 */
export interface Post {
  title: string;
  url: string;
  published: string; // ISO date
  takeaway: string;
}

export const posts: Post[] = [
  {
    title: "The first 3 seconds: why most brand reels lose attention",
    url: "https://www.youtube.com/@mrpawanchauhan",
    published: "2025-08-14",
    takeaway:
      "Lead with the viewer's real question or visual contrast instead of a slow logo intro—retention drives every algorithm.",
  },
  {
    title: "Why real estate leads fail before the first phone call",
    url: "https://www.facebook.com/iampawanchauhan",
    published: "2025-05-20",
    takeaway:
      "Broad ads bring cheap clicks; clear micro-market context, pricing transparency, and qualification questions bring serious buyers.",
  },
  {
    title: "Evaluating Gurugram residential corridors beyond the brochure",
    url: "https://www.instagram.com/mrpawanchauhan/",
    published: "2024-11-10",
    takeaway:
      "Connectivity timelines, livability, and builder delivery track record matter far more than launch-day hype.",
  },
];
