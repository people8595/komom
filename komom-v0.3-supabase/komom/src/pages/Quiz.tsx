/**
 * 한국어 퀴즈
 * ─────────────────────────────────────────────
 * 문제 유형 3가지 (학습 문장에서 자동 출제):
 *   meaning   한국어 문장 → 뜻(번역) 고르기
 *   reverse   뜻(번역) → 한국어 문장 고르기
 *   listening 음성 듣고 → 뜻 고르기 (문장 숨김)
 * 4지선다 · 5문제 · 즉시 정답 피드백 · 결과 저장(bestScore)
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { PageHeader, Empty } from "../components/Shared";
import { useTTS } from "../lib/useTTS";
import { LEARN_CATEGORIES } from "../data/seed";
import { getSentences, addQuizResult, bestQuizScores } from "../lib/db";
import { useAsync } from "../lib/useAsync";
import type { Sentence } from "../types";

const QUIZ_SIZE = 5;
const CHOICES = 4;

type QType = "meaning" | "reverse" | "listening";
interface Question {
  type: QType;
  answer: Sentence;
  choices: Sentence[]; // 정답 포함, 섞임
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 문장 풀에서 퀴즈 문제 생성 */
function buildQuiz(pool: Sentence[], all: Sentence[]): Question[] {
  const picked = shuffle(pool).slice(0, QUIZ_SIZE);
  const types: QType[] = ["meaning", "reverse", "listening"];
  return picked.map((answer, i) => {
    // 오답 보기: 같은 카테고리 우선, 부족하면 전체에서 보충
    const others = shuffle(all.filter((s) => s.id !== answer.id));
    const sameCat = others.filter((s) => s.categoryId === answer.categoryId);
    const wrong = [...sameCat, ...others.filter((s) => s.categoryId !== answer.categoryId)]
      .slice(0, CHOICES - 1);
    return { type: types[i % types.length], answer, choices: shuffle([answer, ...wrong]) };
  });
}

/* ── 퀴즈 홈: 카테고리 선택 ─────────────────── */
export function QuizHome() {
  const { t, locale } = useI18n();
  const { data: sentences } = useAsync(getSentences);
  const { data: bests } = useAsync(bestQuizScores);
  if (!sentences) {
    return <div className="page flex items-center justify-center py-24"><span className="text-3xl">🌸</span></div>;
  }
  const cats = LEARN_CATEGORIES.filter(
    (c) => sentences.filter((s) => s.categoryId === c.id).length >= 2
  );
  return (
    <div className="page !pt-0">
      <PageHeader title={`📝 ${t("quizTitle")}`} />
      <p className="mb-3 text-sm text-ink-soft rise">{t("quizIntro")}</p>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/quiz/all" className="card flex flex-col gap-1.5 !bg-coral !text-white transition active:scale-[0.97] rise">
          <span className="text-3xl" aria-hidden>🎲</span>
          <span className="font-bold">{t("quizAll")}</span>
          <BestBadge best={bests?.["all"]} light />
        </Link>
        {cats.map((c, i) => (
          <Link key={c.id} to={`/quiz/${c.id}`}
            className={`card flex flex-col gap-1.5 transition active:scale-[0.97] rise-${Math.min((i + 1) % 4, 3)}`}>
            <span className="text-3xl" aria-hidden>{c.icon}</span>
            <span className="font-bold">{c.name[locale]}</span>
            <BestBadge best={bests?.[c.id]} />
          </Link>
        ))}
      </div>
    </div>
  );
}

function BestBadge({ best, light }: { best?: number; light?: boolean }) {
  const { t } = useI18n();
  return (
    <span className={`text-xs ${light ? "text-white/80" : "text-ink-faint"}`}>
      {best === undefined ? t("quizNoRecord") : `🏆 ${t("quizBest")} ${best}%`}
    </span>
  );
}

