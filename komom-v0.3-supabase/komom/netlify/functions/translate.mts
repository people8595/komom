/**
 * KOMOM 번역 프록시 (Netlify Function)
 * ─────────────────────────────────────────────
 * API 키를 브라우저에 노출하지 않기 위해 서버리스 함수에서 번역 API를 호출합니다.
 * Netlify 대시보드 → Site settings → Environment variables 에 아래 중 하나만 설정하면 됩니다.
 *
 *  ① Papago (네이버클라우드, 한↔베 품질 우수 · 추천)
 *     NCP_CLIENT_ID / NCP_CLIENT_SECRET
 *     https://www.ncloud.com → Papago Translation 신청
 *
 *  ② DeepL:  DEEPL_API_KEY        (무료 플랜: 월 50만 자 · 단, vi 미지원이므로 ko↔vi에는 ① 또는 ③ 사용)
 *  ③ Google: GOOGLE_TRANSLATE_API_KEY (Cloud Translation v2)
 *
 * 요청:  POST { text: string, source: "ko"|"vi"|"auto", target: "ko"|"vi" }
 * 응답:  { translated: string, provider: string }
 */

interface Body {
  text?: string;
  source?: string;
  target?: string;
}

export default async (req: Request) => {
  if (req.method !== "POST") {
    return json({ error: "POST only" }, 405);
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const text = (body.text ?? "").trim();
  const target = body.target ?? "vi";
  const source = body.source ?? "auto";

  if (!text) return json({ error: "text required" }, 400);
  if (text.length > 3000) return json({ error: "text too long (max 3000)" }, 400);

  try {
    // 우선순위: Papago → Google → DeepL
    if (process.env.NCP_CLIENT_ID && process.env.NCP_CLIENT_SECRET) {
      return json({ translated: await papago(text, source, target), provider: "papago" });
    }
    if (process.env.GOOGLE_TRANSLATE_API_KEY) {
      return json({ translated: await google(text, source, target), provider: "google" });
    }
    if (process.env.DEEPL_API_KEY) {
      return json({ translated: await deepl(text, source, target), provider: "deepl" });
    }
    // 키 미설정: 클라이언트가 데모 번역으로 폴백하도록 501 반환
    return json({ error: "no translation provider configured" }, 501);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "translation failed" }, 502);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

/* ── ① Papago (Naver Cloud) ───────────────── */
async function papago(text: string, source: string, target: string): Promise<string> {
  const res = await fetch("https://papago.apigw.ntruss.com/nmt/v1/translation", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "X-NCP-APIGW-API-KEY-ID": process.env.NCP_CLIENT_ID!,
      "X-NCP-APIGW-API-KEY": process.env.NCP_CLIENT_SECRET!,
    },
    body: new URLSearchParams({
      source: source === "auto" ? (target === "ko" ? "vi" : "ko") : source,
      target,
      text,
    }),
  });
  if (!res.ok) throw new Error(`papago ${res.status}`);
  const data = await res.json();
  return data?.message?.result?.translatedText ?? "";
}

/* ── ② Google Cloud Translation v2 ────────── */
async function google(text: string, source: string, target: string): Promise<string> {
  const params = new URLSearchParams({
    key: process.env.GOOGLE_TRANSLATE_API_KEY!,
    q: text,
    target,
    format: "text",
  });
  if (source !== "auto") params.set("source", source);
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?${params}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`google ${res.status}`);
  const data = await res.json();
  return data?.data?.translations?.[0]?.translatedText ?? "";
}

/* ── ③ DeepL ─────────────────────────────── */
async function deepl(text: string, source: string, target: string): Promise<string> {
  const key = process.env.DEEPL_API_KEY!;
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  const body = new URLSearchParams({ text, target_lang: target.toUpperCase() });
  if (source !== "auto") body.set("source_lang", source.toUpperCase());
  const res = await fetch(`https://${host}/v2/translate`, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) throw new Error(`deepl ${res.status}`);
  const data = await res.json();
  return data?.translations?.[0]?.text ?? "";
}
