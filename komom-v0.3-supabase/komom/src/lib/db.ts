/**
 * KOMOM 데이터 어댑터 (v2 — 이중 모드)
 * ─────────────────────────────────────────────
 * · Supabase 모드: .env에 VITE_SUPABASE_URL/ANON_KEY 설정 시 (실서비스)
 *     - 익명 로그인 + profiles/posts/comments/likes/progress/quiz_results 테이블
 *     - supabase/migration_v1.sql 를 SQL Editor에서 실행해 두어야 함
 * · 로컬 모드: 환경변수 없으면 localStorage (데모/개발)
 *
 * 모든 함수는 async — 화면에서는 useAsync() 훅으로 호출.
 */
import type { UserProfile, Post, Comment, Progress, Sentence } from "../types";
import { SEED_POSTS, SEED_COMMENTS, SENTENCES } from "../data/seed";
import { sb, supabaseEnabled } from "./supabase";

const K = {
  user: "komom_user",
  posts: "komom_posts",
  comments: "komom_comments",
  progress: "komom_progress",
  adminSentences: "komom_admin_sentences",
  quiz: "komom_quiz_log",
  practice: "komom_practice_log",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const todayKey = () => new Date().toISOString().slice(0, 10);

/* ═══════════════════════════════════════════
   사용자 / 인증
   ═══════════════════════════════════════════ */

/** DB row → 앱 타입 */
function rowToProfile(r: Record<string, unknown>): UserProfile {
  return {
    id: r.id as string,
    nickname: r.nickname as string,
    country: r.country as string,
    locale: r.locale as UserProfile["locale"],
    region: r.region as string,
    koreanLevel: r.korean_level as UserProfile["koreanLevel"],
    childAgeGroup: r.child_age_group as string,
    isAdmin: Boolean(r.is_admin),
    createdAt: r.created_at as string,
  };
}

export async function getUser(): Promise<UserProfile | null> {
  if (!supabaseEnabled) return read<UserProfile | null>(K.user, null);
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return null;
  const { data } = await sb!.from("profiles").select("*").eq("id", authId).maybeSingle();
  return data ? rowToProfile(data) : null;
}

/** 회원가입: 로컬=저장 / Supabase=익명 로그인 + 프로필 생성 */
export async function signup(p: Omit<UserProfile, "id" | "createdAt">): Promise<UserProfile> {
  if (!supabaseEnabled) {
    const user: UserProfile = { ...p, id: uid(), createdAt: new Date().toISOString() };
    write(K.user, user);
    return user;
  }
  // 이미 세션이 있으면 재사용, 없으면 익명 로그인
  let { data: sess } = await sb!.auth.getSession();
  if (!sess.session) {
    const { data, error } = await sb!.auth.signInAnonymously();
    if (error) throw error;
    sess = { session: data.session };
  }
  const authId = sess.session!.user.id;
  const row = {
    id: authId,
    nickname: p.nickname,
    country: p.country,
    locale: p.locale,
    region: p.region,
    korean_level: p.koreanLevel,
    child_age_group: p.childAgeGroup,
  };
  const { data, error } = await sb!.from("profiles").upsert(row).select().single();
  if (error) throw error;
  return rowToProfile(data);
}

export async function logout(): Promise<void> {
  if (!supabaseEnabled) {
    localStorage.removeItem(K.user);
    return;
  }
  await sb!.auth.signOut();
}

/** 회원 탈퇴: 학습기록 삭제, 게시글은 '탈퇴한 사용자'로 표시 (안내문과 일치) */
export async function withdrawUser(): Promise<void> {
  if (!supabaseEnabled) {
    const user = read<UserProfile | null>(K.user, null);
    if (user) {
      const posts = read<Post[]>(K.posts, SEED_POSTS).map((p) =>
        p.authorId === user.id ? { ...p, authorNickname: "탈퇴한 사용자" } : p
      );
      write(K.posts, posts);
    }
    localStorage.removeItem(K.user);
    localStorage.removeItem(K.progress);
    localStorage.removeItem(K.quiz);
    localStorage.removeItem(K.practice);
    return;
  }
  // RPC: 프로필·학습기록 삭제 + 게시글/댓글 작성자명 치환 (security definer)
  await sb!.rpc("withdraw_me");
  await sb!.auth.signOut();
}

/* ═══════════════════════════════════════════
   학습 문장 (시드 + 관리자 추가분)
   ═══════════════════════════════════════════ */

function rowToSentence(r: Record<string, unknown>): Sentence {
  return {
    id: r.id as string,
    categoryId: r.category_id as string,
    ko: r.ko as string,
    translations: (r.translations ?? {}) as Record<string, string>,
    keyWords: (r.key_words ?? []) as Sentence["keyWords"],
    situation: (r.situation ?? {}) as Record<string, string>,
    difficulty: (r.difficulty ?? 1) as Sentence["difficulty"],
    audioUrl: (r.audio_url as string) || undefined,
    order: (r.ord ?? 999) as number,
  };
}

export async function getSentences(): Promise<Sentence[]> {
  if (!supabaseEnabled) return [...SENTENCES, ...read<Sentence[]>(K.adminSentences, [])];
  const { data } = await sb!.from("sentences").select("*").order("ord");
  return [...SENTENCES, ...(data ?? []).map(rowToSentence)];
}

export async function addSentence(s: Sentence): Promise<void> {
  if (!supabaseEnabled) {
    write(K.adminSentences, [...read<Sentence[]>(K.adminSentences, []), s]);
    return;
  }
  await sb!.from("sentences").insert({
    category_id: s.categoryId,
    ko: s.ko,
    translations: s.translations,
    key_words: s.keyWords,
    situation: s.situation,
    difficulty: s.difficulty,
    audio_url: s.audioUrl ?? null,
    ord: s.order,
  });
}

/* ═══════════════════════════════════════════
   학습 진행률 / 즐겨찾기
   ═══════════════════════════════════════════ */

const emptyProgress: Progress = { completedSentenceIds: [], favoriteSentenceIds: [], dailyLog: {} };

function rowToProgress(r: Record<string, unknown> | null): Progress {
  if (!r) return { ...emptyProgress, dailyLog: {} };
  return {
    completedSentenceIds: (r.completed ?? []) as string[],
    favoriteSentenceIds: (r.favorites ?? []) as string[],
    lastSentenceId: (r.last_sentence_id as string) || undefined,
    lastCategoryId: (r.last_category_id as string) || undefined,
    dailyLog: (r.daily_log ?? {}) as Record<string, number>,
  };
}

export async function getProgress(): Promise<Progress> {
  if (!supabaseEnabled) return read<Progress>(K.progress, emptyProgress);
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return { ...emptyProgress };
  const { data } = await sb!.from("progress").select("*").eq("user_id", authId).maybeSingle();
  return rowToProgress(data);
}

async function saveProgressRemote(p: Progress): Promise<void> {
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return;
  await sb!.from("progress").upsert({
    user_id: authId,
    completed: p.completedSentenceIds,
    favorites: p.favoriteSentenceIds,
    last_sentence_id: p.lastSentenceId ?? null,
    last_category_id: p.lastCategoryId ?? null,
    daily_log: p.dailyLog,
    updated_at: new Date().toISOString(),
  });
}

export async function toggleFavorite(sentenceId: string): Promise<Progress> {
  const p = await getProgress();
  const has = p.favoriteSentenceIds.includes(sentenceId);
  p.favoriteSentenceIds = has
    ? p.favoriteSentenceIds.filter((id) => id !== sentenceId)
    : [...p.favoriteSentenceIds, sentenceId];
  if (!supabaseEnabled) write(K.progress, p);
  else await saveProgressRemote(p);
  return p;
}

export async function markComplete(sentenceId: string, categoryId: string): Promise<Progress> {
  const p = await getProgress();
  if (!p.completedSentenceIds.includes(sentenceId)) {
    p.completedSentenceIds.push(sentenceId);
    const t = todayKey();
    p.dailyLog[t] = (p.dailyLog[t] ?? 0) + 1;
  }
  p.lastSentenceId = sentenceId;
  p.lastCategoryId = categoryId;
  if (!supabaseEnabled) write(K.progress, p);
  else await saveProgressRemote(p);
  return p;
}

/** 연속 학습일 계산 (순수 함수, 동기) */
export function getStreak(p: Progress): number {
  let streak = 0;
  const d = new Date();
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (p.dailyLog[key] && p.dailyLog[key] > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else if (streak === 0 && key === todayKey()) {
      d.setDate(d.getDate() - 1); // 오늘 아직 학습 전이면 어제부터 확인
    } else break;
  }
  return streak;
}

/* ═══════════════════════════════════════════
   커뮤니티 (게시글 / 댓글 / 좋아요 / 신고)
   ═══════════════════════════════════════════ */

function rowToPost(r: Record<string, unknown>, likes: string[]): Post {
  return {
    id: r.id as string,
    categoryId: r.category_id as string,
    authorId: (r.author_id as string) ?? "",
    authorNickname: r.author_nickname as string,
    anonymous: Boolean(r.anonymous),
    region: (r.region as string) || undefined,
    title: r.title as string,
    content: r.content as string,
    likes,
    bookmarks: [],
    reportCount: (r.report_count ?? 0) as number,
    hidden: Boolean(r.hidden),
    createdAt: r.created_at as string,
  };
}

export async function getPosts(): Promise<Post[]> {
  if (!supabaseEnabled) return read<Post[]>(K.posts, SEED_POSTS);
  const { data: posts } = await sb!
    .from("posts").select("*").order("created_at", { ascending: false }).limit(200);
  if (!posts?.length) return [];
  const ids = posts.map((p) => p.id);
  const { data: likes } = await sb!.from("likes").select("post_id,user_id").in("post_id", ids);
  const likeMap = new Map<string, string[]>();
  for (const l of likes ?? []) {
    likeMap.set(l.post_id, [...(likeMap.get(l.post_id) ?? []), l.user_id]);
  }
  return posts.map((p) => rowToPost(p, likeMap.get(p.id) ?? []));
}

export async function addPost(post: Post): Promise<void> {
  if (!supabaseEnabled) {
    write(K.posts, [post, ...read<Post[]>(K.posts, SEED_POSTS)]);
    return;
  }
  await sb!.from("posts").insert({
    category_id: post.categoryId,
    author_id: post.authorId,
    author_nickname: post.authorNickname,
    anonymous: post.anonymous,
    region: post.region ?? null,
    title: post.title,
    content: post.content,
  });
}

/** 게시글 수정(관리자 숨김 처리 등) */
export async function updatePost(id: string, patch: Partial<Post>): Promise<void> {
  if (!supabaseEnabled) {
    const posts = read<Post[]>(K.posts, SEED_POSTS).map((p) => (p.id === id ? { ...p, ...patch } : p));
    write(K.posts, posts);
    return;
  }
  const row: Record<string, unknown> = {};
  if (patch.hidden !== undefined) row.hidden = patch.hidden;
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.content !== undefined) row.content = patch.content;
  if (Object.keys(row).length) await sb!.from("posts").update(row).eq("id", id);
}

