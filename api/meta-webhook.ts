/**
 * Meta Lead Ads Webhook (/api/meta-webhook) for Vercel Serverless Functions.
 *
 * - GET: Responds to Meta's webhook verification challenge (hub.verify_token).
 * - POST: Verifies X-Hub-Signature-256 (when META_APP_SECRET is set), fetches lead
 *   details from Graph API v27.0 using META_PAGE_ACCESS_TOKEN, and upserts into
 *   Supabase `meta_leads` table. Zero polling — runs only when a lead arrives.
 */
import crypto from "node:crypto";

const GRAPH_VERSION = "v27.0";

interface MetaFieldData {
  name: string;
  values: string[];
}

interface MetaLeadResponse {
  id: string;
  created_time?: string;
  field_data?: MetaFieldData[];
  ad_id?: string;
  ad_name?: string;
  adset_id?: string;
  adset_name?: string;
  campaign_id?: string;
  campaign_name?: string;
  form_id?: string;
  error?: { message?: string };
}

interface MetaWebhookBody {
  object?: string;
  entry?: Array<{
    id?: string;
    time?: number;
    changes?: Array<{
      field?: string;
      value?: {
        leadgen_id?: string;
        page_id?: string;
        form_id?: string;
        adgroup_id?: string;
        ad_id?: string;
        created_time?: number;
      };
    }>;
  }>;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const verifySignature = (rawBody: string, signatureHeader: string | null, appSecret: string): boolean => {
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const received = signatureHeader.slice("sha256=".length);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(received, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const pickField = (fields: MetaFieldData[], candidates: string[]): string | null => {
  for (const key of candidates) {
    const found = fields.find((f) => f.name.toLowerCase() === key);
    if (found?.values?.[0]) return found.values[0].trim();
  }
  for (const key of candidates) {
    const found = fields.find((f) => f.name.toLowerCase().includes(key));
    if (found?.values?.[0]) return found.values[0].trim();
  }
  return null;
};

const saveLeadToSupabase = async (record: Record<string, unknown>) => {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/meta_leads?on_conflict=leadgen_id`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase insert failed (${res.status}): ${text}`);
  }
};

export const GET = async (req: Request) => {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expectedToken = process.env.META_VERIFY_TOKEN?.trim();

  if (mode === "subscribe" && expectedToken && token === expectedToken && challenge) {
    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
};

export const POST = async (req: Request) => {
  const rawBody = await req.text();
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (appSecret) {
    const sig = req.headers.get("x-hub-signature-256");
    if (!verifySignature(rawBody, sig, appSecret)) {
      return json({ error: "Invalid signature" }, 403);
    }
  }

  let body: MetaWebhookBody;
  try {
    body = JSON.parse(rawBody) as MetaWebhookBody;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  if (body.object !== "page" || !Array.isArray(body.entry)) {
    return json({ ok: true, ignored: true });
  }

  const pageToken = process.env.META_PAGE_ACCESS_TOKEN?.trim();
  if (!pageToken) {
    console.error("[meta-webhook] Missing META_PAGE_ACCESS_TOKEN");
    return json({ error: "Server not configured" }, 500);
  }

  let processed = 0;

  for (const entry of body.entry) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "leadgen") continue;
      const val = change.value;
      const leadgenId = val?.leadgen_id;
      if (!leadgenId) continue;

      try {
        const fieldsParam =
          "created_time,field_data,ad_id,ad_name,adset_id,adset_name,campaign_id,campaign_name,form_id";
        const graphRes = await fetch(
          `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(leadgenId)}?fields=${fieldsParam}&access_token=${encodeURIComponent(pageToken)}`,
        );
        const lead = (await graphRes.json()) as MetaLeadResponse;

        if (!graphRes.ok || lead.error) {
          console.error("[meta-webhook] Graph API error:", lead.error?.message ?? graphRes.status);
          continue;
        }

        const fieldData = lead.field_data ?? [];
        const fullName =
          pickField(fieldData, ["full_name", "name"]) ??
          ([pickField(fieldData, ["first_name"]), pickField(fieldData, ["last_name"])].filter(Boolean).join(" ") ||
            null);
        const phone = pickField(fieldData, ["phone_number", "phone", "mobile", "whatsapp"]);
        const email = pickField(fieldData, ["email", "email_address"]);
        const city = pickField(fieldData, ["city", "location", "state"]);

        const flatFields: Record<string, string> = {};
        for (const item of fieldData) {
          if (item.name && item.values?.length) {
            flatFields[item.name] = item.values.join(", ");
          }
        }

        await saveLeadToSupabase({
          leadgen_id: leadgenId,
          page_id: val.page_id ?? entry.id ?? null,
          form_id: lead.form_id ?? val.form_id ?? null,
          campaign_id: lead.campaign_id ?? null,
          campaign_name: lead.campaign_name ?? null,
          adset_name: lead.adset_name ?? null,
          ad_name: lead.ad_name ?? null,
          full_name: fullName,
          phone,
          email,
          city,
          status: "new",
          raw_data: flatFields,
          lead_created_at:
            lead.created_time ?? (val.created_time ? new Date(val.created_time * 1000).toISOString() : null),
        });

        processed += 1;
      } catch (err) {
        console.error("[meta-webhook] Failed to process lead", leadgenId, err);
      }
    }
  }

  return json({ ok: true, processed });
};
