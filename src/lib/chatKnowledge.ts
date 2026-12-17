/**
 * The chat assistant's knowledge: the portfolio's own data, written out as plain Markdown. Built
 * from src/data so the assistant only ever repeats what the site says. `npm run chat:knowledge`
 * writes it to api/_knowledge.ts for the serverless function; a unit test fails when the two
 * drift apart.
 *
 * Imports carry their .ts extension so the generator script can run under plain Node.
 */
import { PROFILE, SERVICES, SOCIALS } from "../data/profile.ts";
import { experiences } from "../data/experience.ts";
import { projects, WORK } from "../data/projects.ts";
import { posts } from "../data/writing.ts";
import { YOUTUBE_CHANNEL, YOUTUBE_VIDEOS } from "../data/youtube.ts";
import { INSTAGRAM_HIGHLIGHTS, INSTAGRAM_PROFILE } from "../data/instagram.ts";
import { NAV_ITEMS } from "../data/nav.ts";

/** Sections a reply can link to, as `[label](section:id)`; ids match the elements on the home page */
export const CHAT_SECTIONS = [
  ...NAV_ITEMS.map((item) => ({ id: item.id, label: item.label })),
  { id: "youtube", label: "YouTube" },
  { id: "instagram", label: "Instagram" },
  { id: "vision", label: "How I think" },
  { id: "open-source", label: "Insights" },
] as const;

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

export const buildKnowledge = (): string => {
  const shown = new Set<string>([...WORK.marketing, ...WORK.realEstate, WORK.spotlight]);

  const sections = [
    `# ${PROFILE.name}`,
    `${PROFILE.title} in ${PROFILE.city}. Active since ${PROFILE.careerStart.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: PROFILE.timeZone })}.`,
    `Headline: ${PROFILE.headline.join(" ")}`,
    PROFILE.tagline,
    PROFILE.intro,

    `## Contact`,
    list([
      `Email: ${PROFILE.email}`,
      ...SOCIALS.map((s) => `${s.label}: ${s.href}`),
      `Résumé (PDF): ${PROFILE.resume} on the site`,
      `The Contact section has a "Contact me" popup form (and Instagram has "Collab / DM") that sends inquiries directly to ${PROFILE.email}, plus a button to copy the address.`,
    ]),

    `## How he works (principles)`,
    list(PROFILE.principles.map((p) => `${p.title} ${p.note}`)),

    `## What he does (skills & services)`,
    ...SERVICES.map((s) => `### ${s.title}\n${s.blurb}\nFocus: ${s.stack.join(", ")}`),

    `## Experience`,
    ...experiences.map(
      (job) =>
        `### ${job.role} at ${job.company} (${job.period})\n${list(job.achievements)}\nFocus areas: ${job.technologies.join(", ")}`,
    ),

    `## Education & Focus`,
    `${PROFILE.education.title}, ${PROFILE.education.org} (${PROFILE.education.year}).`,

    `## Certifications`,
    `None are listed on the portfolio.`,

    `## Projects & Case Studies`,
    `Each highlight has its own story on the site.`,
    ...projects
      .filter((p) => shown.has(p.slug))
      .map((p) =>
        [
          `### ${p.title} (slug: ${p.slug}${p.category ? `, ${p.category}` : ""})`,
          p.origin ? `Context: ${p.origin}` : "Context: Content, digital marketing & real estate consulting",
          p.description,
          p.problem ? `Challenge: ${p.problem}.` : "",
          p.solution ? `Strategy: ${p.solution}.` : "",
          p.outcome ? `Outcome: ${p.outcome}.` : "",
          `Focus: ${p.tags.join(", ")}`,
          p.repo ? `Link: ${p.repo}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      ),

    `## YouTube Channel`,
    `${YOUTUBE_CHANNEL.name} (${YOUTUBE_CHANNEL.handle}) — ${YOUTUBE_CHANNEL.subscribers} subscribers, ${YOUTUBE_CHANNEL.totalVideos} videos. ${YOUTUBE_CHANNEL.bio} Channel link: ${YOUTUBE_CHANNEL.url}`,
    list(YOUTUBE_VIDEOS.map((v) => `${v.title} (${v.category}, ${v.views}): https://www.youtube.com/watch?v=${v.id}`)),

    `## Instagram`,
    `${INSTAGRAM_PROFILE.name} (${INSTAGRAM_PROFILE.handle}) in ${INSTAGRAM_PROFILE.location}. ${INSTAGRAM_PROFILE.bio} Profile link: ${INSTAGRAM_PROFILE.url}`,
    list(INSTAGRAM_HIGHLIGHTS.map((h) => `${h.label}: ${h.title} — ${h.summary}`)),

    `## Insights & Writing`,
    list(posts.map((post) => `${post.title} (${post.published}): ${post.takeaway} ${post.url}`)),

    `## Site sections you can link to`,
    list(CHAT_SECTIONS.map((s) => `[${s.label}](section:${s.id})`)),
  ];

  return sections.join("\n\n");
};
