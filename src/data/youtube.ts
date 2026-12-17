export type VideoCategory = "Knowledge & History" | "Creative & Vlogs";

export interface YouTubeVideo {
  id: string;
  title: string;
  published: string;
  views: string;
  category: VideoCategory;
  tag: string;
}

export const YOUTUBE_CHANNEL = {
  name: "Mr Pawan Chauhan",
  handle: "@MrPawanChauhan",
  url: "https://www.youtube.com/@mrpawanchauhan",
  videosUrl: "https://www.youtube.com/@mrpawanchauhan/videos",
  subscribeUrl: "https://www.youtube.com/@mrpawanchauhan?sub_confirmation=1",
  avatar: "images/yt-avatar.jpg",
  subscribers: "1.94K",
  totalVideos: "219",
  totalViews: "",
  location: "New Delhi & Gurugram, India",
  bio: "Knowledge-driven explainers, untold Indian history, nature & science stories, creative DIYs, and authentic vlogs built to inform and inspire.",
} as const;

/** Real videos fetched from https://www.youtube.com/@mrpawanchauhan */
export const YOUTUBE_VIDEOS: YouTubeVideo[] = [
  {
    id: "C2C70WLBJPg",
    title: "From Fallen Mango to a New Mango Tree! | Life Cycle of Mango",
    published: "Sep 2026",
    views: "1.8K+ views",
    category: "Knowledge & History",
    tag: "Nature & Science",
  },
  {
    id: "np669JvZJsM",
    title: "गुरु गोरखनाथ मंदिर और मठ, संजय वन, दिल्ली — 11वीं सदी का इतिहास",
    published: "Apr 2026",
    views: "336 views",
    category: "Knowledge & History",
    tag: "11th Century History",
  },
  {
    id: "d8QlZg0BM50",
    title: "Khatu Shyam Mandir Gurgaon | Complete Darshan on Hasanpur Hills",
    published: "Apr 2026",
    views: "594 views",
    category: "Knowledge & History",
    tag: "Cultural Guide",
  },
  {
    id: "31hiuFAuwI8",
    title: "13 may Gurgaon baarish",
    published: "May 2026",
    views: "1.4K+ views",
    category: "Creative & Vlogs",
    tag: "Visual Vlog",
  },
  {
    id: "CiPV0S98N8Q",
    title: "Desi Style GYM equipments ghar par bnaye",
    published: "Jul 2026",
    views: "1.3K+ views",
    category: "Creative & Vlogs",
    tag: "Lifestyle & DIY",
  },
  {
    id: "pSTyNul9FfM",
    title: "Aapke yaha ise kya kehte hai?",
    published: "Aug 2026",
    views: "368 views",
    category: "Creative & Vlogs",
    tag: "Interactive Vlog",
  },
];
