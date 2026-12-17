import { createUIMessageStream, createUIMessageStreamResponse, type UIMessage } from "ai";
import { PROFILE, SOCIALS } from "@/data/profile";
import { experiences } from "@/data/experience";
import { projects } from "@/data/projects";
import { posts } from "@/data/writing";
import { YOUTUBE_CHANNEL } from "@/data/youtube";
import { INSTAGRAM_PROFILE } from "@/data/instagram";

const messageText = (m: Partial<UIMessage> & { content?: string }): string => {
  if (Array.isArray(m.parts)) {
    return m.parts
      .map((p) => (p.type === "text" ? p.text : ""))
      .join(" ")
      .trim();
  }
  return typeof m.content === "string" ? m.content.trim() : "";
};

export const extractLastUserText = (body: BodyInit | null | undefined): string => {
  if (typeof body !== "string") return "";
  try {
    const parsed = JSON.parse(body) as { messages?: Array<Partial<UIMessage> & { content?: string }> };
    const msgs = parsed?.messages;
    if (!Array.isArray(msgs)) return "";
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i]?.role === "user") return messageText(msgs[i]);
    }
    return "";
  } catch {
    return "";
  }
};

/**
 * Generates an accurate Markdown answer strictly from Pawan's portfolio data whenever the remote
 * Gemini backend is unavailable or unconfigured (e.g. local dev without an API key, LAN mobile, or static hosting).
 */
