/** 언어 선택 + 로그인/회원가입 (로컬 모드: localStorage / Supabase 모드: 익명 로그인 + 프로필) */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useI18n, SUPPORTED_LOCALES, type Locale } from "../i18n";
import { signup } from "../lib/db";
import { useUser } from "../lib/UserContext";
import { REGIONS, CHILD_AGE_GROUPS } from "../data/seed";
import { LocaleToggle } from "../components/Shared";

export function LanguageSelect({ onDone }: { onDone: () => void }) {
  const { setLocale, t } = useI18n();
  const [picked, setPicked] = useState<Locale | null>(null);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-10">
      <div className="text-center rise">
        <div className="mb-3 text-6xl">🌸</div>
        <h1 className="text-4xl font-bold tracking-tight text-coral-deep">KOMOM</h1>
        <p className="mt-2 text-sm text-ink-soft">한국에 사는 외국인 엄마를 위한 모든 것</p>
        <p lang="vi" className="text-sm text-ink-soft">Mọi điều mẹ nước ngoài cần khi sống tại Hàn Quốc</p>
      </div>
      <div className="w-full space-y-3 rise-1">
        <p className="text-center font-semibold">
          사용할 언어를 선택해 주세요
          <br />
          <span lang="vi" className="text-sm text-ink-soft">Vui lòng chọn ngôn ngữ</span>
        </p>
        {SUPPORTED_LOCALES.map((l) => (
          <button
            key={l.code}
            onClick={() => {
              setPicked(l.code);
              setLocale(l.code);
            }}
            className={`flex w-full items-center gap-3 rounded-card border-2 bg-white p-4 text-lg font-semibold transition active:scale-[0.98] ${
              picked === l.code ? "border-coral shadow-card" : "border-transparent"
            }`}
          >
            <span className="text-2xl">{l.flag}</span> {l.label}
            {picked === l.code && <span className="ml-auto text-coral">✓</span>}
          </button>
        ))}
      </div>
      <button className="btn-primary w-full rise-2" disabled={!picked} onClick={onDone}>
        {t("start")} →
      </button>
    </div>
  );
}

export function Login({ onDone }: { onDone: () => void }) {
  const { t, locale } = useI18n();
  const nav = useNavigate();
  const [nickname, setNickname] = useState("");
  const [region, setRegion] = useState(REGIONS[0]);
  const [level, setLevel] = useState<"new" | "beginner" | "intermediate" | "advanced">("beginner");
  const [childAge, setChildAge] = useState(CHILD_AGE_GROUPS[2].id);
  const [agreed, setAgreed] = useState(false);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const { setUser } = useUser();

  const levels = [
    { id: "new", label: t("levelNew") },
    { id: "beginner", label: t("levelBeginner") },
    { id: "intermediate", label: t("levelInter") },
    { id: "advanced", label: t("levelAdv") },
  ] as const;

  const submit = async () => {
    if (!nickname.trim() || !agreed || saving) return;
    setSaving(true);
    try {
      const user = await signup({
        nickname: nickname.trim(),
        country: "VN",
        locale,
        region,
        koreanLevel: level,
        childAgeGroup: childAge,
        // 데모(로컬 모드) 편의: 닉네임 admin → 관리자. Supabase 모드에선 DB에서 is_admin 수동 지정
        isAdmin: nickname.trim().toLowerCase() === "admin",
      });
      setUser(user);
      onDone();
      nav("/", { replace: true });
    } catch {
      setNotice("가입에 실패했어요. 네트워크를 확인하고 다시 시도해 주세요. / Đăng ký thất bại, vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen px-5 py-8">
      <div className="mb-6 flex items-center justify-between rise">
        <h1 className="text-2xl font-bold text-coral-deep">🌸 {t("signup")}</h1>
        <LocaleToggle />
      </div>

      <div className="space-y-2 rise-1">
        <button className="btn-secondary w-full !bg-[#FEE500] !text-[#3D1D1C]" onClick={() => setNotice(t("socialSoon"))}>
          💬 {t("loginKakao")}
        </button>
        <button className="btn-secondary w-full !bg-white shadow-card !text-ink" onClick={() => setNotice(t("socialSoon"))}>
          G {t("loginGoogle")}
        </button>
        {notice && <p className="text-center text-xs text-ink-soft">{notice}</p>}
        <div className="flex items-center gap-3 py-2 text-xs text-ink-faint">
          <div className="h-px flex-1 bg-coral-soft" /> {t("loginEmail")} <div className="h-px flex-1 bg-coral-soft" />
        </div>
      </div>

      <div className="space-y-4 rise-2">
        <div>
          <label className="label" htmlFor="nick">{t("nickname")} *</label>
          <input id="nick" className="input" value={nickname} placeholder={t("nicknamePh")}
            onChange={(e) => setNickname(e.target.value)} maxLength={20} />
        </div>
        <div>
          <span className="label">{t("region")}</span>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button key={r} onClick={() => setRegion(r)}
                className={`chip ${region === r ? "bg-coral text-white" : "bg-white shadow-card text-ink-soft"}`}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">{t("koreanLevel")}</span>
          <div className="grid grid-cols-2 gap-2">
            {levels.map((l) => (
              <button key={l.id} onClick={() => setLevel(l.id)}
                className={`rounded-btn py-3 text-sm font-semibold ${level === l.id ? "bg-mint text-white" : "bg-white shadow-card text-ink-soft"}`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">{t("childAge")}</span>
          <div className="flex flex-wrap gap-2">
            {CHILD_AGE_GROUPS.map((g) => (
              <button key={g.id} onClick={() => setChildAge(g.id)}
                className={`chip ${childAge === g.id ? "bg-sunny text-white" : "bg-white shadow-card text-ink-soft"}`}>
                {locale === "vi" ? g.vi : g.ko}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-coral" />
          <span>{t("agreeTerms")}</span>
        </label>
        <button className="btn-primary w-full" disabled={!nickname.trim() || !agreed || saving} onClick={() => void submit()}>
          {t("start")} 🌱
        </button>
        <p className="text-center text-[11px] leading-relaxed text-ink-faint">
          자녀의 실명·생년월일은 수집하지 않으며, 지역은 시·도 단위로만 저장됩니다.
          <br />
          <span lang="vi">Không thu thập tên thật · ngày sinh của con; khu vực chỉ lưu ở cấp tỉnh/thành.</span>
        </p>
      </div>
    </div>
  );
}
