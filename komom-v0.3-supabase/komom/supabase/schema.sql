-- ============================================================
-- KOMOM 데이터베이스 스키마 (Supabase / PostgreSQL)
-- 다국어: content_translations locale 기반 구조
-- 개인정보: 자녀 실명/생년월일 미수집, 지역은 시·도 수준
-- ============================================================

-- 지원 언어
create table languages (
  code text primary key,          -- ko, vi, en, zh, ja, tl
  name text not null,
  is_active boolean default true
);
insert into languages (code, name) values
  ('ko','한국어'), ('vi','Tiếng Việt'), ('en','English'),
  ('zh','中文'), ('ja','日本語'), ('tl','Tagalog');

create table countries (
  code text primary key,          -- VN, CN, JP, PH, ...
  name_ko text not null
);

create table regions (
  id serial primary key,
  name text not null,             -- 시·도 수준 (서울, 경기, ...)
  parent_id int references regions(id)  -- 추후 시·군·구 확장
);

-- ── 사용자 ─────────────────────────────────
-- 인증은 Supabase Auth(auth.users) 사용, 프로필만 별도 관리
create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  country_code text references countries(code),
  locale text references languages(code) default 'ko',
  region_id int references regions(id),
  korean_level text check (korean_level in ('new','beginner','intermediate','advanced')),
  child_age_group text,           -- 연령대만 저장 ('none','pregnant','0-2','3-5','6-9','10+')
  interests text[] default '{}',
  status text default 'active' check (status in ('active','restricted','withdrawn')),
  created_at timestamptz default now()
);

create table admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text default 'admin',
  created_at timestamptz default now()
);

-- ── 다국어 번역 (핵심 구조) ──────────────────
create table content_translations (
  id bigserial primary key,
  content_type text not null,     -- 'lesson','sentence','category','article','parenting_category'
  content_id bigint not null,
  locale text not null references languages(code),
  title text,
  body text,
  description text,
  unique (content_type, content_id, locale)
);
create index idx_ct_lookup on content_translations (content_type, content_id, locale);

-- ── 한국어 학습 ─────────────────────────────
create table learning_categories (
  id bigserial primary key,
  slug text unique not null,      -- hospital, daycare, ...
  icon text,
  sort_order int default 0,
  is_public boolean default true
);

create table learning_lessons (
  id bigserial primary key,
  category_id bigint references learning_categories(id) on delete cascade,
  difficulty smallint default 1 check (difficulty between 1 and 3),
  sort_order int default 0,
  is_public boolean default true,
  created_at timestamptz default now()
);

create table learning_sentences (
  id bigserial primary key,
  lesson_id bigint references learning_lessons(id) on delete cascade,
  korean_text text not null,      -- 원문(한국어)은 기준 텍스트로 보관
  sort_order int default 0
  -- 번역은 content_translations(content_type='sentence')에 저장
);

create table vocabulary (
  id bigserial primary key,
  sentence_id bigint references learning_sentences(id) on delete cascade,
  korean_word text not null
  -- 단어 번역도 content_translations(content_type='vocab')
);

-- 음성: MP3 등록 시 TTS 대신 우선 재생 (요구사항 10)
create table audio_files (
  id bigserial primary key,
  sentence_id bigint references learning_sentences(id) on delete cascade,
  url text not null,              -- Supabase Storage 경로
  speed text default 'normal' check (speed in ('normal','slow')),
  created_at timestamptz default now()
);

create table quizzes (
  id bigserial primary key,
  lesson_id bigint references learning_lessons(id) on delete cascade,
  quiz_type text check (quiz_type in ('match','choose_word','listen_choose','fill_blank','situation'))
);
create table quiz_options (
  id bigserial primary key,
  quiz_id bigint references quizzes(id) on delete cascade,
  is_correct boolean default false,
  sort_order int default 0
);

create table learning_progress (
  user_id uuid references auth.users(id) on delete cascade,
  sentence_id bigint references learning_sentences(id) on delete cascade,
  completed_at timestamptz default now(),
  primary key (user_id, sentence_id)
);

create table favorites (
  user_id uuid references auth.users(id) on delete cascade,
  sentence_id bigint references learning_sentences(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, sentence_id)
);

-- ── 커뮤니티 ────────────────────────────────
create table community_categories (
  id bigserial primary key,
  slug text unique not null,
  icon text,
  sort_order int default 0
);

