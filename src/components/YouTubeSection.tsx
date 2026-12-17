import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, Play, Users, Video, Youtube } from "lucide-react";
import { type VideoCategory } from "@/data/youtube";
import { useYouTubeContent } from "@/lib/siteContent";
import { ExternalLink, HoverArrow } from "./ui/ExternalLink";
import { PillLink } from "./ui/Pill";
import { reveal } from "@/lib/motion";

const CATEGORIES: readonly ("All" | VideoCategory)[] = ["All", "Knowledge & History", "Creative & Vlogs"];

/**
 * YouTube showcase placed between FocusSection and InstagramSection on the shared pale grid:
 * dark channel profile card (avatar, handle, verified stats, subscribe CTA) and filterable
 * video cards linking directly to YouTube for channel reach.
 */
const YouTubeSection = () => {
  const { channel, videos: allVideos } = useYouTubeContent();
  const [filter, setFilter] = useState<"All" | VideoCategory>("All");
  const videos = filter === "All" ? allVideos : allVideos.filter((v) => v.category === filter);

  return (
    <section id="youtube" className="relative bg-pale text-night py-20 lg:py-28 px-6 md:px-10 lg:px-12 scroll-mt-16">
      {/* Matches FocusSection's faint grid so this section flows directly into AboutSection below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none [background-image:linear-gradient(hsl(var(--pale-grid)/0.07)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--pale-grid)/0.07)_1px,transparent_1px)] [background-size:28px_28px]"
      />
      <div className="relative max-w-[1400px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-12">
          <div>
            <motion.p
              {...reveal()}
              className="flex items-center gap-2 font-mono text-[12px] md:text-[13px] uppercase tracking-[0.18em] text-[hsl(160_45%_26%)] mb-4"
            >
              <Youtube className="w-4 h-4" aria-hidden="true" /> YouTube Channel
            </motion.p>
            <motion.h2
              {...reveal(0.05)}
              className="t-statement text-[clamp(2.4rem,6vw,6rem)] leading-[1.02] text-night"
            >
              Watch on YouTube.
            </motion.h2>
          </div>
          <PillLink tone="dark" href={channel.subscribeUrl} target="_blank" rel="noopener noreferrer">
            Subscribe {channel.handle}
          </PillLink>
        </div>

        {/* Channel profile showcase */}
        <motion.div
          {...reveal(0.08)}
          className="rounded-2xl border border-night/15 bg-night text-snow p-6 md:p-9 mb-10 md:mb-12 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 min-w-0">
              <div className="relative shrink-0 w-20 h-20 md:w-24 md:h-24">
                <img
                  src={`${import.meta.env.BASE_URL}${channel.avatar}`}
                  alt={channel.name}
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border border-emerald-400/40"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 grid place-items-center w-7 h-7 rounded-full bg-red-600 text-white ring-2 ring-night"
                >
                  <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" />
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="t-heading text-2xl md:text-3xl text-snow">{channel.name}</h3>
                  <span className="rounded-pill border border-emerald-400/40 bg-emerald-400/10 px-3 py-0.5 t-figure text-xs text-emerald-300">
                    {channel.handle}
                  </span>
                </div>
                <p className="mt-2.5 t-body text-[15px] md:text-[16px] text-snow/75 max-w-2xl">{channel.bio}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 t-figure text-[13px] text-snow/80">
                  <span className="inline-flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                    <strong className="text-snow">{channel.subscribers}</strong> subscribers
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Video className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                    <strong className="text-snow">{channel.totalVideos}</strong> videos
                  </span>
                  {channel.totalViews && (
                    <span className="inline-flex items-center gap-2">
                      <Eye className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                      <strong className="text-snow">{channel.totalViews}</strong>
                    </span>
                  )}
                  <span className="text-muted">{channel.location}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ExternalLink
                href={channel.subscribeUrl}
                data-magnetic
                className="group/pill inline-flex items-center justify-center gap-2 rounded-pill font-body font-medium uppercase tracking-[0.02em] whitespace-nowrap select-none h-11 px-6 text-[13px] bg-red-600 text-white hover:bg-red-500 transition-[background-color,transform] duration-base ease-out active:scale-[0.98]"
              >
                Subscribe
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-base ease-out group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5"
                  aria-hidden="true"
                />
              </ExternalLink>
              <PillLink
                tone="outline"
                href={channel.videosUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border-snow/25 text-snow hover:border-snow/60"
              >
                All {channel.totalVideos} videos
              </PillLink>
            </div>
          </div>
        </motion.div>

        {/* Category filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter YouTube videos">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  aria-pressed={active}
                  className={`rounded-pill px-4 py-2 text-[13px] font-medium transition-colors duration-fast ${
                    active
                      ? "bg-night text-snow"
                      : "border border-night/25 text-night/80 hover:border-night/60 hover:text-night"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <ExternalLink
            href={channel.url}
            className="inline-flex items-center gap-1.5 t-figure text-xs uppercase tracking-[0.16em] text-night/75 hover:text-night transition-colors"
          >
            Open channel <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </ExternalLink>
        </div>

        {/* Videos grid: 2 columns on mobile & small screens, 3 on desktop */}
        <ol className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {videos.map((video) => (
            <li key={video.id} className="min-w-0">
              <ExternalLink
                href={`https://www.youtube.com/watch?v=${video.id}`}
                className="group flex flex-col h-full rounded-xl border border-night/15 bg-night text-snow shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)] hover:border-emerald-500/60 transition-colors duration-fast"
              >
                <div className="relative aspect-video rounded-t-xl overflow-hidden bg-black">
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`}
                    alt={video.title}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <span className="absolute left-2 top-2 sm:left-3 sm:top-3 rounded-pill bg-night/85 border border-snow/15 px-2 py-0.5 sm:px-2.5 sm:py-1 t-figure text-[9px] sm:text-[11px] text-emerald-300">
                    {video.tag}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-night/85 border border-snow/25 text-snow group-hover:bg-red-600 group-hover:border-red-500 group-hover:scale-110 transition-all duration-fast"
                  >
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current translate-x-[1px]" />
                  </span>
                </div>

                <div className="flex flex-col flex-1 p-3 sm:p-5">
                  <h3 className="t-heading text-sm sm:text-lg md:text-xl leading-snug text-snow group-hover:text-emerald-300 transition-colors line-clamp-2 break-words">
                    {video.title}
                  </h3>
                  <div className="mt-auto pt-2.5 sm:pt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 t-figure text-[10px] sm:text-xs text-muted">
                    <span>
                      {video.views}
                      <span className="hidden sm:inline"> · {video.published}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-snow/80 group-hover:text-emerald-300">
                      Watch <HoverArrow accent />
                    </span>
                  </div>
                </div>
              </ExternalLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default YouTubeSection;
