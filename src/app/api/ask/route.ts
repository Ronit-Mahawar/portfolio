import { answer } from "@/lib/knowledge";

// Tiny in-memory rate limit: 20 questions / minute / IP (per server instance).
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) {
    return Response.json({ error: "Slow down a little — try again in a minute." }, { status: 429 });
  }
  recent.push(now);
  hits.set(ip, recent);

  const { q } = (await req.json().catch(() => ({}))) as { q?: string };
  if (!q || typeof q !== "string" || q.length > 300) {
    return Response.json({ error: "Ask a question (under 300 characters)." }, { status: 400 });
  }
  return Response.json(answer(q));
}
