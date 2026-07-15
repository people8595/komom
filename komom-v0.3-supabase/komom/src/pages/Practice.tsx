/**
 * 대화연습 (롤플레이)
 * ─────────────────────────────────────────────
 * - 상대방(의사·선생님·약사) 대사: TTS로 듣기
 * - 내 차례: 번역 힌트 보고 → 🎤 말하기(Web Speech 음성인식, ko-KR) → 유사도 판정
 * - 음성인식 미지원 브라우저(파이어폭스 등): "따라 말해보기" 셀프 체크로 폴백
 * - 시나리오 데이터: src/data/dialogues.ts
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { PageHeader, Empty } from "../components/Shared";
import { useTTS } from "../lib/useTTS";
import { DIALOGUES, type Dialogue } from "../data/dialogues";
import { getPracticeDone, markPracticeDone } from "../lib/db";
import { useAsync } from "../lib/useAsync";

/* ── 음성인식 훅 (Web Speech API) ──────────── */
type SR = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};

function getRecognizer(): SR | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const r = new Ctor();
  r.lang = "ko-KR";
  r.interimResults = false;
  r.maxAlternatives = 3;
  r.continuous = false;
  return r;
}

/* ── 한국어 문장 유사도 (0~1) ──────────────── */
const normalize = (s: string) => s.replace(/[\s.,!?~…·'"()\-]/g, "").toLowerCase();

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return dp[m][n];
}

function similarity(said: string, target: string): number {
  const a = normalize(said), b = normalize(target);
  if (!a || !b) return 0;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}

const PASS = 0.55; // 발음·조사 차이를 감안한 합격 기준

/* ── 대화연습 홈 ───────────────────────────── */
export function PracticeHome() {
  const { t, locale } = useI18n();
  const { data } = useAsync(getPracticeDone);
  const done = data ?? [];
  return (
    <div className="page !pt-0">
      <PageHeader title={`🎤 ${t("practiceTitle")}`} />
      <p className="mb-3 text-sm text-ink-soft rise">{t("practiceIntro")}</p>
      <div className="space-y-3">
        {DIALOGUES.map((d, i) => (
          <Link key={d.id} to={`/practice/${d.id}`}
            className={`card flex items-center gap-3 transition active:scale-[0.98] rise-${Math.min(i, 3)}`}>
            <span className="text-3xl" aria-hidden>{d.icon}</span>
            <div className="flex-1">
              <p className="font-bold">{d.title[locale] ?? d.title.ko}</p>
              <p className="text-xs text-ink-faint">
                💬 {d.turns.length} {t("practiceTurns")}
                {done.includes(d.id) && <span className="ml-1.5 text-mint-deep">✓ {t("practiceDone")}</span>}
              </p>
            </div>
            <span className="text-ink-faint" aria-hidden>›</span>
          </Link>
        ))}
      </div>
      <div className="card mt-4 !bg-sunny-soft !py-3 text-xs text-ink-soft rise-3">
        💡 {t("practiceMicTip")}
      </div>
    </div>
  );
}

/* ── 대화연습 플레이 ───────────────────────── */
export function PracticePlay() {
  const { dialogueId } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const tts = useTTS();
  const dialogue: Dialogue | undefined = DIALOGUES.find((d) => d.id === dialogueId);

  const [step, setStep] = useState(0); // 현재까지 공개된 턴 수 (step 인덱스가 "진행 중" 턴)
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<{ said: string; sim: number } | null>(null);
  const [showKo, setShowKo] = useState(false); // 내 차례 한국어 정답 보기
  const [finished, setFinished] = useState(false);
  const srRef = useRef<SR | null>(null);
  const srSupported = useRef<boolean>(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    srRef.current = getRecognizer();
    srSupported.current = srRef.current !== null;
    return () => srRef.current?.abort();
  }, []);

  // 새 턴 공개 시 스크롤 하단으로
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [step, result, finished]);

  if (!dialogue) {
    return <div className="page !pt-0"><PageHeader title="🎤" /><Empty msg={t("empty")} /></div>;
  }

  const turns = dialogue.turns;
  const current = turns[step];
  const trOf = (tr: Record<string, string>) => tr[locale === "ko" ? "vi" : locale] ?? tr.vi ?? "";

  const advance = () => {
    tts.stop();
    setResult(null);
    setShowKo(false);
    if (step + 1 < turns.length) setStep(step + 1);
    else { void markPracticeDone(dialogue.id); setFinished(true); }
  };

  const startListening = () => {
    const sr = srRef.current;
    if (!sr || !current) return;
    tts.stop();
    setResult(null);
    setListening(true);
    sr.onresult = (e) => {
      // 후보 중 가장 유사도 높은 것 채택
      let best = { said: "", sim: 0 };
      const alt = e.results[0];
      for (let j = 0; j < 3; j++) {
        const said = alt?.[j]?.transcript;
        if (!said) break;
        const sim = similarity(said, current.ko);
        if (sim > best.sim) best = { said, sim };
      }
      setResult(best.said ? best : { said: "", sim: 0 });
    };
    sr.onerror = () => { setListening(false); setResult({ said: "", sim: -1 }); };
    sr.onend = () => setListening(false);
    try { sr.start(); } catch { setListening(false); }
  };

  /* ── 완료 화면 ── */
  if (finished) {
    return (
      <div className="page !pt-0">
        <PageHeader title={`🎤 ${t("practiceTitle")}`} />
        <div className="card mt-6 flex flex-col items-center gap-3 py-8 text-center rise">
          <span className="text-5xl" aria-hidden>🎉</span>
          <p className="text-xl font-bold text-coral-deep">{t("practiceComplete")}</p>
          <p className="text-sm text-ink-soft">{dialogue.title[locale] ?? dialogue.title.ko}</p>
          <div className="mt-2 flex w-full flex-col gap-2">
            <button className="btn-primary w-full"
              onClick={() => { setStep(0); setFinished(false); setResult(null); setShowKo(false); }}>
              🔄 {t("practiceRetry")}
            </button>
            <button className="btn-secondary w-full" onClick={() => navigate("/practice")}>
              {t("practiceOther")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── 진행 화면: 지난 턴(말풍선) + 현재 턴 ── */
  return (
    <div className="page !pt-0 !pb-40">
      <PageHeader title={`${dialogue.icon} ${dialogue.title[locale] ?? dialogue.title.ko}`} />

      {/* 진행 바 */}
      <div className="mb-3 flex items-center gap-2">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-coral-pale">
          <div className="h-full rounded-full bg-mint transition-all"
            style={{ width: `${(step / turns.length) * 100}%` }} />
        </div>
        <span className="text-xs font-semibold text-ink-faint">{step + 1} / {turns.length}</span>
      </div>

      {/* 지난 대화 말풍선 */}
      <div className="space-y-2.5">
        {turns.slice(0, step).map((turn, i) => (
          <div key={i} className={`flex ${turn.role === "me" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-card px-3.5 py-2.5 shadow-card ${
              turn.role === "me" ? "bg-coral text-white" : "bg-white"}`}>
              <p className="text-[15px] leading-snug">{turn.ko}</p>
              <p className={`mt-0.5 text-xs ${turn.role === "me" ? "text-white/75" : "text-ink-faint"}`}>
                {trOf(turn.translations)}
              </p>
            </div>
          </div>
        ))}

        {/* 현재 턴 */}
        {current.role === "other" ? (
          /* 상대방 차례: 듣기 */
          <div className="card rise !bg-mint-soft">
            <p className="mb-1 text-xs font-bold text-mint-deep">
              👥 {dialogue.otherLabel[locale] ?? dialogue.otherLabel.ko}
            </p>
            <p className="text-[16px] font-bold leading-snug">{current.ko}</p>
            <p className="mt-1 text-sm text-ink-soft">{trOf(current.translations)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={`btn-primary ${tts.speakingId === "turn" ? "speaking" : ""}`}
                onClick={() => tts.speak("turn", current.ko, 1)}>
                🔊 {t("listen")}
              </button>
              <button className="btn-secondary" onClick={() => tts.speak("turn-slow", current.ko, 0.6)}>
                🐢 {t("listenSlow")}
              </button>
              <button className="btn-ghost ml-auto" onClick={advance}>{t("practiceNext")} →</button>
            </div>
            {!tts.supported && <p className="mt-2 text-xs text-ink-faint">{t("noTts")}</p>}
          </div>
        ) : (
          /* 내 차례: 말하기 */
          <div className="card rise ring-2 ring-coral">
            <p className="mb-1 text-xs font-bold text-coral-deep">🙋‍♀️ {t("practiceYourTurn")}</p>
            <p className="text-sm text-ink-soft">{trOf(current.translations)}</p>

            {showKo ? (
              <p className="mt-1.5 text-[16px] font-bold leading-snug">{current.ko}</p>
            ) : (
              <button className="btn-ghost mt-2" onClick={() => setShowKo(true)}>
                👀 {t("practiceShowAnswer")}
              </button>
            )}

            {showKo && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn-secondary !py-2"
                  onClick={() => tts.speak("me-listen", current.ko, 0.8)}>
                  🔊 {t("practiceListenFirst")}
                </button>
                {srSupported.current ? (
                  <button
                    className={`btn-primary !py-2 ${listening ? "speaking" : ""}`}
                    disabled={listening}
                    onClick={startListening}>
                    {listening ? `👂 ${t("practiceListening")}` : `🎤 ${t("practiceSpeak")}`}
                  </button>
                ) : (
                  <button className="btn-primary !py-2" onClick={advance}>
                    ✅ {t("practiceSelfCheck")}
                  </button>
                )}
              </div>
            )}

            {/* 음성인식 결과 */}
            {result && (
              <div className="mt-3 rounded-btn bg-cream p-3">
                {result.sim < 0 ? (
                  <p className="text-sm text-ink-soft">🎤 {t("practiceMicError")}</p>
                ) : result.sim >= PASS ? (
                  <>
                    <p className="text-sm font-bold text-mint-deep">🎉 {t("practiceGreat")}</p>
                    {result.said && <p className="mt-1 text-xs text-ink-faint">"{result.said}"</p>}
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-coral-deep">💪 {t("practiceAgain")}</p>
                    {result.said && <p className="mt-1 text-xs text-ink-faint">"{result.said}"</p>}
                  </>
                )}
                <div className="mt-2 flex gap-2">
                  {result.sim < PASS && srSupported.current && (
                    <button className="btn-secondary !py-1.5 text-sm" onClick={startListening}>
                      🎤 {t("practiceOnceMore")}
                    </button>
                  )}
                  {result.sim >= PASS && (
                    <button className="btn-primary !py-1.5 text-sm" onClick={advance}>
                      {t("practiceNext")} →
                    </button>
                  )}
                  {result.sim < PASS && (
                    <button className="btn-ghost !py-1.5 text-sm" onClick={advance}>
                      {t("practiceSkip")}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
