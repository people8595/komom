# 🌸 KOMOM (코맘)

**한국에 사는 외국인 엄마를 위한 모든 것**
Mọi điều mẹ nước ngoài cần khi sống tại Hàn Quốc

한국어 학습(TTS 음성) + 육아정보 + 커뮤니티 모바일 PWA — MVP

## 실행 방법

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # 프로덕션 빌드 → dist/
```

## Netlify 배포

빌드 명령: `npm run build` / 배포 폴더: `dist`
(기존 komom.netlify.app 사이트에 그대로 연결 가능 — `netlify.toml` 포함되어 있어 자동 인식)

### 번역 API 연결 (선택)

커뮤니티 "번역해서 보기"가 실제 번역 API를 사용하려면
Netlify 대시보드 → **Site settings → Environment variables** 에 아래 중 **하나만** 설정하세요.

| 제공자 | 환경변수 | 비고 |
|---|---|---|
| **Papago (네이버클라우드)** ✅ 추천 | `NCP_CLIENT_ID`, `NCP_CLIENT_SECRET` | 한↔베 품질 가장 좋음. ncloud.com → Papago Translation 신청 |
| Google Cloud Translation | `GOOGLE_TRANSLATE_API_KEY` | v2 API 키 |
| DeepL | `DEEPL_API_KEY` | 베트남어 미지원 → ko↔vi에는 부적합 |

- 키를 설정하지 않으면 데모용 사전 번역 데이터로 자동 폴백됩니다 (앱은 정상 동작).
- 번역 결과는 localStorage에 캐시되어 같은 글은 다시 호출하지 않습니다 (비용 절감).
- API 키는 서버리스 함수(`netlify/functions/translate.mts`)에만 있고 브라우저에 노출되지 않습니다.
- 로컬에서 함수까지 테스트하려면: `npx netlify dev` (일반 `npm run dev`에서는 데모 폴백으로 동작)

## 테스트 방법

1. 최초 실행 → 언어 선택(한국어/Tiếng Việt) → 회원가입
2. **관리자 테스트**: 닉네임을 `admin`으로 가입 → 마이페이지에 관리자 메뉴 표시
3. 홈 → 오늘의 한국어 카드에서 🔊듣기 / 🐢천천히 듣기 (크롬 권장)
4. 한국어 탭 → 카테고리 → 문장 카드 탭하면 핵심단어·사용상황 펼침
5. 커뮤니티 → 글 상세에서 "번역해서 보기"(API 설정 시 실번역, 미설정 시 데모) / 좋아요 / 신고 / 댓글·대댓글
6. **퀴즈**: 홈 빠른메뉴 📝 또는 한국어 탭 상단 → 카테고리 선택 → 5문제(뜻 고르기·문장 고르기·듣기 문제)
7. **대화연습**: 홈 빠른메뉴 🎤 → 시나리오 선택 → 상대방 대사는 듣고, 내 차례에 🎤 말해 보기(크롬, 마이크 권한 필요. 미지원 브라우저는 따라 말하기로 폴백)
8. 마이페이지 → 학습 기록(오늘 학습 수·연속일·진행률), 언어 설정, 회원 탈퇴
9. PWA: 배포 후 모바일 크롬에서 "홈 화면에 추가"

## 구조

```
src/
├── i18n/          다국어(ko/vi, en·zh·ja·tl 확장 구조)
├── data/seed.ts   샘플 학습문장·게시글·육아정보 (테스트용 더미데이터)
├── lib/
│   ├── db.ts      데이터 어댑터 (이중 모드: localStorage 데모 ↔ Supabase 실서비스 자동 전환)
│   ├── supabase.ts  Supabase 클라이언트 (.env 있을 때만 활성화)
│   ├── UserContext.tsx  로그인 사용자 컨텍스트
│   ├── useAsync.ts  비동기 데이터 로딩 훅
│   ├── translate.ts  번역 어댑터 (/api/translate 호출 + 캐시 + 데모 폴백)
│   └── useTTS.ts  한국어 음성 (MP3 우선 → TTS 폴백, 겹침 방지)
├── components/    공용 컴포넌트 (하단내비, 문장카드, 스피커버튼)
├── data/dialogues.ts  대화연습 시나리오 (소아과·어린이집·약국)
└── pages/         홈 / 학습 / 퀴즈 / 대화연습 / 커뮤니티 / 육아정보 / 마이페이지 / 관리자
netlify/functions/translate.mts  번역 프록시 (Papago/Google/DeepL)
supabase/
├── migration_v1.sql  ★ 실행용 마이그레이션 (현재 앱과 1:1, RLS+RPC 포함)
└── schema.sql        전체 설계 문서 (확장 기능 포함 참고용)
```

## Supabase 연결 (실서비스 모드)

앱은 **이중 모드**입니다 — `.env`에 Supabase 값이 없으면 localStorage 데모, 있으면 실서비스.

1. [supabase.com](https://supabase.com) 무료 프로젝트 생성
2. **Authentication → Sign In / Up → Anonymous** 로그인 활성화 ← 필수!
   (비밀번호 없는 현재 가입 UX 그대로, 기기별 실계정 생성. 추후 카카오/구글을 같은 계정에 연결 가능)
3. **SQL Editor**에서 `supabase/migration_v1.sql` 전체 실행 (테이블 + RLS + RPC)
4. `.env` 파일 생성:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   Netlify 배포 시에는 같은 값을 Netlify 환경변수에도 등록
5. **관리자 지정**: 가입 후 Supabase 대시보드 → Table Editor → `profiles` → 해당 사용자 `is_admin = true`
   (Supabase 모드에서는 닉네임 admin 트릭이 아니라 DB에서 지정합니다 — 보안)

Supabase 모드에서 저장되는 것: 회원 프로필, 게시글·댓글·좋아요·신고, 학습 진행률·즐겨찾기,
퀴즈 기록, 대화연습 완료 — 기기가 바뀌어도 유지되고 회원 간 커뮤니티가 실제로 공유됩니다.
탈퇴 시 학습기록·프로필은 삭제되고 게시글은 '탈퇴한 사용자'로 표시됩니다(앱 안내문과 동일하게 RPC로 처리).

## 다음 단계

- 카카오/구글 OAuth (`linkIdentity`로 익명 계정에 연결), 이미지 업로드(Storage)
- 검색·알림, 관리자 통계, 대화연습 시나리오 추가
