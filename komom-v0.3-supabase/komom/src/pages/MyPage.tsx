/** 마이페이지: 프로필 / 학습기록 / 즐겨찾기 / 설정 / 탈퇴 */
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useI18n, SUPPORTED_LOCALES } from "../i18n";
import { PageHeader } from "../components/Shared";
import { getProgress, getSentences, getStreak, todayKey, logout as dbLogout, withdrawUser } from "../lib/db";
import { useAsync } from "../lib/useAsync";
import { useUser } from "../lib/UserContext";
import { CHILD_AGE_GROUPS } from "../data/seed";

export default function MyPage({ onLogout }: { onLogout: () => void }) {
  const { t, locale, setLocale } = useI18n();
  const nav = useNavigate();
  const { user, setUser } = useUser();
  const { data: progress } = useAsync(getProgress);
  const { data: sentences } = useAsync(getSentences);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!user || !progress || !sentences) {
    return <div className="page flex items-center justify-center py-24"><span className="text-3xl">🌸</span></div>;
  }
  const total = sentences.length;
  const done = progress.completedSentenceIds.length;
  const todayCount = progress.dailyLog[todayKey()] ?? 0;
  const streak = getStreak(progress);

  const levelLabel = {
    new: t("levelNew"), beginner: t("levelBeginner"),
    intermediate: t("levelInter"), advanced: t("levelAdv"),
  }[user.koreanLevel];
  const ageGroup = CHILD_AGE_GROUPS.find((g) => g.id === user.childAgeGroup);

  const logout = async () => {
    if (busy) return; setBusy(true);
    await dbLogout();
    setUser(null); onLogout(); nav("/", { replace: true });
  };
  const withdraw = async () => {
    if (busy) return; setBusy(true);
    await withdrawUser();
    setUser(null); onLogout(); nav("/", { replace: true });
  };

  return (
    <div className="page !pt-0">
      <PageHeader title={`👤 ${t("myPage")}`} back={false} />

      {/* 프로필 */}
      <div className="card flex items-center gap-4 rise">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-coral-soft text-3xl" aria-hidden>🌸</div>
        <div>
          <p className="text-lg font-bold">{user.nickname} {user.isAdmin && <span className="chip bg-coral text-white">admin</span>}</p>
          <p className="text-sm text-ink-soft">🇻🇳 · 📍 {user.region} · {levelLabel}</p>
          <p className="text-xs text-ink-faint">{t("childAge")}: {locale === "vi" ? ageGroup?.vi : ageGroup?.ko}</p>
        </div>
      </div>

      {/* 학습 기록 */}
      <h2 className="section-title">📊 {t("learningRecord")}</h2>
      <div className="grid grid-cols-3 gap-2.5 rise-1">
        <div className="card !p-3 text-center">
          <p className="text-2xl font-bold text-coral-deep">{todayCount}</p>
          <p className="text-[11px] text-ink-soft">{t("todayCount")}</p>
        </div>
        <div className="card !p-3 text-center">
          <p className="text-2xl font-bold text-coral-deep">{streak}<span className="text-sm">{t("days")}</span></p>
          <p className="text-[11px] text-ink-soft">{t("streak")}</p>
        </div>
        <div className="card !p-3 text-center">
          <p className="text-2xl font-bold text-coral-deep">{total ? Math.round((done / total) * 100) : 0}%</p>
          <p className="text-[11px] text-ink-soft">{t("totalProgress")}</p>
        </div>
      </div>

      {/* 메뉴 */}
      <div className="mt-5 space-y-2 rise-2">
        <Link to="/favorites" className="card flex items-center justify-between !py-3.5">
          ⭐ {t("favorites")} <span className="text-ink-faint">→</span>
        </Link>
        {user.isAdmin && (
          <Link to="/admin" className="card flex items-center justify-between !py-3.5 !bg-coral-soft">
            🛠️ {t("adminPage")} <span className="text-ink-faint">→</span>
          </Link>
        )}
        <div className="card !py-3.5">
          <p className="mb-2 font-semibold">🌐 {t("languageSetting")}</p>
          <div className="flex gap-2">
            {SUPPORTED_LOCALES.map((l) => (
              <button key={l.code} onClick={() => setLocale(l.code)}
                className={`chip ${locale === l.code ? "bg-coral text-white" : "bg-coral-pale text-ink-soft"}`}>
                {l.flag} {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="card space-y-2.5 !py-3.5 text-sm text-ink-soft">
          <p>📢 {t("notice")}</p>
          <p>✉️ {t("contact")}</p>
          <p>📄 {t("terms")} · {t("privacy")}</p>
        </div>
        <button className="btn-secondary w-full" disabled={busy} onClick={() => void logout()}>{t("logout")}</button>

        {/* 회원 탈퇴 (게시글 처리 방식 안내 포함) */}
        {!confirmWithdraw ? (
          <button className="w-full py-2 text-center text-xs text-ink-faint underline" onClick={() => setConfirmWithdraw(true)}>
            {t("withdraw")}
          </button>
        ) : (
          <div className="card !bg-sunny-soft rise">
            <p className="text-xs leading-relaxed text-ink-soft">{t("withdrawNotice")}</p>
            <div className="mt-3 flex gap-2">
              <button className="btn-ghost flex-1 !bg-white" onClick={() => setConfirmWithdraw(false)}>{t("cancel")}</button>
              <button className="btn-ghost flex-1 !bg-coral !text-white" disabled={busy} onClick={() => void withdraw()}>{t("withdraw")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
