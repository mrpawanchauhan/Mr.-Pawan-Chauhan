import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { isSupabaseConfigured, supabase, type LeadStatus, type MetaLead } from "@/lib/supabase";

const STATUS_META: Record<LeadStatus, { label: string; badge: string }> = {
  new: { label: "New", badge: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300" },
  contacted: { label: "Contacted", badge: "border-sky-400/40 bg-sky-400/15 text-sky-300" },
  qualified: { label: "Qualified", badge: "border-amber-400/40 bg-amber-400/15 text-amber-300" },
  closed: { label: "Closed", badge: "border-snow/20 bg-snow/10 text-snow/70" },
};

const formatDate = (iso: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const escapeCsv = (value: unknown) => {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
};

export const MetaLeadsTab = () => {
  const [leads, setLeads] = useState<MetaLead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [campaignFilter, setCampaignFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from("meta_leads")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (err) throw err;
      setLeads((data as MetaLead[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads from Supabase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    void fetchLeads();

    const channel = client
      .channel("meta_leads_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "meta_leads" }, (payload) => {
        if (payload.eventType === "INSERT") {
          const incoming = payload.new as MetaLead;
          setLeads((prev) => [incoming, ...prev.filter((item) => item.id !== incoming.id)]);
        } else if (payload.eventType === "UPDATE") {
          const updated = payload.new as MetaLead;
          setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        } else if (payload.eventType === "DELETE") {
          const removedId = (payload.old as { id?: string })?.id;
          if (removedId) setLeads((prev) => prev.filter((item) => item.id !== removedId));
        }
      })
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      void client.removeChannel(channel);
    };
  }, [fetchLeads]);

  const campaigns = useMemo(() => {
    const set = new Set<string>();
    for (const l of leads) {
      if (l.campaign_name) set.add(l.campaign_name);
    }
    return Array.from(set).sort();
  }, [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (campaignFilter !== "all" && (l.campaign_name ?? "") !== campaignFilter) return false;
      if (!q) return true;
      return [l.full_name, l.phone, l.email, l.city, l.campaign_name, l.ad_name]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [leads, query, statusFilter, campaignFilter]);

  const counts = useMemo(
    () => ({
      total: leads.length,
      new: leads.filter((l) => l.status === "new").length,
      contacted: leads.filter((l) => l.status === "contacted").length,
      qualified: leads.filter((l) => l.status === "qualified").length,
    }),
    [leads],
  );

  const updateStatus = async (id: string, status: LeadStatus) => {
    if (!supabase) return;
    setUpdatingId(id);
    try {
      const { error: err } = await supabase.from("meta_leads").update({ status }).eq("id", id);
      if (err) throw err;
      setLeads((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const exportCsv = () => {
    const headers = ["Date", "Name", "Phone", "Email", "City", "Status", "Campaign", "Ad Set", "Ad", "Leadgen ID"];
    const rows = filtered.map((l) =>
      [
        formatDate(l.lead_created_at ?? l.created_at),
        l.full_name ?? "",
        l.phone ?? "",
        l.email ?? "",
        l.city ?? "",
        l.status,
        l.campaign_name ?? "",
        l.adset_name ?? "",
        l.ad_name ?? "",
        l.leadgen_id,
      ]
        .map(escapeCsv)
        .join(","),
    );
    const csv = [headers.map(escapeCsv).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ss-realty-meta-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isSupabaseConfigured) {
    return (
      <section className="rounded-2xl border border-emerald-400/25 bg-tile p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-emerald-300 font-mono text-xs uppercase tracking-[0.16em]">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Meta Leads CRM Setup Required
        </div>
        <h2 className="t-heading text-2xl sm:text-3xl text-snow">Connect Supabase to view real-time Meta leads</h2>
        <p className="text-sm text-snow/75 leading-relaxed max-w-2xl">
          Your Meta Page Access Token (<code className="text-emerald-300">SS Realty</code>) and Vercel webhook endpoint
          (<code className="text-emerald-300">/api/meta-webhook</code>) are ready. Add{" "}
          <code className="text-snow">VITE_SUPABASE_URL</code> and{" "}
          <code className="text-snow">VITE_SUPABASE_ANON_KEY</code> in Vercel Environment Variables (and{" "}
          <code className="text-snow">.env.local</code> for local testing) to start receiving leads live here.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-snow/15 bg-tile p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-snow/60">Total Leads</p>
          <p className="mt-2 t-heading text-3xl text-snow">{counts.total}</p>
        </div>
        <div className="rounded-2xl border border-emerald-400/25 bg-tile p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-300">New</p>
          <p className="mt-2 t-heading text-3xl text-emerald-300">{counts.new}</p>
        </div>
        <div className="rounded-2xl border border-sky-400/25 bg-tile p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-300">Contacted</p>
          <p className="mt-2 t-heading text-3xl text-sky-300">{counts.contacted}</p>
        </div>
        <div className="rounded-2xl border border-amber-400/25 bg-tile p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300">Qualified</p>
          <p className="mt-2 t-heading text-3xl text-amber-300">{counts.qualified}</p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl border border-snow/15 bg-tile p-4 sm:p-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-snow/45 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, email, campaign..."
            className="w-full rounded-xl border border-snow/15 bg-night pl-10 pr-3.5 py-2.5 text-sm text-snow placeholder:text-snow/35 focus-visible:outline-none focus-visible:border-emerald-400"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "all")}
          className="rounded-xl border border-snow/15 bg-night px-3.5 py-2.5 text-sm text-snow focus-visible:outline-none focus-visible:border-emerald-400"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="closed">Closed</option>
        </select>

        {campaigns.length > 0 && (
          <select
            aria-label="Filter by campaign"
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
            className="rounded-xl border border-snow/15 bg-night px-3.5 py-2.5 text-sm text-snow max-w-[220px] focus-visible:outline-none focus-visible:border-emerald-400"
          >
            <option value="all">All Campaigns</option>
            {campaigns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <span
            className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] ${
              realtimeLive
                ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                : "border-snow/15 bg-night text-snow/60"
            }`}
          >
            <Radio className="w-3 h-3" aria-hidden="true" />
            {realtimeLive ? "Live" : "Syncing"}
          </span>

          <button
            type="button"
            onClick={() => void fetchLeads()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-pill border border-snow/20 px-4 h-10 font-mono text-xs uppercase tracking-[0.08em] text-snow/80 hover:border-snow/60 hover:text-snow transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-pill bg-emerald-400 text-night px-4 h-10 font-body text-xs font-semibold uppercase tracking-[0.06em] hover:bg-emerald-300 transition-colors disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export Excel (CSV)
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Leads List */}
      <section className="rounded-2xl border border-snow/15 bg-tile overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="t-heading text-xl text-snow">
              {loading ? "Loading leads..." : "No leads matching your filter"}
            </p>
            <p className="text-sm text-snow/60">
              {leads.length === 0
                ? "New Meta Ad leads will appear here automatically in real time."
                : "Try clearing the search or campaign filter."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-snow/10">
            {filtered.map((lead) => (
              <div
                key={lead.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-night/40 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-body text-base font-semibold text-snow">{lead.full_name || "Unnamed Lead"}</h3>
                    <span
                      className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        STATUS_META[lead.status]?.badge ?? STATUS_META.new.badge
                      }`}
                    >
                      {STATUS_META[lead.status]?.label ?? lead.status}
                    </span>
                    <span className="font-mono text-[11px] text-snow/50">
                      {formatDate(lead.lead_created_at ?? lead.created_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-snow/80">
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1.5 hover:text-emerald-300 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        {lead.phone}
                      </a>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-emerald-300 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-snow/60" aria-hidden="true" />
                        {lead.email}
                      </a>
                    )}
                    {lead.city && (
                      <span className="inline-flex items-center gap-1.5 text-snow/65">
                        <MapPin className="w-3.5 h-3.5 text-snow/50" aria-hidden="true" />
                        {lead.city}
                      </span>
                    )}
                  </div>

                  {(lead.campaign_name || lead.ad_name) && (
                    <p className="font-mono text-[11px] text-snow/55 truncate">
                      Campaign: <span className="text-snow/80">{lead.campaign_name ?? "—"}</span>
                      {lead.ad_name ? ` · Ad: ${lead.ad_name}` : ""}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {lead.phone && (
                    <a
                      href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-pill border border-emerald-400/35 bg-emerald-400/10 px-3.5 h-9 text-xs font-medium text-emerald-300 hover:bg-emerald-400 hover:text-night transition-colors"
                    >
                      WhatsApp
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}

                  <select
                    aria-label={`Status for ${lead.full_name ?? "lead"}`}
                    value={lead.status}
                    disabled={updatingId === lead.id}
                    onChange={(e) => void updateStatus(lead.id, e.target.value as LeadStatus)}
                    className="rounded-pill border border-snow/20 bg-night px-3.5 h-9 text-xs font-mono uppercase tracking-[0.08em] text-snow focus-visible:outline-none focus-visible:border-emerald-400 disabled:opacity-50"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
