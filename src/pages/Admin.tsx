import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Instagram,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Youtube,
} from "lucide-react";
import SEO from "@/components/SEO";
import {
  ADMIN_RECOVERY_EMAIL,
  isAdminAuthenticated,
  resetPasswordWithOtp,
  sendAdminPasswordResetOtp,
  setAdminSession,
  verifyAdminCredentials,
} from "@/lib/adminAuth";
import {
  extractYouTubeId,
  loadSiteContent,
  resetSiteContent,
  saveSiteContent,
  type SiteContentState,
} from "@/lib/siteContent";
import type { VideoCategory } from "@/data/youtube";
import { MetaLeadsTab } from "@/components/admin/MetaLeadsTab";

type AuthView = "login" | "forgot-email" | "forgot-otp";
type EditorTab = "youtube" | "instagram" | "leads";

const ACCENT_PRESETS = [
  { label: "Instagram Sunset", value: "from-[#f58529] via-[#dd2a7b] to-[#8134af]" },
  { label: "Emerald Mix", value: "from-emerald-400 via-[#dd2a7b] to-[#515bd4]" },
  { label: "Magenta Violet", value: "from-[#dd2a7b] via-[#8134af] to-emerald-400" },
  { label: "Twilight Blue", value: "from-[#515bd4] via-[#8134af] to-[#f58529]" },
] as const;

const inputClass =
  "w-full rounded-xl border border-snow/15 bg-night px-3.5 py-2.5 text-[15px] font-body text-snow placeholder:text-snow/35 focus-visible:outline-none focus-visible:border-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/30";
const labelClass = "block font-mono text-[11px] uppercase tracking-[0.15em] text-snow/75 mb-1.5";

/**
 * Password-protected Admin Panel (/#/admin) for updating YouTube & Instagram sections:
 * supports login with IMS9643, email OTP password reset to rockpawanchauhan@gmail.com,
 * and live CRUD for channel stats, video links, views, subscribers, Instagram highlights, and themes.
 */
