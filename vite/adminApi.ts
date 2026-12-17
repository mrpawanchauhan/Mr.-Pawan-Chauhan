import type { Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";

interface VideoPayload {
  id: string;
  title: string;
  published: string;
  views: string;
  category: "Knowledge & History" | "Creative & Vlogs";
  tag: string;
}

interface HighlightPayload {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  tags: string[];
  accent: string;
}

interface SaveBody {
  youtube?: {
    channel?: Record<string, unknown>;
    videos?: VideoPayload[];
  };
  instagram?: {
    profile?: Record<string, unknown>;
    highlights?: HighlightPayload[];
    marqueeTopics?: string[];
  };
}

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);

const serializeYouTubeFile = (channel: Record<string, unknown>, videos: VideoPayload[]): string => {
  const safeChannel = {
    name: str(channel.name, "Mr Pawan Chauhan"),
    handle: str(channel.handle, "@MrPawanChauhan"),
    url: str(channel.url, "https://www.youtube.com/@mrpawanchauhan"),
    videosUrl: str(channel.videosUrl, "https://www.youtube.com/@mrpawanchauhan/videos"),
    subscribeUrl: str(channel.subscribeUrl, "https://www.youtube.com/@mrpawanchauhan?sub_confirmation=1"),
    avatar: str(channel.avatar, "images/yt-avatar.jpg"),
    subscribers: str(channel.subscribers, "1.94K"),
    totalVideos: str(channel.totalVideos, "219"),
    totalViews: str(channel.totalViews, ""),
    location: str(channel.location, "New Delhi & Gurugram, India"),
    bio: str(channel.bio),
  };

  const safeVideos = videos.map((v) => ({
    id: str(v.id),
    title: str(v.title),
    published: str(v.published),
    views: str(v.views),
    category: v.category === "Creative & Vlogs" ? "Creative & Vlogs" : "Knowledge & History",
    tag: str(v.tag),
  }));

  return `export type VideoCategory = "Knowledge & History" | "Creative & Vlogs";

export interface YouTubeVideo {
  id: string;
  title: string;
  published: string;
  views: string;
  category: VideoCategory;
  tag: string;
}

export const YOUTUBE_CHANNEL = ${JSON.stringify(safeChannel, null, 2)} as const;

/** Real videos fetched from https://www.youtube.com/@mrpawanchauhan */
export const YOUTUBE_VIDEOS: YouTubeVideo[] = ${JSON.stringify(safeVideos, null, 2)};
`;
};

const serializeInstagramFile = (
  profile: Record<string, unknown>,
  highlights: HighlightPayload[],
  marqueeTopics: string[],
): string => {
  const safeProfile = {
    name: str(profile.name, "Pawan Chauhan"),
    handle: str(profile.handle, "@mrpawanchauhan"),
    url: str(profile.url, "https://www.instagram.com/mrpawanchauhan/"),
    avatar: str(profile.avatar, "images/yt-avatar.jpg"),
    role: str(profile.role),
    location: str(profile.location),
    bio: str(profile.bio),
    followers: str(profile.followers, ""),
    totalViews: str(profile.totalViews, ""),
  };

  const safeHighlights = highlights.map((h, i) => ({
    id: str(h.id, `highlight-${i + 1}`),
    label: str(h.label),
    eyebrow: str(h.eyebrow),
    title: str(h.title),
    summary: str(h.summary),
    tags: Array.isArray(h.tags) ? h.tags.map((t) => str(t)).filter(Boolean) : [],
    accent: str(h.accent, "from-[#f58529] via-[#dd2a7b] to-[#8134af]"),
  }));

  const safeTopics = marqueeTopics.map((t) => str(t)).filter(Boolean);

  return `export interface InstagramHighlight {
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

export const INSTAGRAM_PROFILE: InstagramProfileData = ${JSON.stringify(safeProfile, null, 2)};

export const INSTAGRAM_HIGHLIGHTS: readonly InstagramHighlight[] = ${JSON.stringify(safeHighlights, null, 2)};

export const INSTAGRAM_MARQUEE_TOPICS: readonly string[] = ${JSON.stringify(safeTopics, null, 2)};
`;
};

/**
 * Dev only: persists YouTube & Instagram updates from the Admin Panel directly to
 * src/data/youtube.ts and src/data/instagram.ts so edits survive in source & future builds.
 */
export const adminApi = (): Plugin => ({
  name: "admin-api",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/api/admin/save", async (req, res, next) => {
      if ((req.method ?? "GET") !== "POST") {
        res.statusCode = 405;
        res.end();
        return;
      }

      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as SaveBody;

        const root = server.config.root;
        if (body.youtube?.channel && Array.isArray(body.youtube.videos)) {
          fs.writeFileSync(
            path.join(root, "src/data/youtube.ts"),
            serializeYouTubeFile(body.youtube.channel, body.youtube.videos),
            "utf8",
          );
        }
        if (
          body.instagram?.profile &&
          Array.isArray(body.instagram.highlights) &&
          Array.isArray(body.instagram.marqueeTopics)
        ) {
          fs.writeFileSync(
            path.join(root, "src/data/instagram.ts"),
            serializeInstagramFile(body.instagram.profile, body.instagram.highlights, body.instagram.marqueeTopics),
            "utf8",
          );
        }

        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        next(err);
      }
    });
  },
});
