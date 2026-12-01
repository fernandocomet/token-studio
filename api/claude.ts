// Vercel Function: proxy between Token Studio and the Anthropic API.
// The API key never reaches the browser.
//
// Env vars:
//   ANTHROPIC_API_KEY  required; without it the AI features are hidden
//   AI_PASSWORD        optional; if set, requests must send it in `x-ai-password`
//   AI_MODEL           optional; defaults to claude-sonnet-5-5
//   AI_DISABLED        optional; "1" turns the AI features off
import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.AI_MODEL || "claude-sonnet-5-5";
const MAX_IMAGES = 4;
const MAX_PROMPT_CHARS = 60_000;

// Best-effort per-instance rate limit (resets when the instance is recycled).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

const enabled = () => !!process.env.ANTHROPIC_API_KEY && process.env.AI_DISABLED !== "1";

export function GET() {
  return Response.json({
    enabled: enabled(),
    passwordRequired: !!process.env.AI_PASSWORD,
    images: { maxCount: MAX_IMAGES },
  });
}

type ImageIn = { mediaType: string; data: string };

export async function POST(req: Request) {
  if (!enabled()) return Response.json({ error: "disabled" }, { status: 503 });

  if (process.env.AI_PASSWORD && req.headers.get("x-ai-password") !== process.env.AI_PASSWORD) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return Response.json({ error: "rate_limited" }, { status: 429 });
  recent.push(now);
  hits.set(ip, recent);

  let body: { prompt?: unknown; images?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const prompt = typeof body.prompt === "string" ? body.prompt : "";
  const images = (Array.isArray(body.images) ? body.images : []) as ImageIn[];
  if (!prompt || prompt.length > MAX_PROMPT_CHARS || images.length > MAX_IMAGES) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const okType = /^image\/(jpeg|png|webp|gif)$/;
  if (images.some((i) => !i || typeof i.data !== "string" || !okType.test(i.mediaType))) {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const client = new Anthropic();
  const content: Anthropic.Beta.BetaContentBlockParam[] = [
    ...images.map((i) => ({
      type: "image" as const,
      source: {
        type: "base64" as const,
        media_type: i.mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
        data: i.data,
      },
    })),
    { type: "text" as const, text: prompt },
  ];

  try {
    const msg = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      output_config: { effort: "medium" },
      // On a policy decline the API retries on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [{ role: "user", content }],
    } as Anthropic.Beta.MessageCreateParamsNonStreaming);

    if (msg.stop_reason === "refusal") return Response.json({ error: "refused" }, { status: 422 });
    const text = msg.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");
    return Response.json({ text });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "rate_limited" }, { status: 429 });
    if (e instanceof Anthropic.APIError) {
      console.error("Anthropic API error", e.status, e.message);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
    console.error(e);
    return Response.json({ error: "internal" }, { status: 500 });
  }
}
