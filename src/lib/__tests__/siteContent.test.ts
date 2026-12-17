import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_CONTENT, extractYouTubeId, loadSiteContent, saveSiteContent } from "../siteContent";

describe("siteContent", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("extracts 11-character YouTube IDs from full links, shorts links, youtu.be, and raw IDs", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=C2C70WLBJPg")).toBe("C2C70WLBJPg");
    expect(extractYouTubeId("https://youtu.be/CiPV0S98N8Q?si=abc")).toBe("CiPV0S98N8Q");
    expect(extractYouTubeId("https://www.youtube.com/shorts/31hiuFAuwI8")).toBe("31hiuFAuwI8");
    expect(extractYouTubeId("np669JvZJsM")).toBe("np669JvZJsM");
  });

  it("saves and loads updated subscriber count, views, and video links", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const next = structuredClone(DEFAULT_SITE_CONTENT);
    next.youtube.channel.subscribers = "2.5K";
    next.youtube.channel.totalViews = "120K+ views";
    next.youtube.videos[0].views = "3.2K views";
    next.instagram.profile.followers = "10K";

    const res = await saveSiteContent(next);
    expect(res.savedLocally).toBe(true);
    expect(res.savedToDisk).toBe(true);

    const loaded = loadSiteContent();
    expect(loaded.youtube.channel.subscribers).toBe("2.5K");
    expect(loaded.youtube.channel.totalViews).toBe("120K+ views");
    expect(loaded.youtube.videos[0].views).toBe("3.2K views");
    expect(loaded.instagram.profile.followers).toBe("10K");
  });
});