create table posts (
  id bigserial primary key,
  category_id bigint references community_categories(id),
  author_id uuid references auth.users(id) on delete set null,
  region_id int references regions(id),
  is_anonymous boolean default false,
  title text not null,
  content text not null,
  is_hidden boolean default false,
  created_at timestamptz default now()
);

create table post_images (
  id bigserial primary key,
  post_id bigint references posts(id) on delete cascade,
  url text not null,
  alt_text text
);

create table comments (
  id bigserial primary key,
  post_id bigint references posts(id) on delete cascade,
  parent_comment_id bigint references comments(id) on delete cascade,  -- 대댓글
  author_id uuid references auth.users(id) on delete set null,
  is_anonymous boolean default false,
  content text not null,
  is_hidden boolean default false,
  created_at timestamptz default now()
);

create table likes (
  user_id uuid references auth.users(id) on delete cascade,
  post_id bigint references posts(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, post_id)
);

create table bookmarks (
  user_id uuid references auth.users(id) on delete cascade,
  post_id bigint references posts(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, post_id)
);

create table reports (
  id bigserial primary key,
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text check (target_type in ('post','comment','user')),
  target_id bigint not null,
  reason text,
  status text default 'pending' check (status in ('pending','reviewed','actioned')),
  created_at timestamptz default now()
);

create table blocked_users (
  user_id uuid references auth.users(id) on delete cascade,
  blocked_user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, blocked_user_id)
);

-- ── 육아정보 ────────────────────────────────
create table parenting_categories (
  id bigserial primary key,
  slug text unique not null,
  icon text,
  sort_order int default 0
);

create table parenting_articles (
  id bigserial primary key,
  category_id bigint references parenting_categories(id),
  cover_image_url text,
  source text,                    -- 출처 표시 (필수)
  written_at date,
  reviewed_at date,               -- 검수일
  is_public boolean default true,
  created_at timestamptz default now()
  -- 제목/본문은 content_translations(content_type='article')
);

-- ── 알림 / 약관 ─────────────────────────────
create table notifications (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  type text not null,             -- comment, reply, like, notice, new_lesson, study_reminder, meetup, gov_info
  payload jsonb,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table terms (
  id bigserial primary key,
  kind text check (kind in ('terms','privacy','community')),
  locale text references languages(code),
  version text not null,
  body text not null,
  effective_at date
);

create table privacy_consents (
  user_id uuid references auth.users(id) on delete cascade,
  terms_id bigint references terms(id),
  consented_at timestamptz default now(),
  primary key (user_id, terms_id)
);

-- ============================================================
-- Row Level Security (개인정보 보호 요구사항 11)
-- ============================================================
alter table user_profiles enable row level security;
alter table learning_progress enable row level security;
alter table favorites enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table likes enable row level security;
alter table bookmarks enable row level security;
alter table reports enable row level security;
alter table blocked_users enable row level security;
alter table notifications enable row level security;

-- 프로필: 본인만 수정, 닉네임 등 공개 정보는 조회 가능
create policy "profiles_select" on user_profiles for select using (true);
create policy "profiles_update_own" on user_profiles for update using (auth.uid() = id);
create policy "profiles_insert_own" on user_profiles for insert with check (auth.uid() = id);

-- 학습 기록/즐겨찾기: 본인만
create policy "progress_own" on learning_progress for all using (auth.uid() = user_id);
create policy "favorites_own" on favorites for all using (auth.uid() = user_id);

-- 게시글: 숨김 아닌 글은 모두 조회, 작성/수정은 본인
create policy "posts_select" on posts for select using (not is_hidden or auth.uid() = author_id);
create policy "posts_insert" on posts for insert with check (auth.uid() = author_id);
create policy "posts_update_own" on posts for update using (auth.uid() = author_id);

create policy "comments_select" on comments for select using (not is_hidden);
create policy "comments_insert" on comments for insert with check (auth.uid() = author_id);

create policy "likes_own" on likes for all using (auth.uid() = user_id);
create policy "bookmarks_own" on bookmarks for all using (auth.uid() = user_id);
create policy "reports_insert" on reports for insert with check (auth.uid() = reporter_id);
create policy "blocked_own" on blocked_users for all using (auth.uid() = user_id);
create policy "notifications_own" on notifications for all using (auth.uid() = user_id);

-- 관리자 정책은 admin_users 조회 함수로 별도 추가:
-- create function is_admin() returns boolean as
--   $$ select exists(select 1 from admin_users where user_id = auth.uid()) $$
--   language sql security definer;
