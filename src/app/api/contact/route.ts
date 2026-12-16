import { NextResponse } from "next/server";
import { en } from "@/content/locales/en";
import { parseInquiry, type Inquiry } from "@/lib/inquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

/**
 * Best-effort rate limit per client IP. In-memory, so it resets on cold starts
 * and isn't shared between serverless instances — add a shared store (e.g. Redis)
 * if the form starts attracting abuse.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (hits.size > 5000) {
      for (const [key, value] of hits) if (value.resetAt < now) hits.delete(key);
    }
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function emailText(inquiry: Inquiry): string {
  return [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Project type: ${en.contact.projectTypes[inquiry.projectType]}`,
    `Budget: ${en.contact.budgets[inquiry.budget]}`,
    `Language: ${inquiry.locale}`,
    "",
    inquiry.description,
  ].join("\n");
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, code: "unsupported_media_type" });
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return json(413, { ok: false, code: "too_large" });

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false, code: "too_large" });
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, code: "invalid_json" });
  }

  // Honeypot: real visitors never fill the hidden "company" field.
  if (body && typeof body === "object" && typeof (body as { company?: unknown }).company === "string" && (body as { company: string }).company.trim()) {
    return json(200, { ok: true });
  }

  const parsed = parseInquiry(body);
  if (!parsed.ok) return json(400, { ok: false, code: "invalid", errors: parsed.errors });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    // Be explicit instead of pretending the message was delivered.
    return json(503, { ok: false, code: "not_configured" });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return json(429, { ok: false, code: "rate_limited" });

  const inquiry = parsed.data;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: to.split(",").map((address) => address.trim()),
        reply_to: inquiry.email,
        subject: `New inquiry: ${en.contact.projectTypes[inquiry.projectType]} — ${inquiry.name}`,
        text: emailText(inquiry),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("Contact form: email provider responded with", response.status, await response.text().catch(() => ""));
      return json(502, { ok: false, code: "provider_error" });
    }
  } catch (error) {
    console.error("Contact form: email provider request failed", error);
    return json(502, { ok: false, code: "provider_unreachable" });
  }

  return json(200, { ok: true });
}

export function GET() {
  return json(405, { ok: false, code: "method_not_allowed" });
}
