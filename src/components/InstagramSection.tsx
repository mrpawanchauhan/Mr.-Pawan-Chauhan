import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Instagram,
  MapPin,
  MessageSquare,
  Pause,
  Play,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { useInstagramContent } from "@/lib/siteContent";
import { ExternalLink, HoverArrow } from "./ui/ExternalLink";
import { EASE, reveal } from "@/lib/motion";
import { useMotionOff } from "@/lib/motionPreference";
import { openContactModal } from "@/lib/contact";

const AUTO_MS = 4500;

/**
 * Instagram showcase on a dark obsidian stage (bg-night):
 * open left-side creator identity & sliding highlight selector paired with an elevated
 * Story Deck (swipe, progress bars, pause control, floating heart cheer) on the right,
 * plus Follow and Collab/DM triggers.
 */
const InstagramSection = () => {
  const { profile, highlights, marqueeTopics } = useInstagramContent();
  const reduceMotion = useReducedMotionConfig();
  const motionOff = useMotionOff();
  const still = Boolean(reduceMotion || motionOff);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [cheers, setCheers] = useState<number[]>([]);

  const total = highlights.length || 1;
  const safeIndex = activeIndex < highlights.length ? activeIndex : 0;
  const active = highlights[safeIndex];
  const autoRunning = !still && !paused && !hoverPaused && highlights.length > 1;

  useEffect(() => {
    if (!autoRunning) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [autoRunning, total]);

  const goTo = (nextIdx: number) => {
    const normalized = ((nextIdx % total) + total) % total;
    if (normalized === activeIndex) return;
    setDirection(nextIdx > activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  const triggerCheer = () => {
    const token = Date.now() + Math.random();
    setCheers((prev) => [...prev.slice(-4), token]);
    window.setTimeout(() => {
      setCheers((prev) => prev.filter((item) => item !== token));
    }, 950);
  };

  return (
    <section
      id="instagram"
      className="theme-dark relative bg-night text-snow py-20 lg:py-28 px-6 md:px-10 lg:px-12 border-t border-snow/10 scroll-mt-16"
    >
      {/* Subtle dark architectural grid + ambient radial tint matching the dark portfolio stage */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none [background-image:linear-gradient(hsl(0_0%_100%/0.04)_1px,transparent_1px),linear-gradient(90deg,hsl(0_0%_100%/0.04)_1px,transparent_1px)] [background-size:28px_28px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(50%_55%_at_78%_48%,hsl(330_75%_52%/0.11),transparent_70%)]"
      />

      <div className="relative max-w-[1400px] mx-auto">
        {/* Top editorial header */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
          <div>
            <motion.p
              {...reveal()}
              className="flex items-center gap-2 font-mono text-[12px] md:text-[13px] uppercase tracking-[0.18em] text-[#ff8ac2] mb-4"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" /> Instagram
            </motion.p>
            <motion.h2 {...reveal(0.05)} className="t-statement text-[clamp(2.4rem,6vw,6rem)] leading-[1.02] text-snow">
              Follow the journey.
            </motion.h2>
          </div>

          <ExternalLink
            href={profile.url}
            data-magnetic
            className="group/follow relative inline-flex items-center gap-2.5 rounded-pill p-[2px] bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] shadow-[0_14px_34px_-12px_rgba(221,42,123,0.55)] transition-transform duration-base ease-out hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2 rounded-pill bg-night text-snow px-6 h-11 font-body text-[13px] font-medium uppercase tracking-[0.02em] group-hover/follow:bg-transparent group-hover/follow:text-white transition-colors duration-fast">
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Follow {profile.handle}
              <HoverArrow />
            </span>
          </ExternalLink>
        </div>

        {/* Asymmetric Dark Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Open Creator Profile & Sliding Highlight Tabs */}
          <motion.div {...reveal(0.08)} className="lg:col-span-5 flex flex-col">
            {/* Creator avatar lockup with spinning gradient story ring */}
            <div className="flex items-center gap-5">
              <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24">
                <span
                  aria-hidden="true"
                  className="ig-ring-spin absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#f58529,#dd2a7b,#8134af,#515bd4,#34d399,#f58529)] p-[3px]"
                />
                <span aria-hidden="true" className="absolute inset-[3px] rounded-full bg-night" />
                <img
                  src={`${import.meta.env.BASE_URL}${profile.avatar}`}
                  alt={profile.name}
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-[calc(100%-12px)] h-[calc(100%-12px)] m-[6px] rounded-full object-cover object-top"
                />
                <span
                  aria-hidden="true"
                  className="absolute z-20 -bottom-0.5 -right-0.5 grid place-items-center w-7 h-7 rounded-full bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white ring-2 ring-night"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="t-heading text-2xl sm:text-3xl text-snow">{profile.name}</h3>
                  <span className="inline-flex items-center gap-1.5 rounded-pill border border-snow/15 bg-tile px-3 py-0.5 t-figure text-xs text-snow">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    {profile.handle}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-snow/65">{profile.role}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 t-figure text-xs text-emerald-300">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {profile.location}
                  </span>
                  {profile.followers && (
                    <span className="inline-flex items-center gap-1.5 text-snow/85">
                      <Users className="w-3.5 h-3.5 text-[#ff8ac2]" aria-hidden="true" />
                      <strong>{profile.followers}</strong> followers
                    </span>
                  )}
                  {profile.totalViews && (
                    <span className="inline-flex items-center gap-1.5 text-snow/85">
                      <Eye className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                      <strong>{profile.totalViews}</strong> views
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-6 t-body text-[15px] sm:text-[16px] leading-relaxed text-snow/75">{profile.bio}</p>

            {/* Interactive Highlight Tabs with Sliding White Pill */}
            <div className="mt-7" role="group" aria-label="Instagram story highlights">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-snow/55 mb-3">
                Explore Themes · Tap to preview
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {highlights.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-pressed={isActive}
                      className={`relative text-left rounded-xl border px-3.5 py-3 transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        isActive
                          ? "border-snow text-night"
                          : "border-snow/15 bg-tile/70 text-snow/75 hover:border-snow/40 hover:text-snow"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={still ? undefined : "ig-pillar-pill"}
                          transition={{ duration: 0.32, ease: EASE }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[11px] bg-snow"
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] tracking-[0.06em] font-semibold">
                          0{idx + 1} {item.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`w-2 h-2 rounded-full bg-gradient-to-r ${item.accent} ${
                            isActive ? "opacity-100 scale-110" : "opacity-60"
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Follow + Collab/DM Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ExternalLink
                href={profile.url}
                data-magnetic
                className="group relative flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 rounded-pill px-6 h-12 font-body text-[13px] font-semibold uppercase tracking-[0.04em] text-white bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] shadow-[0_14px_30px_-10px_rgba(221,42,123,0.6)] transition-transform duration-base ease-out hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Follow on Instagram
                <HoverArrow />
              </ExternalLink>

              <button
                type="button"
                aria-haspopup="dialog"
                onPointerEnter={() => void import("./ui/ContactDialog")}
                onClick={() => openContactModal({ source: "instagram-collab", topic: "Brand Collaboration" })}
                className="inline-flex items-center justify-center gap-2 rounded-pill border border-snow/25 bg-tile px-5 h-12 font-body text-[13px] font-semibold uppercase tracking-[0.04em] text-snow hover:bg-snow hover:text-night hover:border-snow transition-colors duration-fast"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                Collab / DM
              </button>
            </div>
          </motion.div>

          {/* Right Column: Elevated Story Deck */}
          <motion.div
            {...reveal(0.12)}
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onFocusCapture={() => setHoverPaused(true)}
            onBlurCapture={() => setHoverPaused(false)}
            className="relative lg:col-span-7"
          >
            {/* Ambient soft color glow behind the showcase card */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-3 rounded-[34px] bg-gradient-to-tr ${active.accent} opacity-20 blur-2xl transition-all duration-500`}
            />

            <div className="relative flex flex-col justify-between rounded-[28px] border border-snow/15 bg-tile text-snow p-6 sm:p-8 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]">
              {/* Top Story Progress Bars & Playback Controls */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex-1 grid grid-cols-4 gap-2" aria-label="Story progress">
                  {highlights.map((item, idx) => {
                    const isPast = idx < safeIndex;
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goTo(idx)}
                        aria-label={`Show ${item.label} highlight`}
                        className="group relative py-2 -my-2 focus-visible:outline-2 focus-visible:outline-emerald-400 rounded-sm"
                      >
                        <span className="block h-1 w-full rounded-full bg-snow/15 overflow-hidden">
                          {isPast ? (
                            <span className="block h-full w-full bg-snow" />
                          ) : isCurrent ? (
                            still || paused || hoverPaused ? (
                              <span className={`block h-full w-full bg-gradient-to-r ${item.accent}`} />
                            ) : (
                              <motion.span
                                key={`${safeIndex}-${paused}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
                                style={{ transformOrigin: "left center" }}
                                className={`block h-full w-full bg-gradient-to-r ${item.accent}`}
                              />
                            )
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Play story rotation" : "Pause story rotation"}
                    className="grid place-items-center w-9 h-9 rounded-full border border-snow/20 text-snow/80 hover:border-snow/60 hover:text-snow transition-colors duration-fast"
                  >
                    {paused ? (
                      <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex - 1)}
                    aria-label="Previous highlight"
                    className="grid place-items-center w-9 h-9 rounded-full border border-snow/20 text-snow/80 hover:border-snow/60 hover:text-snow transition-colors duration-fast"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex + 1)}
                    aria-label="Next highlight"
                    className="grid place-items-center w-9 h-9 rounded-full border border-snow/20 text-snow/80 hover:border-snow/60 hover:text-snow transition-colors duration-fast"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Layered Animated Story Card Deck */}
              <div className="relative flex-1 flex items-center py-2">
                <div
                  aria-hidden="true"
                  className="hidden sm:block pointer-events-none absolute inset-x-4 top-4 bottom-0 rounded-2xl border border-snow/10 bg-night/60 rotate-1 translate-y-2"
                />
                <div
                  aria-hidden="true"
                  className="hidden sm:block pointer-events-none absolute inset-x-2 top-2 bottom-1 rounded-2xl border border-snow/15 bg-night/80 -rotate-1 translate-y-1"
                />

                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.div
                    key={active.id}
                    custom={direction}
                    drag={still ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -50) goTo(activeIndex + 1);
                      else if (info.offset.x > 50) goTo(activeIndex - 1);
                    }}
                    initial={
                      still ? { opacity: 0 } : { opacity: 0, x: direction * 28, rotate: direction * 1.5, scale: 0.98 }
                    }
                    animate={still ? { opacity: 1 } : { opacity: 1, x: 0, rotate: 0, scale: 1 }}
                    exit={
                      still ? { opacity: 0 } : { opacity: 0, x: direction * -28, rotate: direction * -1.5, scale: 0.98 }
                    }
                    transition={{ duration: 0.28, ease: EASE }}
                    className="relative w-full rounded-2xl border border-snow/15 bg-night p-6 sm:p-8 flex flex-col justify-between min-h-[300px] sm:min-h-[320px] cursor-grab active:cursor-grabbing"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-1 w-20 rounded-full bg-gradient-to-r ${active.accent} mb-6`}
                    />

                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-300 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        {active.eyebrow}
                      </p>
                      <h3 className="mt-4 t-heading text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.06] text-snow break-words">
                        {active.title}
                      </h3>
                      <p className="mt-4 t-body text-[15px] md:text-[16px] leading-relaxed text-snow/75 max-w-xl">
                        {active.summary}
                      </p>
                    </div>

                    <div className="mt-8 pt-5 border-t border-snow/10 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-2">
                        {active.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-pill border border-snow/15 bg-tile px-3 py-1 t-figure text-xs text-snow/80"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 ml-auto">
                        {/* Interactive floating heart reaction */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={triggerCheer}
                            aria-label="Send appreciation"
                            className="grid place-items-center w-10 h-10 rounded-full border border-snow/20 bg-tile text-[#ff8ac2] hover:border-[#dd2a7b] hover:bg-[#dd2a7b]/15 transition-colors duration-fast active:scale-90"
                          >
                            <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                          </button>
                          <AnimatePresence>
                            {!still &&
                              cheers.map((id, i) => (
                                <motion.span
                                  key={id}
                                  aria-hidden="true"
                                  initial={{ opacity: 0.95, y: 0, x: 0, scale: 0.7 }}
                                  animate={{
                                    opacity: 0,
                                    y: -52 - (i % 2) * 14,
                                    x: (i % 2 === 0 ? -1 : 1) * (8 + i * 3),
                                    scale: 1.2,
                                  }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.85, ease: EASE }}
                                  className="pointer-events-none absolute left-2.5 top-1 text-[#ff6ea9]"
                                >
                                  <Heart className="w-4 h-4 fill-current" />
                                </motion.span>
                              ))}
                          </AnimatePresence>
                        </div>

                        <ExternalLink
                          href={profile.url}
                          className="group inline-flex items-center gap-1.5 rounded-pill border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 t-figure text-xs text-emerald-300 hover:bg-emerald-400 hover:text-night transition-colors duration-fast"
                        >
                          Follow &amp; Explore
                          <HoverArrow />
                        </ExternalLink>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Deck Footer */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 t-figure text-xs text-muted">
                <span>{still ? "Use controls above to switch highlights" : "Swipe card or tap themes to explore"}</span>
                <span>
                  0{safeIndex + 1} / 0{total} · {PROFILE.first} on Instagram
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Kinetic Topic Marquee Ribbon */}
        <div
          aria-label="Instagram content themes"
          className="mt-10 rounded-pill border border-snow/10 bg-tile/75 py-3 px-4 overflow-x-clip"
        >
          {still ? (
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.16em] text-snow/75">
              {marqueeTopics.map((topic) => (
                <li key={topic} className="inline-flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff6ea9]" aria-hidden="true" />
                  {topic}
                </li>
              ))}
            </ul>
          ) : (
            <div className="group/marquee flex w-max ig-marquee">
              {[0, 1].map((dup) => (
                <ul
                  key={dup}
                  aria-hidden={dup === 1 || undefined}
                  className="flex shrink-0 items-center gap-8 pr-8 font-mono text-xs uppercase tracking-[0.16em] text-snow/75"
                >
                  {marqueeTopics.map((topic) => (
                    <li key={`${dup}-${topic}`} className="inline-flex items-center gap-3 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ff6ea9]" aria-hidden="true" />
                      {topic}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default InstagramSection;
