/** KOMOM 공용 컴포넌트 */
import { NavLink, useNavigate } from "react-router-dom";
import { useI18n } from "../i18n";
import { useTTS } from "../lib/useTTS";
import type { Progress, Sentence } from "../types";
import { useState } from "react";
import { toggleFavorite, markComplete } from "../lib/db";

/* ── 하단 내비게이션 (5개 메뉴, 아이콘+글자) ── */
export function BottomNav() {
  const { t } = useI18n();
  const items = [
    { to: "/", icon: "🏠", label: t("navHome") },
    { to: "/learn", icon: "📖", label: t("navLearn") },
    { to: "/community", icon: "💬", label: t("navCommunity") },
    { to: "/parenting", icon: "🍼", label: t("navParenting") },
    { to: "/my", icon: "👤", label: t("navMy") },
  ];
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 rounded-t-card bg-white shadow-nav"
    >
      <ul className="flex justify-around pb-[env(safe-area-inset-bottom)]">
        {items.map((it) => (
          <li key={it.to} className="flex-1">
            <NavLink
              to={it.to}
              end={it.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition ${
                  isActive ? "text-coral-deep" : "text-ink-faint"
                }`
              }
            >
              <span className="text-xl" aria-hidden>{it.icon}</span>
              {it.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ── 페이지 상단 헤더 (뒤로가기 지원) ── */
export function PageHeader({ title, back = true }: { title: string; back?: boolean }) {
  const nav = useNavigate();
  const { t } = useI18n();
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 bg-cream/95 px-4 py-3 backdrop-blur">
      {back && (
        <button
          onClick={() => nav(-1)}
          aria-label={t("back")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card"
        >
          ←
        </button>
      )}
      <h1 className="text-lg font-bold">{title}</h1>
    </header>
  );
}

/* ── 언어 전환 버튼 (KO ↔ VI) ── */
export function LocaleToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <button
      onClick={() => setLocale(locale === "ko" ? "vi" : "ko")}
      aria-label="언어 변경 / Đổi ngôn ngữ"
      className="chip bg-mint-soft text-mint-deep"
    >
      {locale === "ko" ? "🇰🇷 KO" : "🇻🇳 VI"} ⇄
    </button>
  );
}

/* ── 스피커 버튼 (일반/느린 속도) ── */
export function SpeakButtons({
  sentence,
  tts,
}: {
  sentence: Sentence;
  tts: ReturnType<typeof useTTS>;
}) {
  const { t } = useI18n();
  const idN = `${sentence.id}-n`;
  const idS = `${sentence.id}-s`;
  const { speak, stop, speakingId, supported } = tts;
  if (!supported)
    return <p className="text-xs text-coral-deep">{t("noTts")}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className={`btn-ghost ${speakingId === idN ? "speaking bg-coral text-white" : ""}`}
        aria-label={`${t("listen")}: ${sentence.ko}`}
        onClick={() =>
          speakingId === idN ? stop() : speak(idN, sentence.ko, 1, sentence.audioUrl)
        }
      >
        🔊 {speakingId === idN ? t("stop") : t("listen")}
      </button>
      <button
        className={`btn-ghost ${speakingId === idS ? "speaking bg-coral text-white" : ""}`}
        aria-label={`${t("listenSlow")}: ${sentence.ko}`}
        onClick={() =>
          speakingId === idS ? stop() : speak(idS, sentence.ko, 0.6, sentence.audioUrl)
        }
      >
        🐢 {speakingId === idS ? t("stop") : t("listenSlow")}
      </button>
    </div>
  );
}

/* ── 학습 문장 카드 (듣기·즐겨찾기·학습완료) ── */
export function SentenceCard({
  sentence,
  tts,
  expanded = false,
  progress,
}: {
  sentence: Sentence;
  tts: ReturnType<typeof useTTS>;
  expanded?: boolean;
  /** 부모 화면에서 useAsync(getProgress)로 로드해 전달 */
  progress: Progress;
}) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(expanded);
  // 낙관적 업데이트: 즉시 UI 반영 후 저장은 백그라운드로
  const [isFav, setIsFav] = useState(() => progress.favoriteSentenceIds.includes(sentence.id));
  const [isDone, setIsDone] = useState(() => progress.completedSentenceIds.includes(sentence.id));
  const translation = sentence.translations[locale === "ko" ? "vi" : locale] ?? sentence.translations.vi;
  const diffLabel = [t("diffEasy"), t("diffMid"), t("diffHard")][sentence.difficulty - 1];

  return (
    <article className="card">
      <button className="w-full text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <div className="mb-1 flex items-center justify-between">
          <span className="chip bg-sunny-soft text-ink-soft">
            {t("difficulty")}: {diffLabel}
          </span>
          {isDone && <span className="chip bg-mint-soft text-mint-deep">✓ {t("done")}</span>}
        </div>
        <p lang="ko" className="text-[22px] font-bold leading-snug">{sentence.ko}</p>
        <p lang="vi" className="mt-1 text-[15px] text-ink-soft">{translation}</p>
      </button>

      <div className="mt-3">
        <SpeakButtons sentence={sentence} tts={tts} />
      </div>

      {open && (
        <div className="mt-4 space-y-3 border-t border-coral-pale pt-3 rise">
          {sentence.keyWords.length > 0 && (
            <div>
              <h3 className="mb-1.5 text-sm font-bold text-coral-deep">📌 {t("keyWords")}</h3>
              <ul className="space-y-1">
                {sentence.keyWords.map((w) => (
                  <li key={w.ko} className="flex gap-2 text-sm">
                    <span lang="ko" className="font-semibold">{w.ko}</span>
                    <span lang="vi" className="text-ink-soft">{w.vi}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="mb-1 text-sm font-bold text-coral-deep">💡 {t("situation")}</h3>
            <p className="text-sm text-ink-soft">
              {sentence.situation[locale] ?? sentence.situation.ko}
            </p>
          </div>
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <button
          className={`flex-1 rounded-btn py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
            isFav ? "bg-sunny text-white" : "bg-sunny-soft text-ink-soft"
          }`}
          aria-pressed={isFav}
          onClick={() => { setIsFav(!isFav); void toggleFavorite(sentence.id); }}
        >
          {isFav ? "⭐ " + t("favorited") : "☆ " + t("favorite")}
        </button>
        <button
          className={`flex-1 rounded-btn py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
            isDone ? "bg-mint text-white" : "bg-mint-soft text-mint-deep"
          }`}
          aria-pressed={isDone}
          onClick={() => { setIsDone(true); void markComplete(sentence.id, sentence.categoryId); }}
        >
          {isDone ? "✓ " + t("done") : t("markDone")}
        </button>
      </div>
    </article>
  );
}

/* ── 빈 화면 상태 ── */
export function Empty({ msg }: { msg: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-ink-faint">
      <span className="text-4xl">🌸</span>
      <p>{msg}</p>
    </div>
  );
}