function rowToComment(r: Record<string, unknown>): Comment {
  return {
    id: r.id as string,
    postId: r.post_id as string,
    parentId: (r.parent_id as string) || undefined,
    authorId: (r.author_id as string) ?? "",
    authorNickname: r.author_nickname as string,
    anonymous: Boolean(r.anonymous),
    content: r.content as string,
    createdAt: r.created_at as string,
  };
}

export async function getComments(postId?: string): Promise<Comment[]> {
  if (!supabaseEnabled) {
    const all = read<Comment[]>(K.comments, SEED_COMMENTS);
    return postId ? all.filter((c) => c.postId === postId) : all;
  }
  let q = sb!.from("comments").select("*").order("created_at");
  if (postId) q = q.eq("post_id", postId);
  const { data } = await q;
  return (data ?? []).map(rowToComment);
}

/** 게시글별 댓글 수 (목록 화면용) */
export async function getCommentCounts(): Promise<Record<string, number>> {
  const all = await getComments();
  const map: Record<string, number> = {};
  for (const c of all) map[c.postId] = (map[c.postId] ?? 0) + 1;
  return map;
}

export async function addComment(c: Comment): Promise<void> {
  if (!supabaseEnabled) {
    write(K.comments, [...read<Comment[]>(K.comments, SEED_COMMENTS), c]);
    return;
  }
  await sb!.from("comments").insert({
    post_id: c.postId,
    parent_id: c.parentId ?? null,
    author_id: c.authorId,
    author_nickname: c.authorNickname,
    anonymous: c.anonymous,
    content: c.content,
  });
}

