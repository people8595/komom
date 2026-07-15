/** 커뮤니티: 게시판 홈 / 글 목록 / 글 상세(번역·댓글·좋아요·신고) / 글쓰기 */
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useI18n } from "../i18n";
import { PageHeader, Empty } from "../components/Shared";
import { COMMUNITY_CATEGORIES, REGIONS } from "../data/seed";
import {
  getPosts, getComments, getCommentCounts, addPost, addComment, toggleLike, reportPost, uid,
} from "../lib/db";
import { useAsync } from "../lib/useAsync";
import { useUser } from "../lib/UserContext";
import { translateMany } from "../lib/translate";
import type { Post } from "../types";

const timeAgo = (iso: string, locale: string) => {
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3600000);
  if (h < 1) return locale === "vi" ? "vừa xong" : "방금 전";
  if (h < 24) return locale === "vi" ? `${h} giờ trước` : `${h}시간 전`;
  const d = Math.floor(h / 24);
  return locale === "vi" ? `${d} ngày trước` : `${d}일 전`;
};

function PostRow({ post, commentCount = 0 }: { post: Post; commentCount?: number }) {
  const { locale } = useI18n();
  const cat = COMMUNITY_CATEGORIES.find((c) => c.id === post.categoryId);
  const comments = commentCount;
  return (
    <Link to={`/community/post/${post.id}`} className="card block !py-3 transition active:scale-[0.99]">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-ink-faint">
        <span className="chip bg-coral-pale text-coral-deep !py-0.5">{cat?.icon} {cat?.name[locale]}</span>
        {post.region && <span className="chip bg-mint-soft text-mint-deep !py-0.5">📍 {post.region}</span>}
      </div>
      <p className="font-semibold">{post.title}</p>
      <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{post.content}</p>
      <p className="mt-1.5 text-xs text-ink-faint">
        {post.anonymous ? (locale === "vi" ? "Ẩn danh" : "익명") : post.authorNickname} · {timeAgo(post.createdAt, locale)} · ❤️ {post.likes.length} · 💬 {comments}
      </p>
    </Link>
  );
}

export function CommunityHome() {
  const { t, locale } = useI18n();
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const { data: allPosts, loading } = useAsync(getPosts);
  const { data: counts } = useAsync(getCommentCounts);
  const posts = (allPosts ?? [])
    .filter((p) => !p.hidden && (!activeCat || p.categoryId === activeCat))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className="page !pt-0">
      <PageHeader title={`💬 ${t("community")}`} back={false} />
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => setActiveCat(null)}
          className={`chip shrink-0 ${!activeCat ? "bg-coral text-white" : "bg-white shadow-card text-ink-soft"}`}>
          {t("seeAll")}
        </button>
        {COMMUNITY_CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setActiveCat(c.id)}
            className={`chip shrink-0 ${activeCat === c.id ? "bg-coral text-white" : "bg-white shadow-card text-ink-soft"}`}>
            {c.icon} {c.name[locale]}
          </button>
        ))}
      </div>
      <p className="mb-3 rounded-btn bg-sunny-soft p-2.5 text-xs leading-relaxed text-ink-soft">{t("medNotice")}</p>
      {loading ? (
        <div className="flex justify-center py-16"><span className="text-3xl">🌸</span></div>
      ) : posts.length === 0 ? <Empty msg={t("empty")} /> : (
        <div className="space-y-2.5">{posts.map((p) => <PostRow key={p.id} post={p} commentCount={counts?.[p.id] ?? 0} />)}</div>
      )}
      <Link to="/community/write" aria-label={t("writePost")}
        className="fixed bottom-24 right-1/2 z-30 flex h-14 w-14 translate-x-[220px] items-center justify-center rounded-full bg-coral text-2xl text-white shadow-card max-[500px]:right-5 max-[500px]:translate-x-0">
        ✏️
      </Link>
    </div>
  );
}

