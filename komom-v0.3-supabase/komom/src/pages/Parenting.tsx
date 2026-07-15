/** 육아정보: 목록 / 상세 (이중언어, 출처·작성일, 발달 개인차 안내) */
import { Link, useParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { PageHeader, Empty } from "../components/Shared";
import { PARENTING_ARTICLES } from "../data/seed";

export function ParentingHome() {
  const { t, locale } = useI18n();
  return (
    <div className="page !pt-0">
      <PageHeader title={`🍼 ${t("parenting")}`} back={false} />
      <div className="space-y-3">
        {PARENTING_ARTICLES.map((a, i) => (
          <Link key={a.id} to={`/parenting/${a.id}`}
            className={`card block transition active:scale-[0.99] rise-${Math.min(i, 3)}`}>
            <span className="chip bg-mint-soft text-mint-deep">{a.category[locale]}</span>
            <p className="mt-2 flex items-start gap-2 font-bold">
              <span aria-hidden>{a.emoji}</span> {a.title[locale]}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{a.body[locale]}</p>
            <p className="mt-2 text-xs text-ink-faint">{t("source")}: {a.source} · {a.writtenAt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ParentingDetail() {
  const { articleId } = useParams();
  const { t, locale } = useI18n();
  const a = PARENTING_ARTICLES.find((x) => x.id === articleId);
  if (!a) return <div className="page"><PageHeader title="🍼" /><Empty msg={t("empty")} /></div>;
  const other = locale === "ko" ? "vi" : "ko";
  return (
    <div className="page !pt-0">
      <PageHeader title={a.category[locale]} />
      <article className="card rise">
        <h1 className="flex items-start gap-2 text-xl font-bold leading-snug">
          <span aria-hidden>{a.emoji}</span> {a.title[locale]}
        </h1>
        <p className="mt-1 text-sm text-ink-faint">{a.title[other]}</p>
        <p className="mt-4 whitespace-pre-wrap leading-relaxed">{a.body[locale]}</p>
        <details className="mt-4 rounded-btn bg-coral-pale p-3">
          <summary className="cursor-pointer text-sm font-semibold text-coral-deep">
            {other === "vi" ? "🇻🇳 Tiếng Việt" : "🇰🇷 한국어"}
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{a.body[other]}</p>
        </details>
        <p className="mt-4 text-xs text-ink-faint">
          {t("source")}: {a.source} · {t("writtenAt")}: {a.writtenAt}
        </p>
      </article>
      {/* 발달 개인차 · 진단 대체 아님 안내 (필수) */}
      <p className="mt-3 rounded-btn bg-sunny-soft p-3 text-xs leading-relaxed text-ink-soft rise-1">
        ℹ️ {t("devNotice")}
      </p>
    </div>
  );
}
