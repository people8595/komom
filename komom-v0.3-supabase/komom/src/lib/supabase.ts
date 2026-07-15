/**
 * Supabase 클라이언트
 * ─────────────────────────────────────────────
 * .env 에 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 가 있으면 실서비스 모드,
 * 없으면 로컬(localStorage) 데모 모드로 동작합니다. (lib/db.ts가 자동 분기)
 *
 * 인증 방식: 익명 로그인(Anonymous Sign-in)
 *  - 비밀번호 없이 지금의 온보딩 UX 그대로 사용
 *  - 기기별 실제 auth.users 계정이 생성되어 RLS가 정상 작동
 *  - 추후 카카오/구글 OAuth를 linkIdentity()로 같은 계정에 연결 가능
 *  - Supabase 대시보드 → Authentication → Providers → Anonymous 활성화 필요
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseEnabled = Boolean(url && anonKey);

export const sb: SupabaseClient | null = supabaseEnabled
  ? createClient(url!, anonKey!)
  : null;
