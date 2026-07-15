-- ═══════════════════════════════════════════════════════════
-- KOMOM 실행용 마이그레이션 v1  (앱 코드 lib/db.ts 와 1:1 매칭)
-- ───────────────────────────────────────────────────────────
-- 사용법:
--   1) supabase.com 프로젝트 생성
--   2) Authentication → Sign In / Up → Anonymous 로그인 활성화
--   3) SQL Editor에서 이 파일 전체 실행
--   4) .env 에 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 입력
--   5) 관리자 지정: profiles 테이블에서 해당 사용자의 is_admin = true 로 수동 변경
-- (참고: schema.sql 은 확장 기능까지 담은 전체 설계 문서, 이 파일은 현재 앱 실행에 필요한 최소 스키마)
-- ═══════════════════════════════════════════════════════════

-- ── 프로필 ─────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  country text not null default 'VN',
  locale text not null default 'vi',
  region text not null default '',          -- 시·도 수준만 (개인정보 최소화)
  korean_level text not null default 'beginner',
  child_age_group text not null default '', -- 연령대만, 생년월일 미수집
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles: 본인 조회" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: 본인 생성" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: 본인 수정(is_admin 제외는 트리거로 보호)" on public.profiles
  for update using (auth.uid() = id);

-- is_admin 셀프 승격 방지
create or replace function public.protect_is_admin()
returns trigger language plpgsql security definer as $$
begin
  if new.is_admin is distinct from old.is_admin and not exists (
    select 1 from public.profiles where id = auth.uid() and is_admin
  ) then
    new.is_admin := old.is_admin;
  end if;
  return new;
end $$;
drop trigger if exists trg_protect_is_admin on public.profiles;
create trigger trg_protect_is_admin before update on public.profiles
  for each row execute function public.protect_is_admin();

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- ── 학습 문장 (관리자 등록분; 시드는 앱 코드에 포함) ──
create table if not exists public.sentences (
  id uuid primary key default gen_random_uuid(),
  category_id text not null,
  ko text not null,
  translations jsonb not null default '{}',
  key_words jsonb not null default '[]',
  situation jsonb not null default '{}',
  difficulty int not null default 1 check (difficulty between 1 and 3),
  audio_url text,
  ord int not null default 999,
  created_at timestamptz not null default now()
);
alter table public.sentences enable row level security;
create policy "sentences: 로그인 사용자 조회" on public.sentences
  for select using (auth.role() = 'authenticated');
create policy "sentences: 관리자 등록" on public.sentences
  for insert with check (public.is_admin());
create policy "sentences: 관리자 수정" on public.sentences
  for update using (public.is_admin());
create policy "sentences: 관리자 삭제" on public.sentences
  for delete using (public.is_admin());

-- ── 학습 진행률 (사용자당 1행) ───────────────
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  completed jsonb not null default '[]',
  favorites jsonb not null default '[]',
  last_sentence_id text,
  last_category_id text,
  daily_log jsonb not null default '{}',
  practice_done jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
create policy "progress: 본인 전체" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── 커뮤니티 ────────────────────────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  category_id text not null,
  author_id uuid references auth.users(id) on delete set null,
  author_nickname text not null,
  anonymous boolean not null default false,
  region text,
  title text not null check (char_length(title) between 1 and 100),
  content text not null check (char_length(content) between 1 and 5000),
  report_count int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create policy "posts: 로그인 사용자 조회" on public.posts
  for select using (auth.role() = 'authenticated');
create policy "posts: 본인 작성" on public.posts
  for insert with check (auth.uid() = author_id);
create policy "posts: 본인 또는 관리자 수정" on public.posts
  for update using (auth.uid() = author_id or public.is_admin());
create policy "posts: 본인 또는 관리자 삭제" on public.posts
  for delete using (auth.uid() = author_id or public.is_admin());

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  author_nickname text not null,
  anonymous boolean not null default false,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;
create policy "comments: 로그인 사용자 조회" on public.comments
  for select using (auth.role() = 'authenticated');
create policy "comments: 본인 작성" on public.comments
  for insert with check (auth.uid() = author_id);
create policy "comments: 본인 또는 관리자 삭제" on public.comments
  for delete using (auth.uid() = author_id or public.is_admin());

create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.likes enable row level security;
create policy "likes: 로그인 사용자 조회" on public.likes
  for select using (auth.role() = 'authenticated');
create policy "likes: 본인 추가" on public.likes
  for insert with check (auth.uid() = user_id);
create policy "likes: 본인 삭제" on public.likes
  for delete using (auth.uid() = user_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "reports: 관리자 조회" on public.reports
  for select using (public.is_admin());

-- 신고 RPC: reports 기록 + 카운트 증가 (같은 글 중복 신고는 1회만 집계)
create or replace function public.report_post(p_post_id uuid)
returns void language plpgsql security definer as $$
begin
  if exists (select 1 from public.reports where post_id = p_post_id and reporter_id = auth.uid()) then
    return;
  end if;
  insert into public.reports (post_id, reporter_id) values (p_post_id, auth.uid());
  update public.posts set report_count = report_count + 1 where id = p_post_id;
end $$;

-- ── 퀴즈 기록 ───────────────────────────────
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id text not null,
  score int not null,
  total int not null,
  created_at timestamptz not null default now()
);
alter table public.quiz_results enable row level security;
create policy "quiz: 본인 전체" on public.quiz_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── 회원 탈퇴 RPC ───────────────────────────
-- 학습기록·프로필 삭제, 게시글/댓글은 '탈퇴한 사용자'로 표시 (앱 안내문과 일치)
create or replace function public.withdraw_me()
returns void language plpgsql security definer as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return; end if;
  update public.posts    set author_nickname = '탈퇴한 사용자', author_id = null where author_id = v_uid;
  update public.comments set author_nickname = '탈퇴한 사용자', author_id = null where author_id = v_uid;
  delete from public.progress     where user_id = v_uid;
  delete from public.quiz_results where user_id = v_uid;
  delete from public.likes        where user_id = v_uid;
  delete from public.profiles     where id = v_uid;
end $$;

-- ── 인덱스 ─────────────────────────────────
create index if not exists idx_posts_created  on public.posts (created_at desc);
create index if not exists idx_posts_cat      on public.posts (category_id);
create index if not exists idx_comments_post  on public.comments (post_id);
create index if not exists idx_quiz_user_cat  on public.quiz_results (user_id, category_id);
