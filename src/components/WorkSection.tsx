import { useCallback, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ArrowUpRight } from "lucide-react";
import { projectBySlug, WORK, type Project } from "@/data/projects";
import { PROFILE } from "@/data/profile";
import { ExternalLink } from "./ui/ExternalLink";
import { StackIntro } from "./ui/StackCard";
import { StoryDialog, WorkCard } from "./ui/WorkCard";
import { WorkScene } from "./ui/WorkScene";

/** Every project, in order: content & digital marketing, then real estate consulting, then spotlight */
const ORDER = [...WORK.marketing, ...WORK.realEstate, WORK.spotlight];
/** How the deck shares cards: related highlights sit on one card, in order */
const GROUPS = [
  ["performance-marketing-funnels", "web-design-conversion-pages"],
  ["gurugram-luxury-property-campaigns", "buyer-investment-advisory"],
  ["property-walkthrough-video-series", "personal-brand-storytelling"],
  ["local-seo-search-capture", "channel-partner-digital-desk"],
  ["short-form-video-growth"],
];

/**
 * (Selected work): a short header, then the WORK capsule that opens into a wall of letters,
 * with the highlights stacking up over it as a deck, related ones sharing a card.
 */
const WorkSection = () => {
  const reduceMotion = useReducedMotionConfig();
  const short = useMediaQuery("(max-height: 560px)");
  const [story, setStory] = useState<Project | null>(null);
  const closeStory = useCallback(() => setStory(null), []);
  const studies = ORDER.map(projectBySlug);
  const groups = GROUPS.map((slugs) => slugs.map(projectBySlug));

  return (
    <section id="work" className="theme-dark text-snow relative scroll-mt-16">
      <StackIntro
        label="My work"
        title={
          <>
            Content that connects,
            <br className="hidden md:block" /> campaigns &amp; real estate.
          </>
        }
      >
        <p>
          Selected highlights across content creation, digital marketing funnels, and Gurugram real estate consulting.{" "}
          <span className="text-snow">Built around real audience trust and clear conversion strategy.</span>
        </p>
        <ExternalLink
          href={PROFILE.links.instagram}
          className="mt-2 py-3 inline-flex items-center gap-1.5 t-figure text-xs uppercase tracking-[0.18em] text-snow/70 hover:text-snow transition-colors"
        >
          Follow on Instagram <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </ExternalLink>
      </StackIntro>

      {reduceMotion || short ? (
        <ol className="max-w-[1400px] mx-auto px-6 md:px-10 lg:px-12 pb-24 lg:pb-32 grid lg:grid-cols-2 gap-x-8 gap-y-12">
          {studies.map((study, i) => (
            <li key={study.slug} id={`case-${study.slug}`} className="scroll-mt-24">
              <WorkCard study={study} index={i} total={studies.length} inline />
            </li>
          ))}
        </ol>
      ) : (
        <WorkScene groups={groups} onOpen={setStory} />
      )}
      <StoryDialog study={story} onClose={closeStory} />
    </section>
  );
};

export default WorkSection;