const Admin = () => {
  const [authed, setAuthed] = useState(() => isAdminAuthenticated());
  const [authView, setAuthView] = useState<AuthView>("login");

  // Login state
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Forgot password OTP state
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // CMS Editor state
  const [tab, setTab] = useState<EditorTab>("youtube");
  const [draft, setDraft] = useState<SiteContentState>(() => loadSiteContent());
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthStatus(null);
    setAuthBusy(true);
    try {
      const valid = await verifyAdminCredentials(userId, password);
      if (!valid) {
        setAuthError("Invalid User ID or Password.");
        return;
      }
      setAdminSession(true);
      setAuthed(true);
      setDraft(loadSiteContent());
      setPassword("");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthStatus(null);
    setAuthBusy(true);
    try {
      const res = await sendAdminPasswordResetOtp(recoveryEmail);
      if (!res.ok) {
        setAuthError(res.message);
        return;
      }
      setAuthStatus(`6-digit OTP sent to ${ADMIN_RECOVERY_EMAIL}. Check your inbox and enter it below.`);
      setAuthView("forgot-otp");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtpAndReset = async (e: FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthStatus(null);
    if (newPassword !== confirmPassword) {
      setAuthError("New password and confirm password do not match.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await resetPasswordWithOtp(otpCode, newPassword);
      if (!res.ok) {
        setAuthError(res.message);
        return;
      }
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
      setAuthView("login");
      setAuthStatus("Password updated! Sign in with your User ID and new password.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setAdminSession(false);
    setAuthed(false);
    setSaveNotice(null);
  };

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveNotice(null);
    try {
      const normalized: SiteContentState = {
        youtube: {
          channel: { ...draft.youtube.channel },
          videos: draft.youtube.videos.map((v) => ({
            ...v,
            id: extractYouTubeId(v.id),
          })),
        },
        instagram: {
          profile: { ...draft.instagram.profile },
          highlights: draft.instagram.highlights.map((h) => ({ ...h, tags: [...h.tags] })),
          marqueeTopics: draft.instagram.marqueeTopics.map((t) => t.trim()).filter(Boolean),
        },
      };
      const res = await saveSiteContent(normalized);
      setDraft(normalized);
      setSaveNotice({
        type: "ok",
        text: res.savedToDisk
          ? "Saved! Changes are live on the site and written to source data files."
          : "Saved! Changes are live in this browser.",
      });
    } catch {
      setSaveNotice({ type: "err", text: "Failed to save changes. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setSaveNotice(null);
    try {
      await resetSiteContent();
      setDraft(loadSiteContent());
      setSaveNotice({ type: "ok", text: "Restored default YouTube & Instagram sections." });
    } finally {
      setSaving(false);
    }
  };

  const moveVideo = (index: number, delta: -1 | 1) => {
    const next = [...draft.youtube.videos];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setDraft((prev) => ({ ...prev, youtube: { ...prev.youtube, videos: next } }));
  };

  const addVideo = () => {
    setDraft((prev) => ({
      ...prev,
      youtube: {
        ...prev.youtube,
        videos: [
          {
            id: "",
            title: "New YouTube Video",
            published: "Nov 2026",
            views: "0 views",
            category: "Knowledge & History",
            tag: "Knowledge",
          },
          ...prev.youtube.videos,
        ],
      },
    }));
  };

  const addHighlight = () => {
    const idx = draft.instagram.highlights.length + 1;
    setDraft((prev) => ({
      ...prev,
      instagram: {
        ...prev.instagram,
        highlights: [
          ...prev.instagram.highlights,
          {
            id: `highlight-${Date.now()}`,
            label: "New Topic",
            eyebrow: `0${idx} / New Highlight`,
            title: "Share a fresh story headline.",
            summary: "Describe what followers discover in this highlight.",
            tags: ["#Creator", "#Reels"],
            accent: ACCENT_PRESETS[0].value,
          },
        ],
      },
    }));
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="theme-dark min-h-screen bg-night text-snow pt-24 pb-20 px-5 sm:px-8"
    >
      <SEO title="Admin Panel" description="Portfolio content manager for YouTube and Instagram sections." />

      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-snow/70 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to portfolio
          </Link>

          {authed && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Signed in
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-pill border border-snow/20 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-snow/80 hover:border-snow/60 hover:text-snow transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>

        {!authed ? (
          <section
            aria-labelledby="admin-login-title"
            className="max-w-md mx-auto rounded-2xl border border-snow/15 bg-tile p-6 sm:p-8 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.8)]"
          >
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-emerald-300">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Portfolio Admin
            </p>
            <h1 id="admin-login-title" className="mt-2 t-heading text-3xl sm:text-4xl text-snow">
              {authView === "login"
                ? "Admin Sign In"
                : authView === "forgot-email"
                  ? "Forgot Password"
                  : "Verify Email OTP"}
            </h1>

            {authStatus && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-200 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300 mt-0.5" aria-hidden="true" />
                <span>{authStatus}</span>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            {authView === "login" && (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-user-id" className={labelClass}>
                    User ID
                  </label>
                  <input
                    id="admin-user-id"
                    type="text"
                    required
                    autoFocus
                    autoComplete="username"
                    placeholder="Enter User ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="admin-password"
                      className="font-mono text-[11px] uppercase tracking-[0.15em] text-snow/75"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null);
                        setAuthStatus(null);
                        setAuthView("forgot-email");
                      }}
                      className="font-mono text-[11px] text-emerald-300 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-snow/55 hover:text-snow"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-pill bg-snow text-night h-12 font-body text-xs font-semibold uppercase tracking-[0.08em] hover:bg-emerald-400 transition-colors disabled:opacity-60"
                >
                  {authBusy ? "Checking..." : "Sign In"}
                </button>
              </form>
            )}

            {authView === "forgot-email" && (
              <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
                <p className="text-sm text-snow/70">
                  Enter your registered email ID to receive a 6-digit password reset OTP.
                </p>
                <div>
                  <label htmlFor="admin-recovery-email" className={labelClass}>
                    Registered Email ID
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-snow/40" />
                    <input
                      id="admin-recovery-email"
                      type="email"
                      required
                      autoFocus
                      placeholder="Enter registered Gmail address"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthStatus(null);
                      setAuthView("login");
                    }}
                    className="rounded-pill border border-snow/20 px-5 h-11 text-xs font-medium uppercase tracking-[0.06em] text-snow/80 hover:border-snow/60"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="flex-1 rounded-pill bg-snow text-night h-11 text-xs font-semibold uppercase tracking-[0.06em] hover:bg-emerald-400 transition-colors disabled:opacity-60"
                  >
                    {authBusy ? "Sending OTP..." : "Send OTP"}
                  </button>
                </div>
              </form>
            )}

            {authView === "forgot-otp" && (
              <form onSubmit={handleVerifyOtpAndReset} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-otp" className={labelClass}>
                    6-Digit Email OTP
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-snow/40" />
                    <input
                      id="admin-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      placeholder="6-digit OTP"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className={`${inputClass} pl-10 font-mono tracking-[0.2em]`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-new-password" className={labelClass}>
                    New Password
                  </label>
                  <input
                    id="admin-new-password"
                    type="password"
                    required
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="admin-confirm-password" className={labelClass}>
                    Confirm New Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    minLength={8}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthView("forgot-email");
                    }}
                    className="rounded-pill border border-snow/20 px-5 h-11 text-xs font-medium uppercase tracking-[0.06em] text-snow/80 hover:border-snow/60"
                  >
                    Resend OTP
                  </button>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="flex-1 rounded-pill bg-emerald-400 text-night h-11 text-xs font-semibold uppercase tracking-[0.06em] hover:bg-emerald-300 transition-colors disabled:opacity-60"
                  >
                    {authBusy ? "Updating..." : "Reset Password"}
                  </button>
                </div>
              </form>
            )}
          </section>
        ) : (
          <form onSubmit={handleSaveAll} className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-snow/10 pb-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-emerald-300">Content Control</p>
                <h1 className="mt-2 t-heading text-4xl sm:text-5xl text-snow">YouTube &amp; Instagram Manager</h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {tab !== "leads" && (
                  <>
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-pill border border-snow/20 px-4 h-11 font-mono text-xs uppercase tracking-[0.08em] text-snow/75 hover:border-snow/60 hover:text-snow transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Reset Defaults
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-pill bg-emerald-400 text-night px-6 h-11 font-body text-xs font-semibold uppercase tracking-[0.06em] hover:bg-emerald-300 transition-colors disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      {saving ? "Saving..." : "Save & Apply"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {saveNotice && (
              <div
                role={saveNotice.type === "err" ? "alert" : "status"}
                className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
                  saveNotice.type === "ok"
                    ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                    : "border-red-400/40 bg-red-500/10 text-red-200"
                }`}
              >
                {saveNotice.type === "ok" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
                )}
                <span>{saveNotice.text}</span>
              </div>
            )}

            {/* Section Tabs */}
            <div className="flex gap-2" role="tablist" aria-label="Manage sections">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "youtube"}
                onClick={() => setTab("youtube")}
                className={`inline-flex items-center gap-2 rounded-pill px-5 h-11 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                  tab === "youtube"
                    ? "bg-snow text-night font-semibold"
                    : "border border-snow/15 bg-tile text-snow/75 hover:text-snow"
                }`}
              >
                <Youtube className="w-4 h-4 text-red-500" aria-hidden="true" />
                YouTube Section
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "instagram"}
                onClick={() => setTab("instagram")}
                className={`inline-flex items-center gap-2 rounded-pill px-5 h-11 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                  tab === "instagram"
                    ? "bg-snow text-night font-semibold"
                    : "border border-snow/15 bg-tile text-snow/75 hover:text-snow"
                }`}
              >
                <Instagram className="w-4 h-4 text-[#dd2a7b]" aria-hidden="true" />
                Instagram Section
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "leads"}
                onClick={() => setTab("leads")}
                className={`inline-flex items-center gap-2 rounded-pill px-5 h-11 font-mono text-xs uppercase tracking-[0.12em] transition-colors ${
                  tab === "leads"
                    ? "bg-snow text-night font-semibold"
                    : "border border-snow/15 bg-tile text-snow/75 hover:text-snow"
                }`}
              >
                <Megaphone className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Meta Leads
              </button>
            </div>

            {tab === "leads" ? (
              <MetaLeadsTab />
            ) : tab === "youtube" ? (
              <div className="space-y-8">
                {/* YouTube Channel Details & Metrics */}
                <section className="rounded-2xl border border-snow/15 bg-tile p-6 space-y-5">
                  <h2 className="t-heading text-2xl text-snow">Channel Stats &amp; Profile</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="yt-subscribers" className={labelClass}>
                        Subscribers
                      </label>
                      <input
                        id="yt-subscribers"
                        type="text"
                        value={draft.youtube.channel.subscribers}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, subscribers: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="yt-total-videos" className={labelClass}>
                        Total Videos
                      </label>
                      <input
                        id="yt-total-videos"
                        type="text"
                        value={draft.youtube.channel.totalVideos}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, totalVideos: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="yt-total-views" className={labelClass}>
                        Total Views (Optional)
                      </label>
                      <input
                        id="yt-total-views"
                        type="text"
                        placeholder="e.g. 250K+ views"
                        value={draft.youtube.channel.totalViews ?? ""}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, totalViews: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="yt-name" className={labelClass}>
                        Channel Name
                      </label>
                      <input
                        id="yt-name"
                        type="text"
                        value={draft.youtube.channel.name}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, name: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="yt-handle" className={labelClass}>
                        Handle
                      </label>
                      <input
                        id="yt-handle"
                        type="text"
                        value={draft.youtube.channel.handle}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, handle: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="yt-url" className={labelClass}>
                        Channel URL
                      </label>
                      <input
                        id="yt-url"
                        type="url"
                        value={draft.youtube.channel.url}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, url: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="yt-sub-url" className={labelClass}>
                        Subscribe Link
                      </label>
                      <input
                        id="yt-sub-url"
                        type="url"
                        value={draft.youtube.channel.subscribeUrl}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            youtube: { ...p.youtube, channel: { ...p.youtube.channel, subscribeUrl: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="yt-bio" className={labelClass}>
                      Channel Bio
                    </label>
                    <textarea
                      id="yt-bio"
                      rows={2}
                      value={draft.youtube.channel.bio}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          youtube: { ...p.youtube, channel: { ...p.youtube.channel, bio: e.target.value } },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </section>

                {/* YouTube Videos Manager */}
                <section className="rounded-2xl border border-snow/15 bg-tile p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="t-heading text-2xl text-snow">Featured YouTube Videos</h2>
                      <p className="text-xs text-snow/60 mt-1">
                        Paste any YouTube URL (watch, shorts, or youtu.be) or 11-character video ID.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addVideo}
                      className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-400/50 bg-emerald-400/15 px-4 h-10 font-mono text-xs uppercase text-emerald-300 hover:bg-emerald-400 hover:text-night transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" /> Add Video
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.youtube.videos.map((video, idx) => {
                      const cleanId = extractYouTubeId(video.id);
                      const hasThumb = /^[a-zA-Z0-9_-]{11}$/.test(cleanId);
                      return (
                        <div
                          key={`${idx}-${video.id}`}
                          className="rounded-xl border border-snow/10 bg-night/70 p-4 grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4"
                        >
                          <div className="space-y-2">
                            <div className="aspect-video rounded-lg bg-black border border-snow/10 overflow-hidden flex items-center justify-center text-xs text-snow/40">
                              {hasThumb ? (
                                <img
                                  src={`https://i.ytimg.com/vi/${cleanId}/maxresdefault.jpg`}
                                  alt={video.title || "Thumbnail preview"}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                "Enter link or ID"
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() => moveVideo(idx, -1)}
                                disabled={idx === 0}
                                aria-label="Move video up"
                                className="p-2 rounded-lg border border-snow/15 text-snow/70 hover:text-snow disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveVideo(idx, 1)}
                                disabled={idx === draft.youtube.videos.length - 1}
                                aria-label="Move video down"
                                className="p-2 rounded-lg border border-snow/15 text-snow/70 hover:text-snow disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    youtube: {
                                      ...p.youtube,
                                      videos: p.youtube.videos.filter((_, i) => i !== idx),
                                    },
                                  }))
                                }
                                aria-label="Remove video"
                                className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-400/30 text-xs text-red-300 hover:bg-red-500/15"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className={labelClass}>YouTube Link or Video ID</label>
                              <input
                                type="text"
                                placeholder="https://www.youtube.com/watch?v=..."
                                value={video.id}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  const next = [...draft.youtube.videos];
                                  next[idx] = { ...next[idx], id: extractYouTubeId(raw) };
                                  setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                }}
                                className={`${inputClass} font-mono text-xs`}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Views</label>
                              <input
                                type="text"
                                placeholder="e.g. 2.5K views"
                                value={video.views}
                                onChange={(e) => {
                                  const next = [...draft.youtube.videos];
                                  next[idx] = { ...next[idx], views: e.target.value };
                                  setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                }}
                                className={inputClass}
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelClass}>Video Title</label>
                              <input
                                type="text"
                                value={video.title}
                                onChange={(e) => {
                                  const next = [...draft.youtube.videos];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                }}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Category</label>
                              <select
                                value={video.category}
                                onChange={(e) => {
                                  const next = [...draft.youtube.videos];
                                  next[idx] = { ...next[idx], category: e.target.value as VideoCategory };
                                  setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                }}
                                className={inputClass}
                              >
                                <option value="Knowledge & History">Knowledge &amp; History</option>
                                <option value="Creative & Vlogs">Creative &amp; Vlogs</option>
                              </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className={labelClass}>Tag</label>
                                <input
                                  type="text"
                                  value={video.tag}
                                  onChange={(e) => {
                                    const next = [...draft.youtube.videos];
                                    next[idx] = { ...next[idx], tag: e.target.value };
                                    setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                  }}
                                  className={inputClass}
                                />
                              </div>
                              <div>
                                <label className={labelClass}>Published</label>
                                <input
                                  type="text"
                                  value={video.published}
                                  onChange={(e) => {
                                    const next = [...draft.youtube.videos];
                                    next[idx] = { ...next[idx], published: e.target.value };
                                    setDraft((p) => ({ ...p, youtube: { ...p.youtube, videos: next } }));
                                  }}
                                  className={inputClass}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Instagram Profile & Metrics */}
                <section className="rounded-2xl border border-snow/15 bg-tile p-6 space-y-5">
                  <h2 className="t-heading text-2xl text-snow">Instagram Profile &amp; Stats</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="ig-handle" className={labelClass}>
                        Handle
                      </label>
                      <input
                        id="ig-handle"
                        type="text"
                        value={draft.instagram.profile.handle}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            instagram: {
                              ...p.instagram,
                              profile: { ...p.instagram.profile, handle: e.target.value },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="ig-followers" className={labelClass}>
                        Followers (Optional)
                      </label>
                      <input
                        id="ig-followers"
                        type="text"
                        placeholder="e.g. 12.5K"
                        value={draft.instagram.profile.followers ?? ""}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            instagram: {
                              ...p.instagram,
                              profile: { ...p.instagram.profile, followers: e.target.value },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="ig-views" className={labelClass}>
                        Total Views (Optional)
                      </label>
                      <input
                        id="ig-views"
                        type="text"
                        placeholder="e.g. 500K+"
                        value={draft.instagram.profile.totalViews ?? ""}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            instagram: {
                              ...p.instagram,
                              profile: { ...p.instagram.profile, totalViews: e.target.value },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ig-url" className={labelClass}>
                        Instagram Profile Link
                      </label>
                      <input
                        id="ig-url"
                        type="url"
                        value={draft.instagram.profile.url}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            instagram: { ...p.instagram, profile: { ...p.instagram.profile, url: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="ig-role" className={labelClass}>
                        Role Subtitle
                      </label>
                      <input
                        id="ig-role"
                        type="text"
                        value={draft.instagram.profile.role}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            instagram: { ...p.instagram, profile: { ...p.instagram.profile, role: e.target.value } },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ig-bio" className={labelClass}>
                      Bio
                    </label>
                    <textarea
                      id="ig-bio"
                      rows={2}
                      value={draft.instagram.profile.bio}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          instagram: { ...p.instagram, profile: { ...p.instagram.profile, bio: e.target.value } },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="ig-marquee" className={labelClass}>
                      Marquee Topics (comma-separated)
                    </label>
                    <input
                      id="ig-marquee"
                      type="text"
                      value={draft.instagram.marqueeTopics.join(", ")}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          instagram: {
                            ...p.instagram,
                            marqueeTopics: e.target.value.split(",").map((s) => s.trim()),
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </section>

                {/* Instagram Story Highlights */}
                <section className="rounded-2xl border border-snow/15 bg-tile p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="t-heading text-2xl text-snow">Instagram Story Highlights</h2>
                    <button
                      type="button"
                      onClick={addHighlight}
                      className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-400/50 bg-emerald-400/15 px-4 h-10 font-mono text-xs uppercase text-emerald-300 hover:bg-emerald-400 hover:text-night transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" /> Add Highlight
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.instagram.highlights.map((item, idx) => (
                      <div key={item.id} className="rounded-xl border border-snow/10 bg-night/70 p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-emerald-300">Highlight #{idx + 1}</span>
                          {draft.instagram.highlights.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  instagram: {
                                    ...p.instagram,
                                    highlights: p.instagram.highlights.filter((_, i) => i !== idx),
                                  },
                                }))
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-400/30 text-xs text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className={labelClass}>Tab Label</label>
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) => {
                                const next = [...draft.instagram.highlights];
                                next[idx] = { ...next[idx], label: e.target.value };
                                setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                              }}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Eyebrow</label>
                            <input
                              type="text"
                              value={item.eyebrow}
                              onChange={(e) => {
                                const next = [...draft.instagram.highlights];
                                next[idx] = { ...next[idx], eyebrow: e.target.value };
                                setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                              }}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Accent Color</label>
                            <select
                              value={item.accent}
                              onChange={(e) => {
                                const next = [...draft.instagram.highlights];
                                next[idx] = { ...next[idx], accent: e.target.value };
                                setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                              }}
                              className={inputClass}
                            >
                              {ACCENT_PRESETS.map((preset) => (
                                <option key={preset.value} value={preset.value}>
                                  {preset.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>Card Headline</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...draft.instagram.highlights];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                            }}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Summary</label>
                          <textarea
                            rows={2}
                            value={item.summary}
                            onChange={(e) => {
                              const next = [...draft.instagram.highlights];
                              next[idx] = { ...next[idx], summary: e.target.value };
                              setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                            }}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Hashtags (comma-separated)</label>
                          <input
                            type="text"
                            value={item.tags.join(", ")}
                            onChange={(e) => {
                              const next = [...draft.instagram.highlights];
                              next[idx] = {
                                ...next[idx],
                                tags: e.target.value
                                  .split(",")
                                  .map((t) => t.trim())
                                  .filter(Boolean),
                              };
                              setDraft((p) => ({ ...p, instagram: { ...p.instagram, highlights: next } }));
                            }}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </form>
        )}
      </div>
    </main>
  );
};

export default Admin;
