/** 한국어 학습: 카테고리 → 문장 목록 (+ 즐겨찾기 화면) */
import { Link, useParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { PageHeader, SentenceCard, Empty } from "../components/Shared";
import { useTTS } from "../lib/useTTS";
import { LEARN_CATEGORIES } from "../data/seed";
import { getSentences, getProgress } from "../lib/db";
import { useAsync } from "../lib/useAsync";

const Splash = () => (
  <div className="page flex items-center justify-center py-24"><span className="text-3xl">🌸</span></div>
);

export function LearnCategories() {
  const { t, locale } = useI18n();
  const { data: sentences } = useAsync(getSentences);
  const { data: progress } = useAsync(getProgress);
  if (!sentences || !progress) return <Splash />;
  return (
    <div className="page !pt-0">
      <PageHeader title={`📖 ${t("learnTitle")}`} back={false} />
      {/* 퀴즈 · 대화연습 바로가기 */}
      <div className="mb-3 grid grid-cols-2 gap-3 rise">
        <Link to="/quiz" className="card flex items-center gap-2 !bg-sunny-soft !py-3 transition active:scale-[0.97]">
          <span className="text-2xl" aria-hidden>📝</span>
          <span className="text-sm font-bold">{t("quizTitle")}</span>
        </Link>
        <Link to="/practice" className="card flex items-center gap-2 !bg-mint-soft !py-3 transition active:scale-[0.97]">
          <span className="text-2xl" aria-hidden>🎤</span>
          <span className="text-sm font-bold">{t("practiceTitle")}</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {LEARN_CATEGORIES.map((c, i) => {
          const list = sentences.filter((s) => s.categoryId === c.id);
          const done = list.filter((s) => progress.completedSentenceIds.includes(s.id)).length;
          return (
            <Link key={c.id} to={`/learn/${c.id}`}
              className={`card flex flex-col gap-1.5 transition active:scale-[0.97] rise-${Math.min(i % 4, 3)}`}>
              <span className="text-3xl" aria-hidden>{c.icon}</span>
              <span className="font-bold">{c.name[locale]}</span>
              <span className="text-xs text-ink-faint">
                {list.length} {t("sentences")} · ✓ {done}
              </span>
              <div className="h-1.5 overflow-hidden rounded-full bg-coral-pale">
                <div className="h-full rounded-full bg-mint"
                  style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
      <Link to="/favorites" className="btn-secondary mt-5 w-full">⭐ {t("favorites")}</Link>
    </div>
  );
}

export function LessonList() {
  const { categoryId } = useParams();
  const { t, locale } = useI18n();
  const tts = useTTS();
  const cat = LEARN_CATEGORIES.find((c) => c.id === categoryId);
  const { data: sentences } = useAsync(getSentences);
  const { data: progress } = useAsync(getProgress);
  if (!sentences || !progress) return <Splash />;
  const list = sentences
    .filter((s) => s.categoryId === categoryId)
    .sort((a, b) => a.order - b.order);
  return (
    <div className="page !pt-0">
      <PageHeader title={`${cat?.icon ?? "📖"} ${cat?.name[locale] ?? t("learnTitle")}`} />
      {list.length === 0 ? (
        <Empty msg={t("empty")} />
      ) : (
        <div className="space-y-3">
          {list.map((s) => (
            <SentenceCard key={s.id} sentence={s} tts={tts} progress={progress} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Favorites() {
  const { t } = useI18n();
  const tts = useTTS();
  const { data: sentences } = useAsync(getSentences);
  const { data: progress } = useAsync(getProgress);
  if (!sentences || !progress) return <Splash />;
  const favs = sentences.filter((s) => progress.favoriteSentenceIds.includes(s.id));
  return (
    <div className="page !pt-0">
      <PageHeader title={`⭐ ${t("favorites")}`} />
      {favs.length === 0 ? (
        <Empty msg={t("empty")} />
      ) : (
        <div className="space-y-3">
          {favs.map((s) => (
            <SentenceCard key={s.id} sentence={s} tts={tts} progress={progress} />
          ))}
        </div>
      )}
    </div>
  );
}