export async function toggleLike(postId: string, userId: string): Promise<void> {
  if (!supabaseEnabled) {
    const posts = read<Post[]>(K.posts, SEED_POSTS).map((p) => {
      if (p.id !== postId) return p;
      const liked = p.likes.includes(userId);
      return { ...p, likes: liked ? p.likes.filter((u) => u !== userId) : [...p.likes, userId] };
    });
    write(K.posts, posts);
    return;
  }
  const { data } = await sb!.from("likes").select("post_id").eq("post_id", postId).eq("user_id", userId).maybeSingle();
  if (data) await sb!.from("likes").delete().eq("post_id", postId).eq("user_id", userId);
  else await sb!.from("likes").insert({ post_id: postId, user_id: userId });
}

export async function reportPost(postId: string): Promise<void> {
  if (!supabaseEnabled) {
    const posts = read<Post[]>(K.posts, SEED_POSTS).map((p) =>
      p.id === postId ? { ...p, reportCount: p.reportCount + 1 } : p
    );
    write(K.posts, posts);
    return;
  }
  // security definer RPC: reports 기록 + posts.report_count 증가
  await sb!.rpc("report_post", { p_post_id: postId });
}

/* ═══════════════════════════════════════════
   퀴즈 / 대화연습 기록
   ═══════════════════════════════════════════ */