/* ── 퀴즈 플레이 ───────────────────────────── */
export function QuizPlay() {
  const { categoryId = "all" } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const tts = useTTS();

  const { data: all } = useAsync(getSentences);
  const pool = all ? (categoryId === "all" ? all : all.filter((s) => s.categoryId === categoryId)) : [];

  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null); // 선택한 문장 id
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // 문장 로드 후 문제 생성
  useEffect(() => {
    if (all && pool.length >= 2) setQuestions(buildQuiz(pool, all));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, categoryId]);

  if (!all || !questions.length) {
    if (all && pool.length < 2) {
      return (
        <div className="page !pt-0">
          <PageHeader title={`📝 ${t("quizTitle")}`} />
          <Empty msg={t("quizNotEnough")} />
        </div>
      );
    }
    return <div className="page flex items-center justify-center py-24"><span className="text-3xl">🌸</span></div>;
  }
  const q = questions[idx];
  const answered = selected !== null;
  const correct = answered && selected === q.answer.id;

  const trOf = (s: Sentence) => s.translations[locale === "ko" ? "vi" : locale] ?? s.translations.vi ?? s.ko;
  /** 보기 텍스트: meaning/listening은 번역, reverse는 한국어 */
  const choiceText = (s: Sentence) => (q.type === "reverse" ? s.ko : trOf(s));

  const pick = (id: string) => {
    if (answered) return;
    tts.stop();
    setSelected(id);
    if (id === q.answer.id) setScore((v) => v + 1);
  };

  const next = () => {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      setSelected(null);
    } else {
      void addQuizResult({
        date: new Date().toISOString(),
        categoryId,
        score, // pick()에서 이미 반영됨
        total: questions.length,
      });
      setFinished(true);
    }
  };

  const retry = () => {
    setQuestions(buildQuiz(pool, all));
    setIdx(0); setSelected(null); setScore(0); setFinished(false);
  };

  /* ── 결과 화면 ── */
  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="page !pt-0">
        <PageHeader title={`📝 ${t("quizTitle")}`} />
        <div className="card mt-6 flex flex-col items-center gap-3 py-8 text-center rise">
          <span className="text-5xl" aria-hidden>{pct === 100 ? "🎉" : pct >= 60 ? "😊" : "💪"}</span>
          <p className="text-2xl font-bold text-coral-deep">{score} / {questions.length}</p>
          <p className="text-sm text-ink-soft">
            {pct === 100 ? t("quizPerfect") : pct >= 60 ? t("quizGood") : t("quizTryMore")}
          </p>
          <div className="mt-2 flex w-full flex-col gap-2">
            <button className="btn-primary w-full" onClick={retry}>🔄 {t("quizRetry")}</button>
            <button className="btn-secondary w-full" onClick={() => navigate("/quiz")}>{t("quizOtherCat")}</button>
          </div>
        </div>
      </div>
    );
  }

  /* ── 문제 화면 ── */
  return (
    <div className="page !pt-0">
      <PageHeader title={`📝 ${t("quizTitle")}`} />

      {/* 진행 표시 */}
      <div className="mb-3 flex items-center gap-2 rise">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-coral-pale">
          <div className="h-full rounded-full bg-coral transition-all"
            style={{ width: `${((idx + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        <span className="text-xs font-semibold text-ink-faint">{idx + 1} / {questions.length}</span>
      </div>

      {/* 문제 */}
      <div className="card rise">
        <p className="mb-2 text-xs font-semibold text-coral-deep">
          {q.type === "meaning" && `Q${idx + 1}. ${t("quizQMeaning")}`}
          {q.type === "reverse" && `Q${idx + 1}. ${t("quizQReverse")}`}
          {q.type === "listening" && `Q${idx + 1}. ${t("quizQListening")}`}
        </p>

        {q.type === "meaning" && <p className="text-lg font-bold leading-snug">{q.answer.ko}</p>}
        {q.type === "reverse" && <p className="text-lg font-bold leading-snug">{trOf(q.answer)}</p>}
        {q.type === "listening" && (
          <div className="flex flex-col items-center gap-2 py-2">
            {answered && <p className="text-lg font-bold">{q.answer.ko}</p>}
            <div className="flex gap-2">
              <button className={`btn-primary ${tts.speakingId === "quiz" ? "speaking" : ""}`}
                onClick={() => tts.speak("quiz", q.answer.ko, 1, q.answer.audioUrl)}>
                🔊 {t("listen")}
              </button>
              <button className="btn-secondary"
                onClick={() => tts.speak("quiz-slow", q.answer.ko, 0.6, q.answer.audioUrl)}>
                🐢 {t("listenSlow")}
              </button>
            </div>
            {!tts.supported && <p className="text-xs text-ink-faint">{t("noTts")}</p>}
          </div>
        )}
      </div>

      {/* 보기 */}
      <div className="mt-3 space-y-2">
        {q.choices.map((c) => {
          const isAnswer = c.id === q.answer.id;
          const isPicked = selected === c.id;
          let cls = "card w-full text-left transition active:scale-[0.99]";
          if (answered && isAnswer) cls += " !bg-mint-soft ring-2 ring-mint";
          else if (answered && isPicked) cls += " !bg-coral-pale ring-2 ring-coral";
          return (
            <button key={c.id} className={cls} disabled={answered} onClick={() => pick(c.id)}>
              <span className="text-[15px] leading-snug">{choiceText(c)}</span>
              {answered && isAnswer && <span className="ml-1.5 text-mint-deep">✓</span>}
              {answered && isPicked && !isAnswer && <span className="ml-1.5 text-coral-deep">✗</span>}
            </button>
          );
        })}
      </div>

      {/* 피드백 + 다음 */}
      {answered && (
        <div className="mt-3 rise">
          <p className={`mb-2 text-center text-sm font-bold ${correct ? "text-mint-deep" : "text-coral-deep"}`}>
            {correct ? `⭕ ${t("quizCorrect")}` : `❌ ${t("quizWrong")}`}
          </p>
          {!correct && (
            <p className="mb-2 text-center text-xs text-ink-soft">
              {q.answer.ko} = {trOf(q.answer)}
            </p>
          )}
          <button className="btn-primary w-full" onClick={next}>
            {idx + 1 < questions.length ? `${t("quizNext")} →` : `${t("quizFinish")} 🏁`}
          </button>
        </div>
      )}
    </div>
  );
}