export const answerFromPortfolio = (rawQuestion: string): string => {
  const q = rawQuestion.toLowerCase().trim();

  if (!q || /^(hi|hello|hey|namaste|hii+|yo)\b/.test(q)) {
    return `Hi! I'm **${PROFILE.name}'s** portfolio assistant.\n\nHe is a **${PROFILE.title}** based in **${PROFILE.city}**, active since **2021**.\n\nYou can ask me about his [Work](section:work), [Experience](section:experience), [YouTube](section:youtube), [Instagram](section:instagram), or how to [Contact](section:contact) him.`;
  }

  if (/(contact|email|mail|reach|phone|mobile|dm|collab|hire|linkedin|facebook|social|kaise|number)/.test(q)) {
    const socialLines = SOCIALS.map((s) => `- **${s.label}**: ${s.href}`).join("\n");
    return `Here is how you can reach **${PROFILE.name}**:\n\n- **Email**: [${PROFILE.email}](mailto:${PROFILE.email})\n${socialLines}\n\nYou can also click **Contact me** in [Contact](section:contact) or **Collab / DM** in [Instagram](section:instagram) to open the quick popup inquiry form.`;
  }

  if (/(youtube|video|videos|channel|subscribe|vlog)/.test(q)) {
    return `**${YOUTUBE_CHANNEL.name}** (${YOUTUBE_CHANNEL.handle}) has **${YOUTUBE_CHANNEL.subscribers} subscribers** and **${YOUTUBE_CHANNEL.totalVideos} videos**.\n\n${YOUTUBE_CHANNEL.bio}\n\nExplore his featured videos in [YouTube](section:youtube) or visit ${YOUTUBE_CHANNEL.url}.`;
  }

  if (/(instagram|insta|\big\b|follow)/.test(q)) {
    return `Follow Pawan on Instagram at **${INSTAGRAM_PROFILE.handle}** (${INSTAGRAM_PROFILE.location}):\n\n${INSTAGRAM_PROFILE.bio}\n\nCheck out the interactive highlights in [Instagram](section:instagram) or visit ${INSTAGRAM_PROFILE.url}.`;
  }

  if (/(real estate|property|gurugram|gurgaon|flat|homebuyer|buyer|investor|site visit)/.test(q)) {
    return `Pawan advises homebuyers and investors across **Gurugram** with market comparisons, connectivity context, and lead-generation funnels:\n\n- **[Gurugram Residential Launch Campaigns](project:gurugram-luxury-property-campaigns)** — location-first explainers and Meta/search funnels for residential launches\n- **[Buyer & Investor Real Estate Advisory](project:buyer-investment-advisory)** — transparent micro-market comparisons and site evaluations\n- **[Real Estate Lead Qualification Desk](project:channel-partner-digital-desk)** — qualification workflows connecting buyers to the right projects\n\nSee more case studies in [Work](section:work) or reach out via [Contact](section:contact).`;
  }

  if (
    /(service|services|offer|marketing|ads|seo|funnel|content creation|reels|growth|branding|kaam|kya karte)/.test(q)
  ) {
    return `Here are the core services **${PROFILE.first}** offers:\n\n- **Content creation** — short-form reels, scriptwriting, and brand storytelling ([Short-Form Content & Reels Engine](project:short-form-video-growth))\n- **Digital marketing** — full-funnel Meta & Google Ads, SEO, and conversion optimization ([Performance Marketing & Lead Funnels](project:performance-marketing-funnels))\n- **Social media growth** — audience hooks and multi-platform growth across Instagram, YouTube & LinkedIn ([Creator & Brand Positioning](project:personal-brand-storytelling))\n- **Real estate consulting & lead generation** — Gurugram property advisory and buyer funnels ([Work](section:work))`;
  }

  if (/(experience|career|years|background|resume|cv|history|worked|role)/.test(q)) {
    const roles = experiences.map((e) => `- **${e.role}** at ${e.company} (${e.period})`).join("\n");
    return `Pawan has **5+ years** of experience since **July 2021** in ${PROFILE.city}:\n\n${roles}\n\nSee the full timeline in [Experience](section:experience) or view his highlights in [Work](section:work).`;
  }

  if (/(project|case study|portfolio|work|built|achievement)/.test(q)) {
    const top = projects
      .slice(0, 4)
      .map((p) => `- **[${p.title}](project:${p.slug})** — ${p.description}`)
      .join("\n");
    return `Selected highlights from **${PROFILE.name}'s** portfolio:\n\n${top}\n\nExplore all case studies in [Work](section:work).`;
  }

  if (/(insight|writing|blog|article|post)/.test(q)) {
    const list = posts.map((post) => `- **${post.title}** (${post.published}) — ${post.takeaway}`).join("\n");
    return `Recent notes & insights by ${PROFILE.first}:\n\n${list}\n\nRead more in [Insights](section:open-source).`;
  }

  if (/(vision|principle|think|approach|philosophy|how he works)/.test(q)) {
    const list = PROFILE.principles.map((p) => `- **${p.title}** ${p.note}`).join("\n");
    return `How **${PROFILE.first}** works:\n\n${list}\n\nExplore more in [How I think](section:vision) and [About](section:about).`;
  }

  if (/(about|who is|tell me about|pawan|chauhan|bio|intro)/.test(q)) {
    return `**${PROFILE.name}** is a **${PROFILE.title}** in **${PROFILE.city}** (active since **2021**).\n\n${PROFILE.intro}\n\nExplore [About](section:about), [Work](section:work), [Experience](section:experience), or [Contact](section:contact).`;
  }

  return `I can answer questions about **${PROFILE.name}** — his content creation, digital marketing, Gurugram real estate consulting, [Experience](section:experience), [Work](section:work), [YouTube](section:youtube), [Instagram](section:instagram), or how to [Contact](section:contact) him.\n\nTry asking about his services, experience, YouTube channel, or contact details!`;
};

/**
 * Streams a local portfolio response using the AI SDK UIMessageStream protocol so useChat() renders
 * typing animation, markdown links, and abort handling identically to the Gemini API route.
 */
export const createLocalChatResponse = (body: BodyInit | null | undefined, signal?: AbortSignal): Response => {
  const question = extractLastUserText(body);
  const answer = answerFromPortfolio(question);

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const id = `local-${Date.now()}`;
      writer.write({ type: "start" });
      writer.write({ type: "text-start", id });

      const chunks = answer.match(/\S+\s*/g) ?? [answer];
      for (const delta of chunks) {
        if (signal?.aborted) break;
        writer.write({ type: "text-delta", id, delta });
        await new Promise<void>((resolve) => setTimeout(resolve, 10));
      }

      writer.write({ type: "text-end", id });
      writer.write({ type: "finish", finishReason: "stop" });
    },
  });

  return createUIMessageStreamResponse({ stream });
};