export interface QuizResult {
  date: string;
  categoryId: string; // "all" 가능
  score: number;
  total: number;
}

export async function addQuizResult(r: QuizResult): Promise<void> {
  if (!supabaseEnabled) {
    write(K.quiz, [r, ...read<QuizResult[]>(K.quiz, [])].slice(0, 100));
    return;
  }
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return;
  await sb!.from("quiz_results").insert({
    user_id: authId,
    category_id: r.categoryId,
    score: r.score,
    total: r.total,
  });
}

/** 카테고리별 최고 점수(%) */
export async function bestQuizScore(categoryId: string): Promise<number | null> {
  if (!supabaseEnabled) {
    const list = read<QuizResult[]>(K.quiz, []).filter((r) => r.categoryId === categoryId && r.total > 0);
    if (!list.length) return null;
    return Math.max(...list.map((r) => Math.round((r.score / r.total) * 100)));
  }
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return null;
  const { data } = await sb!
    .from("quiz_results").select("score,total")
    .eq("user_id", authId).eq("category_id", categoryId);
  if (!data?.length) return null;
  return Math.max(...data.map((r) => Math.round((r.score / r.total) * 100)));
}

/** 모든 카테고리의 최고 점수 맵 (퀴즈 홈 1회 조회용) */
export async function bestQuizScores(): Promise<Record<string, number>> {
  if (!supabaseEnabled) {
    const map: Record<string, number> = {};
    for (const r of read<QuizResult[]>(K.quiz, [])) {
      if (r.total <= 0) continue;
      const pct = Math.round((r.score / r.total) * 100);
      if (!(r.categoryId in map) || pct > map[r.categoryId]) map[r.categoryId] = pct;
    }
    return map;
  }
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return {};
  const { data } = await sb!.from("quiz_results").select("category_id,score,total").eq("user_id", authId);
  const map: Record<string, number> = {};
  for (const r of data ?? []) {
    if (r.total <= 0) continue;
    const pct = Math.round((r.score / r.total) * 100);
    if (!(r.category_id in map) || pct > map[r.category_id]) map[r.category_id] = pct;
  }
  return map;
}

export async function getPracticeDone(): Promise<string[]> {
  if (!supabaseEnabled) return read<string[]>(K.practice, []);
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return [];
  const { data } = await sb!.from("progress").select("practice_done").eq("user_id", authId).maybeSingle();
  return ((data?.practice_done ?? []) as string[]) || [];
}

export async function markPracticeDone(dialogueId: string): Promise<void> {
  if (!supabaseEnabled) {
    const list = read<string[]>(K.practice, []);
    if (!list.includes(dialogueId)) write(K.practice, [...list, dialogueId]);
    return;
  }
  const { data: sess } = await sb!.auth.getSession();
  const authId = sess.session?.user.id;
  if (!authId) return;
  const done = await getPracticeDone();
  if (done.includes(dialogueId)) return;
  await sb!.from("progress").upsert({
    user_id: authId,
    practice_done: [...done, dialogueId],
    updated_at: new Date().toISOString(),
  });
}
