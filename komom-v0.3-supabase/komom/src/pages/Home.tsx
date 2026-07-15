/** 홈 화면: 인사말 / 오늘의 한국어 / 빠른 메뉴 / 이어서 학습 / 인기 글 / 오늘의 육아정보 */
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { LocaleToggle, SentenceCard } from "../components/Shared";
import { useTTS } from "../lib/useTTS";
import { getProgress, getSentences, getPosts, todayKey } from "../lib/db";
import { useAsync } from "../lib/useAsync";
import { useUser } from "../lib/UserContext";
import { LEARN_CATEGORIES, PARENTING_ARTICLES, COMMUNITY_CATEGORIES } from "../data/seed";

export default function Home() {
  const { t, locale } = useI18n();
  const tts = useTTS();
  const { user } = useUser();
  const { data: progress } = useAsync(getProgress);
  const { data: sentences } = useAsync(getSentences);
  const { data: posts } = useAsync(getPosts);

  if (!progress || !sentences) {
    return (
      <div className="page flex items-center justify-center py-24">
        <span className="text-3xl">🌸</span>
      </div>
    );
  }

  // 오늘의 한국어: 날짜 기반으로 매일 다른 문장
  const dayIndex = new Date(todayKey()).getDate() % sentences.length;
  const today = sentences[dayIndex];

  // 이어서 학습하기
  const lastCat = LEARN_CATEGORIES.find((c) => c.id === progress.lastCategoryId);
  const catSentences = lastCat ? sentences.filter((s) => s.categoryId === lastCat.id) : [];
  const catDone = lastCat
    ? catSentences.filter((s) => progress.completedSentenceIds.includes(s.id)).length
    : 0;

  // 인기 글: 좋아요 순 3개
  const hotPosts = (posts ?? [])
    .filter((p) => !p.hidden)
    .sort((a, b) => b.likes.length - a.likes.length)
    .slice(0, 3);

  const article = PARENTING_ARTICLES[new Date().getDate() % PARENTING_ARTICLES.length];

  const quick = [
    { icon: "🏥", label: t("qmHospital"), to: "/learn/hospital" },
    { icon: "🏫", label: t("qmDaycare"), to: "/learn/daycare" },
    { icon: "🛒", label: t("qmDaily"), to: "/learn/daily" },
    { icon: "📝", label: t("qmQuiz"), to: "/quiz" },
    { icon: "🎤", label: t("qmPractice"), to: "/practice" },
    { icon: "🗣️", label: t("qmLangDev"), to: "/parenting" },
    { icon: "🔥", label: t("qmHot"), to: "/community" },
    { icon: "📍", label: t("qmMeetup"), to: "/community/cat/meetup" },
  ];

  return (
    <div className="page">
      {/* 상단 */}
      <header className="mb-4 flex items-center justify-between rise">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>🌸</span>
          <span className="text-xl font-bold tracking-tight text-coral-deep">KOMOM</span>
        </div>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          <button aria-label={t("notice")} className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card">🔔</button>
        </div>
      </header>

      <div className="rise">
        <p className="text-lg font-bold">
          {locale === "vi" ? `Xin chào, ${user?.nickname}!` : `${user?.nickname}${t("greeting")}`} 👋
        </p>
        <p className="text-sm text-ink-soft">{t("greetingSub")}</p>
      </div>

      {/* 오늘의 한국어 */}
      <h2 className="section-title rise-1">☀️ {t("todayKorean")}</h2>
      <div className="rise-1">
        <SentenceCard sentence={today} tts={tts} progress={progress} />
      </div>

      {/* 빠른 메뉴 */}
      <h2 className="section-title rise-2">⚡ {t("quickMenu")}</h2>
      <div className="grid grid-cols-3 gap-2.5 rise-2">
        {quick.map((q) => (
          <Link key={q.label} to={q.to}
            className="card flex flex-col items-center gap-1.5 !p-3 text-center transition active:scale-[0.97]">
            <span className="text-2xl" aria-hidden>{q.icon}</span>
            <span className="text-[12px] font-semibold leading-tight">{q.label}</span>
          </Link>
        ))}
      </div>

      {/* 이어서 학습하기 */}
      {lastCat && (
        <>
          <h2 className="section-title rise-3">📖 {t("continueLearning")}</h2>
          <Link to={`/learn/${lastCat.id}`} className="card flex items-center gap-3 rise-3">
            <span className="text-3xl" aria-hidden>{lastCat.icon}</span>
            <div className="flex-1">
              <p className="font-bold">{lastCat.name[locale]}</p>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-coral-pale" role="progressbar"
                aria-valuenow={catDone} aria-valuemax={catSentences.length}>
                <div className="h-full rounded-full bg-coral transition-all"
                  style={{ width: `${(catDone / Math.max(catSentences.length, 1)) * 100}%` }} />
              </div>
              <p className="mt-1 text-xs text-ink-soft">
                {t("progress")} {catDone}/{catSentences.length}
              </p>
            </div>
            <span className="text-coral">→</span>
          </Link>
        </>
      )}

      {/* 인기 커뮤니티 글 */}
      <h2 className="section-title rise-3">🔥 {t("popularPosts")}</h2>
      <div className="space-y-2 rise-3">
        {hotPosts.map((p) => {
          const cat = COMMUNITY_CATEGORIES.find((c) => c.id === p.categoryId);
          return (
            <Link key={p.id} to={`/community/post/${p.id}`} className="card flex items-center gap-3 !py-3">
              <span className="text-xl" aria-hidden>{cat?.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.title}</p>
                <p className="text-xs text-ink-faint">
                  {cat?.name[locale]} · ❤️ {p.likes.length}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 오늘의 육아정보 */}
      <h2 className="section-title rise-3">🍼 {t("todayParenting")}</h2>
      <Link to={`/parenting/${article.id}`} className="card block bg-mint-soft rise-3">
        <span className="chip bg-white text-mint-deep">{article.category[locale]}</span>
        <p className="mt-2 flex items-start gap-2 font-bold">
          <span aria-hidden>{article.emoji}</span> {article.title[locale]}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{article.body[locale]}</p>
      </Link>
    </div>
  );
}
