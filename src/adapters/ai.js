// Replaces the claude.ai `sample` capability with calls to the /api/claude
// Vercel Function. Exposes the same surface the app uses:
//   sample.json(prompt, { images: Blob[] }) -> parsed JSON
//   sample.limits() -> { images: { maxCount } | null }
// If the function is not deployed or not configured, createAI() resolves to
// null and the app hides its AI features, exactly as in the artifact.

const ENDPOINT = "/api/claude";
const PW_KEY = "token-studio-ai-password";
const MAX_SIDE = 1568; // longest side sent to the API; keeps requests small

function err(code, message) {
  const e = new Error(message || code);
  e.code = code;
  return e;
}

export async function createAI() {
  let status;
  try {
    const r = await fetch(ENDPOINT, { method: "GET" });
    if (!r.ok) return null;
    status = await r.json();
  } catch {
    return null;
  }
  if (!status || !status.enabled) return null;

  const call = async (body, retried = false) => {
    const headers = { "content-type": "application/json" };
    const pw = localStorage.getItem(PW_KEY);
    if (pw) headers["x-ai-password"] = pw;
    const r = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(body) });
    if (r.status === 401 && !retried) {
      const entered = window.prompt("Contraseña para las funciones de IA / AI features password");
      if (!entered) throw err("declined");
      localStorage.setItem(PW_KEY, entered);
      return call(body, true);
    }
    if (r.status === 401) {
      localStorage.removeItem(PW_KEY);
      throw err("not_granted");
    }
    if (r.status === 429) throw err("rate_limited");
    if (!r.ok) throw err("failed", `AI request failed (${r.status})`);
    return r.json();
  };

  return {
    async limits() {
      return { images: status.images ? { maxCount: status.images.maxCount || 4 } : null };
    },
    async json(prompt, opts = {}) {
      const images = await Promise.all((opts.images || []).map(toBase64Image));
      const { text } = await call({ prompt, images });
      return extractJSON(text);
    },
  };
}

function extractJSON(text) {
  const s = String(text || "").trim();
  try {
    return JSON.parse(s);
  } catch {}
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch {}
  }
  const start = s.search(/[[{]/);
  const end = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  if (start >= 0 && end > start) return JSON.parse(s.slice(start, end + 1));
  throw err("bad_json", "The AI reply was not JSON");
}

// Downscale and re-encode as JPEG so several screenshots fit in one request.
async function toBase64Image(blob) {
  const bmp = await createImageBitmap(blob);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close && bmp.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return { mediaType: "image/jpeg", data: dataUrl.split(",")[1] };
}
