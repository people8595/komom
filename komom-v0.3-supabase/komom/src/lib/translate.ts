/**
 * 번역 클라이언트 어댑터
 * ─────────────────────────────────────────────
 * 1) /api/translate (Netlify Function → Papago/Google/DeepL) 호출
 * 2) 같은 문장은 localStorage에 캐시 → API 비용 절감
 * 3) API 미설정(로컬 dev, 키 없음)이면 null 반환 → 화면에서 데모 번역으로 폴백
 */

const CACHE_KEY = "komom_tr_cache";
const CACHE_MAX = 300; // 캐시 항목 상한 (localStorage 용량 보호)

type Cache = Record<string, string>;

function readCache(): Cache {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? "{}") as Cache;
  } catch {
    return {};
  }
}
function writeCache(c: Cache) {
  const keys = Object.keys(c);
  if (keys.length > CACHE_MAX) {
    // 오래된 항목부터 제거 (간단히 앞쪽 절반 삭제)
    for (const k of keys.slice(0, keys.length - CACHE_MAX)) delete c[k];
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* 용량 초과 시 캐시 저장 생략 */
  }
}

const keyOf = (text: string, target: string) => `${target}::${text}`;

/**
 * 텍스트 번역. 실패/미설정 시 null 반환 (throw하지 않음).
 * @param target 사용자 화면 언어 ("ko" | "vi")
 */
export async function translateText(
  text: string,
  target: string,
  source: string = "auto"
): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const cache = readCache();
  const k = keyOf(trimmed, target);
  if (cache[k]) return cache[k];

  try {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed, source, target }),
    });
    if (!res.ok) return null; // 501(키 미설정) 포함 → 데모 폴백
    const data = (await res.json()) as { translated?: string };
    const out = data.translated?.trim();
    if (!out) return null;
    cache[k] = out;
    writeCache(cache);
    return out;
  } catch {
    return null; // 네트워크 오류 → 데모 폴백
  }
}

/** 여러 문단을 순서 보존하며 번역 (제목+본문 등) */
export async function translateMany(
  texts: string[],
  target: string,
  source: string = "auto"
): Promise<(string | null)[]> {
  return Promise.all(texts.map((t) => translateText(t, target, source)));
}