/** 특정 카테고리 진입용 (홈 빠른메뉴 → 지역 모임 등) */
export function CommunityByCat() {
  const { catId } = useParams();
  const { t, locale } = useI18n();
  const cat = COMMUNITY_CATEGORIES.find((c) => c.id === catId);
  const { data: allPosts, loading } = useAsync(getPosts);
  const { data: counts } = useAsync(getCommentCounts);
  const posts = (allPosts ?? []).filter((p) => !p.hidden && p.categoryId === catId);
  return (
    <div className="page !pt-0">
      <PageHeader title={`${cat?.icon ?? "💬"} ${cat?.name[locale] ?? t("community")}`} />
      {loading ? (
        <div className="flex justify-center py-16"><span className="text-3xl">🌸</span></div>
      ) : posts.length === 0 ? <Empty msg={t("empty")} /> : (
        <div className="space-y-2.5">{posts.map((p) => <PostRow key={p.id} post={p} commentCount={counts?.[p.id] ?? 0} />)}</div>
      )}
    </div>
  );
}

export function PostDetail() {
  const { postId } = useParams();
  const { t, locale } = useI18n();
  const { user } = useUser();
  const [showTranslated, setShowTranslated] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [apiTr, setApiTr] = useState<{ title: string; body: string } | null>(null);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reportMsg, setReportMsg] = useState("");

  const { data: allPosts, loading, reload } = useAsync(getPosts);
  const { data: commentData, reload: reloadComments } = useAsync(
    () => getComments(postId), [postId]
  );

  const post = (allPosts ?? []).find((p) => p.id === postId);
  if (loading || !user) {
    return <div className="page flex items-center justify-center py-24"><span className="text-3xl">🌸</span></div>;
  }
  if (!post || post.hidden) return <div className="page"><PageHeader title="💬" /><Empty msg={t("empty")} /></div>;

  const cat = COMMUNITY_CATEGORIES.find((c) => c.id === post.categoryId);
  const comments = commentData ?? [];
  const roots = comments.filter((c) => !c.parentId);
  const liked = post.likes.includes(user.id);

  // 번역해서 보기
  // ① /api/translate (Papago/Google/DeepL) 호출 → ② 실패·미설정 시 데모 사전 번역 폴백
  const targetLocale = locale; // 사용자가 선택한 언어로 번역
  const demoTitle = targetLocale === "vi" ? post.translated?.titleVi : post.translated?.titleKo;
  const demoBody = targetLocale === "vi" ? post.translated?.vi : post.translated?.ko;
  const translatedTitle = apiTr?.title ?? demoTitle;
  const translatedBody = apiTr?.body ?? demoBody;

  const toggleTranslate = async () => {
    if (showTranslated) { setShowTranslated(false); return; }
    if (apiTr) { setShowTranslated(true); return; }
    setTranslating(true);
    const [trTitle, trBody] = await translateMany([post.title, post.content], targetLocale);
    setTranslating(false);
    if (trTitle && trBody) setApiTr({ title: trTitle, body: trBody });
    else if (!demoBody) { setReportMsg(t("translateFail")); return; } // API도 데모도 없음
    setShowTranslated(true);
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    await addComment({
      id: uid(), postId: post.id, parentId: replyTo ?? undefined,
      authorId: user.id, authorNickname: user.nickname, anonymous: false,
      content: commentText.trim(), createdAt: new Date().toISOString(),
    });
    setCommentText(""); setReplyTo(null); reloadComments();
  };

  return (
    <div className="page !pt-0">
      <PageHeader title={`${cat?.icon} ${cat?.name[locale]}`} />
      <article className="card rise">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-faint">
          {post.region && <span className="chip bg-mint-soft text-mint-deep !py-0.5">📍 {post.region}</span>}
          <span>{post.anonymous ? (locale === "vi" ? "Ẩn danh" : "익명") : post.authorNickname}</span>
          <span>· {timeAgo(post.createdAt, locale)}</span>
        </div>
        <h1 className="text-lg font-bold">{showTranslated && translatedTitle ? translatedTitle : post.title}</h1>
        <p className="mt-2 whitespace-pre-wrap leading-relaxed">
          {showTranslated && translatedBody ? translatedBody : post.content}
        </p>
        {showTranslated && <p className="mt-2 rounded-btn bg-sunny-soft p-2 text-xs text-ink-soft">🌐 {t("translateNotice")}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-ghost" disabled={translating} onClick={toggleTranslate}>
            🌐 {translating ? t("translating") : showTranslated ? t("viewOriginal") : t("translateView")}
          </button>
          <button className={`btn-ghost ${liked ? "!bg-coral !text-white" : ""}`} aria-pressed={liked}
            onClick={() => { void toggleLike(post.id, user.id).then(reload); }}>
            ❤️ {t("like")} {post.likes.length}
          </button>
          <button className="btn-ghost !bg-white shadow-card !text-ink-soft"
            onClick={() => { void reportPost(post.id); setReportMsg(t("reportDone")); }}>
            🚨 {t("report")}
          </button>
        </div>
        {reportMsg && <p className="mt-2 text-xs text-mint-deep">{reportMsg}</p>}
      </article>

      {/* 댓글 */}
      <h2 className="section-title">💬 {t("comments")} ({comments.length})</h2>
      <div className="space-y-2">
        {roots.map((c) => (
          <div key={c.id} className="card !py-3">
            <p className="text-xs font-semibold text-ink-soft">{c.authorNickname} <span className="font-normal text-ink-faint">· {timeAgo(c.createdAt, locale)}</span></p>
            <p className="mt-1 text-sm leading-relaxed">{c.content}</p>
            <button className="mt-1.5 text-xs font-semibold text-coral-deep" onClick={() => setReplyTo(c.id)}>
              ↳ {t("reply")}
            </button>
            {comments.filter((r) => r.parentId === c.id).map((r) => (
              <div key={r.id} className="ml-4 mt-2 rounded-btn bg-coral-pale p-2.5">
                <p className="text-xs font-semibold text-ink-soft">{r.authorNickname}</p>
                <p className="mt-0.5 text-sm">{r.content}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input className="input flex-1" value={commentText}
          placeholder={replyTo ? `↳ ${t("reply")}...` : t("writeComment")}
          onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void submitComment()} />
        <button className="btn-primary !min-h-0 px-4" onClick={() => void submitComment()} aria-label={t("save")}>➤</button>
      </div>
      {replyTo && (
        <button className="mt-1 text-xs text-ink-faint" onClick={() => setReplyTo(null)}>✕ {t("cancel")}</button>
      )}
    </div>
  );
}

export function WritePost() {
  const { t, locale } = useI18n();
  const nav = useNavigate();
  const { user } = useUser();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [catId, setCatId] = useState(COMMUNITY_CATEGORIES[0].id);
  const [region, setRegion] = useState<string>("");
  const [anonymous, setAnonymous] = useState(false);

  const submit = async () => {
    if (!title.trim() || !content.trim() || !user || saving) return;
    setSaving(true);
    await addPost({
      id: uid(), categoryId: catId, authorId: user.id,
      authorNickname: anonymous ? (locale === "vi" ? "Ẩn danh" : "익명") : user.nickname,
      anonymous, region: region || undefined,
      title: title.trim(), content: content.trim(),
      likes: [], bookmarks: [], reportCount: 0, hidden: false,
      createdAt: new Date().toISOString(),
    });
    nav("/community", { replace: true });
  };

  return (
    <div className="page !pt-0">
      <PageHeader title={`✏️ ${t("writePost")}`} />
      {/* 개인정보 보호 상시 안내 */}
      <p className="mb-4 rounded-btn bg-sunny-soft p-3 text-xs leading-relaxed text-ink-soft rise">{t("privacyWarn")}</p>
      <div className="space-y-4 rise-1">
        <div>
          <span className="label">{t("category")}</span>
          <div className="flex flex-wrap gap-2">
            {COMMUNITY_CATEGORIES.map((c) => (
              <button key={c.id} onClick={() => setCatId(c.id)}
                className={`chip ${catId === c.id ? "bg-coral text-white" : "bg-white shadow-card text-ink-soft"}`}>
                {c.icon} {c.name[locale]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">{t("selectRegion")}</span>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setRegion("")}
              className={`chip ${!region ? "bg-mint text-white" : "bg-white shadow-card text-ink-soft"}`}>—</button>
            {REGIONS.map((r) => (
              <button key={r} onClick={() => setRegion(r)}
                className={`chip ${region === r ? "bg-mint text-white" : "bg-white shadow-card text-ink-soft"}`}>{r}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="pt">{t("title")} *</label>
          <input id="pt" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="pc">{t("content")} *</label>
          <textarea id="pc" className="input min-h-[160px]" value={content} onChange={(e) => setContent(e.target.value)} maxLength={2000} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="h-5 w-5 accent-coral" />
          {t("anonymous")}
        </label>
        <button className="btn-primary w-full" disabled={!title.trim() || !content.trim() || saving} onClick={() => void submit()}>
          {t("save")} ✓
        </button>
      </div>
    </div>
  );
}
