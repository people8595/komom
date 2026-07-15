/** 관리자 페이지 (MVP 기본형): 학습자료 등록 + 게시글 숨김/삭제 관리 */
import { useState } from "react";
import { useI18n } from "../i18n";
import { PageHeader, Empty } from "../components/Shared";
import { LEARN_CATEGORIES, COMMUNITY_CATEGORIES } from "../data/seed";
import { addSentence, getPosts, updatePost, uid } from "../lib/db";
import { useAsync } from "../lib/useAsync";
import { useUser } from "../lib/UserContext";

export default function Admin() {
  const { t, locale } = useI18n();
  const { user } = useUser();
  const [tab, setTab] = useState<"lessons" | "posts">("lessons");

  // 학습자료 등록 폼
  const [catId, setCatId] = useState(LEARN_CATEGORIES[0].id);
  const [ko, setKo] = useState("");
  const [vi, setVi] = useState("");
  const [situationKo, setSituationKo] = useState("");
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [audioUrl, setAudioUrl] = useState("");
  const [saved, setSaved] = useState("");
  const { data: postData, reload } = useAsync(getPosts);

  if (!user?.isAdmin) {
    return (
      <div className="page !pt-0">
        <PageHeader title="🛠️" />
        <Empty msg="관리자만 접근할 수 있습니다 / Chỉ dành cho quản trị viên" />
      </div>
    );
  }

  const submitSentence = async () => {
    if (!ko.trim() || !vi.trim()) return;
    await addSentence({
      id: `admin-${uid()}`, categoryId: catId, order: 999, difficulty,
      ko: ko.trim(),
      translations: { vi: vi.trim() },
      keyWords: [],
      situation: { ko: situationKo.trim(), vi: "" },
      audioUrl: audioUrl.trim() || undefined, // MP3 등록 시 TTS 대신 우선 재생
    });
    setKo(""); setVi(""); setSituationKo(""); setAudioUrl("");
    setSaved("✓ 등록되었습니다. 해당 카테고리에서 확인하세요.");
  };

  const posts = [...(postData ?? [])].sort((a, b) => b.reportCount - a.reportCount);

  return (
    <div className="page !pt-0">
      <PageHeader title={`🛠️ ${t("adminPage")}`} />
      <div className="mb-4 flex gap-2">
        <button className={`chip flex-1 justify-center !py-2.5 ${tab === "lessons" ? "bg-coral text-white" : "bg-white shadow-card"}`}
          onClick={() => setTab("lessons")}>📖 {t("adminLessons")}</button>
        <button className={`chip flex-1 justify-center !py-2.5 ${tab === "posts" ? "bg-coral text-white" : "bg-white shadow-card"}`}
          onClick={() => setTab("posts")}>💬 {t("adminPosts")}</button>
      </div>

      {tab === "lessons" && (
        <div className="card space-y-3 rise">
          <h2 className="font-bold">➕ {t("addSentence")}</h2>
          <div>
            <span className="label">{t("category")}</span>
            <div className="flex flex-wrap gap-1.5">
              {LEARN_CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setCatId(c.id)}
                  className={`chip ${catId === c.id ? "bg-mint text-white" : "bg-mint-soft text-ink-soft"}`}>
                  {c.icon} {c.name[locale]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="ako">{t("koreanText")} *</label>
            <input id="ako" className="input" value={ko} onChange={(e) => setKo(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="avi">{t("vietnameseText")} *</label>
            <input id="avi" className="input" value={vi} onChange={(e) => setVi(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="asit">{t("situation")}</label>
            <input id="asit" className="input" value={situationKo} onChange={(e) => setSituationKo(e.target.value)} />
          </div>
          <div>
            <span className="label">{t("difficulty")}</span>
            <div className="flex gap-2">
              {([1, 2, 3] as const).map((d) => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`chip ${difficulty === d ? "bg-sunny text-white" : "bg-sunny-soft text-ink-soft"}`}>
                  {[t("diffEasy"), t("diffMid"), t("diffHard")][d - 1]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="aurl">MP3 URL (선택 — 등록 시 TTS 대신 재생)</label>
            <input id="aurl" className="input" value={audioUrl} placeholder="https://..." onChange={(e) => setAudioUrl(e.target.value)} />
          </div>
          <button className="btn-primary w-full" disabled={!ko.trim() || !vi.trim()} onClick={() => void submitSentence()}>
            {t("save")}
          </button>
          {saved && <p className="text-sm text-mint-deep">{saved}</p>}
        </div>
      )}

      {tab === "posts" && (
        <div className="space-y-2.5 rise">
          {posts.map((p) => {
            const cat = COMMUNITY_CATEGORIES.find((c) => c.id === p.categoryId);
            return (
              <div key={p.id} className={`card !py-3 ${p.hidden ? "opacity-50" : ""}`}>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="chip bg-coral-pale text-coral-deep !py-0.5">{cat?.icon} {cat?.name[locale]}</span>
                  {p.reportCount > 0 && <span className="chip bg-coral text-white !py-0.5">🚨 {t("reported")} {p.reportCount}</span>}
                  {p.hidden && <span className="chip bg-ink-faint text-white !py-0.5">{t("hidden")}</span>}
                </div>
                <p className="mt-1 font-semibold">{p.title}</p>
                <p className="line-clamp-1 text-sm text-ink-soft">{p.content}</p>
                <div className="mt-2 flex gap-2">
                  <button className="btn-ghost !min-h-0 !py-1.5 text-xs"
                    onClick={() => { void updatePost(p.id, { hidden: !p.hidden }).then(reload); }}>
                    {p.hidden ? "👁 " + t("unhidePost") : "🙈 " + t("hidePost")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
