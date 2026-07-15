/** KOMOM 도메인 타입 — Supabase 스키마(supabase/schema.sql)와 1:1 매칭 */

export interface UserProfile {
  id: string;
  nickname: string;
  country: string; // 예: VN, CN, JP, PH
  locale: "ko" | "vi";
  region: string; // 시·도 수준만 저장 (개인정보 보호)
  koreanLevel: "new" | "beginner" | "intermediate" | "advanced";
  childAgeGroup: string; // 연령대만 저장, 생년월일 미수집
  isAdmin?: boolean;
  createdAt: string;
}

export interface LearnCategory {
  id: string;
  icon: string;
  /** locale별 이름 — content_translations 구조와 동일한 개념 */
  name: Record<string, string>;
}

export interface KeyWord {
  ko: string;
  vi: string;
}

export interface Sentence {
  id: string;
  categoryId: string;
  ko: string; // 한국어 문장
  translations: Record<string, string>; // locale → 번역 (vi, 추후 en/zh/ja/tl)
  keyWords: KeyWord[];
  situation: Record<string, string>; // 사용 상황 설명
  difficulty: 1 | 2 | 3;
  audioUrl?: string; // 관리자가 MP3 등록 시 TTS 대신 우선 재생
  order: number;
}

export interface Post {
  id: string;
  categoryId: string;
  authorId: string;
  authorNickname: string; // 익명이면 표시용 대체
  anonymous: boolean;
  region?: string;
  title: string;
  content: string;
  /** 데모용 사전 번역. 실서비스에서는 번역 API 결과 캐시 */
  translated?: { ko?: string; vi?: string; titleKo?: string; titleVi?: string };
  likes: string[]; // userId 배열
  bookmarks: string[];
  reportCount: number;
  hidden: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  parentId?: string; // 대댓글
  authorId: string;
  authorNickname: string;
  anonymous: boolean;
  content: string;
  createdAt: string;
}

export interface ParentingArticle {
  id: string;
  category: Record<string, string>;
  title: Record<string, string>;
  body: Record<string, string>;
  source: string;
  writtenAt: string;
  emoji: string;
}

export interface Progress {
  completedSentenceIds: string[];
  favoriteSentenceIds: string[];
  lastSentenceId?: string;
  lastCategoryId?: string;
  dailyLog: Record<string, number>; // "2026-07-14" → 학습 문장 수
}
