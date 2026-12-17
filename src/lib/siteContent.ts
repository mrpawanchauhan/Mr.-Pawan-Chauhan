import { useEffect, useState } from "react";
import { YOUTUBE_CHANNEL, YOUTUBE_VIDEOS, type YouTubeVideo } from "@/data/youtube";
import {
  INSTAGRAM_HIGHLIGHTS,
  INSTAGRAM_MARQUEE_TOPICS,
  INSTAGRAM_PROFILE,
  type InstagramHighlight,
  type InstagramProfileData,
} from "@/data/instagram";

export interface YouTubeChannelData {
  name: string;
  handle: string;
  url: string;
  videosUrl: string;
  subscribeUrl: string;
  avatar: string;
  subscribers: string;
  totalVideos: string;
  totalViews?: string;
  location: string;
  bio: string;
}

export interface YouTubeSectionContent {
  channel: YouTubeChannelData;
  videos: YouTubeVideo[];
}

export interface InstagramSectionContent {
  profile: InstagramProfileData;
  highlights: InstagramHighlight[];
  marqueeTopics: string[];
}

export interface SiteContentState {
  youtube: YouTubeSectionContent;
  instagram: InstagramSectionContent;
}

const STORAGE_KEY = "pawan_portfolio_content_v1";
export const CONTENT_UPDATED_EVENT = "portfolio:content-updated";

export const DEFAULT_SITE_CONTENT: SiteContentState = {
  youtube: {
    channel: { ...YOUTUBE_CHANNEL },
    videos: YOUTUBE_VIDEOS.map((v) => ({ ...v })),
  },
  instagram: {
    profile: { ...INSTAGRAM_PROFILE },
    highlights: INSTAGRAM_HIGHLIGHTS.map((h) => ({ ...h, tags: [...h.tags] })),
    marqueeTopics: [...INSTAGRAM_MARQUEE_TOPICS],
  },
};

/** Extract a 11-character YouTube video ID from any watch/shorts/youtu.be URL or raw ID */
export const extractYouTubeId = (input: string): string => {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    if (url.hostname.includes("youtu.be")) {
      const seg = url.pathname.split("/").filter(Boolean)[0] ?? "";
      if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
    }
    const v = url.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = url.pathname.split("/").filter(Boolean);
    const idx = parts.findIndex((p) => p === "shorts" || p === "embed" || p === "live");
    if (idx !== -1 && parts[idx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[idx + 1])) {
      return parts[idx + 1];
    }
  } catch {
    // Fall back to pattern scan below
  }
  const match = trimmed.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : trimmed;
};

export const loadSiteContent = (): SiteContentState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContentState>;
    return {
      youtube: {
        channel: { ...DEFAULT_SITE_CONTENT.youtube.channel, ...(parsed.youtube?.channel ?? {}) },
        videos: Array.isArray(parsed.youtube?.videos) ? parsed.youtube.videos : DEFAULT_SITE_CONTENT.youtube.videos,
      },
      instagram: {
        profile: { ...DEFAULT_SITE_CONTENT.instagram.profile, ...(parsed.instagram?.profile ?? {}) },
        highlights: Array.isArray(parsed.instagram?.highlights)
          ? parsed.instagram.highlights
          : DEFAULT_SITE_CONTENT.instagram.highlights,
        marqueeTopics: Array.isArray(parsed.instagram?.marqueeTopics)
          ? parsed.instagram.marqueeTopics
          : DEFAULT_SITE_CONTENT.instagram.marqueeTopics,
      },
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
};

export const saveSiteContent = async (
  next: SiteContentState,
): Promise<{ savedLocally: boolean; savedToDisk: boolean }> => {
  let savedLocally = false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    savedLocally = true;
    window.dispatchEvent(new CustomEvent(CONTENT_UPDATED_EVENT));
  } catch {
    // Private mode / quota issue
  }

  let savedToDisk = false;
  try {
    const res = await fetch("/api/admin/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      savedToDisk = Boolean(body?.ok);
    }
  } catch {
    // Static host (e.g. GitHub Pages) has no dev middleware; localStorage state remains active
  }

  return { savedLocally, savedToDisk };
};

export const resetSiteContent = async (): Promise<{ savedLocally: boolean; savedToDisk: boolean }> => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(CONTENT_UPDATED_EVENT));
  } catch {
    // ignore
  }
  return saveSiteContent(DEFAULT_SITE_CONTENT);
};

export const useSiteContent = (): SiteContentState => {
  const [content, setContent] = useState<SiteContentState>(() => loadSiteContent());

  useEffect(() => {
    const sync = () => setContent(loadSiteContent());
    window.addEventListener(CONTENT_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CONTENT_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return content;
};

export const useYouTubeContent = (): YouTubeSectionContent => useSiteContent().youtube;
export const useInstagramContent = (): InstagramSectionContent => useSiteContent().instagram;
