/**
 * KOMOM 다국어(i18n) 시스템
 * - 초기 지원: ko, vi
 * - 확장 예정: en, zh, ja, tl  (translations 객체에 로케일만 추가하면 됨)
 * - UI 문구는 컴포넌트에 하드코딩하지 않고 반드시 t("키")로 사용
 */
import { createContext, useContext, useState, type ReactNode } from "react";

export type Locale = "ko" | "vi"; // 추후: | "en" | "zh" | "ja" | "tl"
export const SUPPORTED_LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: "ko", label: "한국어", flag: "🇰🇷" },
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
];

const ko = {
  appName: "KOMOM",
  slogan: "한국에 사는 외국인 엄마를 위한 모든 것",
  // 내비게이션
  navHome: "홈", navLearn: "한국어", navCommunity: "커뮤니티", navParenting: "육아정보", navMy: "마이페이지",
  // 공통
  save: "저장", cancel: "취소", confirm: "확인", delete: "삭제", edit: "수정", back: "뒤로",
  loading: "불러오는 중...", empty: "아직 내용이 없어요", seeAll: "전체 보기", search: "검색",
  // 언어 선택 / 온보딩
  chooseLanguage: "사용할 언어를 선택해 주세요",
  start: "시작하기",
  // 로그인
  login: "로그인", signup: "회원가입", logout: "로그아웃",
  nickname: "닉네임", nicknamePh: "예: 린엄마",
  country: "출신 국가", region: "거주 지역", koreanLevel: "한국어 수준",
  childAge: "자녀 연령대", noChild: "자녀 없음",
  levelNew: "처음 배우는 중", levelBeginner: "초급", levelInter: "중급", levelAdv: "고급",
  agreeTerms: "이용약관, 개인정보처리방침, 커뮤니티 운영정책에 동의합니다",
  loginKakao: "카카오로 시작하기", loginGoogle: "Google로 시작하기", loginEmail: "이메일로 시작하기",
  socialSoon: "소셜 로그인은 정식 버전에서 제공됩니다",
  // 홈
  greeting: "님, 안녕하세요!", greetingSub: "오늘도 한국어를 함께 공부해요 🌱",
  todayKorean: "오늘의 한국어", quickMenu: "빠른 메뉴",
  continueLearning: "이어서 학습하기", popularPosts: "인기 커뮤니티 글", todayParenting: "오늘의 육아정보",
  qmHospital: "병원 한국어", qmDaycare: "어린이집 한국어", qmDaily: "생활 한국어",
  qmLangDev: "자녀 언어발달", qmHot: "인기 게시글", qmMeetup: "우리 동네 모임",
  progress: "진행률",
  // 학습
  learnTitle: "한국어 학습", sentences: "문장", listen: "듣기", listenSlow: "천천히 듣기", stop: "정지",
  keyWords: "핵심 단어", situation: "사용 상황", explanation: "설명",
  favorite: "즐겨찾기", favorited: "즐겨찾기 됨", markDone: "학습 완료", done: "완료!",
  favorites: "즐겨찾기한 문장", noTts: "이 기기에서 한국어 음성을 사용할 수 없어요. 크롬 브라우저를 이용해 보세요.",
  difficulty: "난이도", diffEasy: "쉬움", diffMid: "보통", diffHard: "어려움",
  // 커뮤니티
  community: "커뮤니티", writePost: "글쓰기", title: "제목", content: "내용",
  category: "카테고리", selectRegion: "지역 선택", anonymous: "익명으로 작성",
  comments: "댓글", writeComment: "댓글을 입력해 주세요", reply: "답글",
  like: "좋아요", bookmark: "저장", share: "공유", report: "신고", block: "차단",
  translateView: "번역해서 보기", viewOriginal: "원문 보기",
  translateNotice: "자동 번역된 내용으로 실제 의미와 다를 수 있습니다.",
  privacyWarn: "⚠️ 정확한 주소, 연락처, 아이 얼굴 사진 등 개인정보가 노출되지 않도록 주의해 주세요.",
  reportDone: "신고가 접수되었습니다. 운영자가 확인할 예정이에요.",
  reportReason: "신고 사유를 선택해 주세요",
  medNotice: "커뮤니티의 의료 관련 정보는 전문가의 진단을 대신하지 않습니다.",
  postSuccess: "게시글이 등록되었습니다",
  translating: "번역 중...",
  translateFail: "지금은 번역할 수 없어요. 잠시 후 다시 시도해 주세요.",
  // 퀴즈
  quizTitle: "한국어 퀴즈", quizIntro: "배운 문장으로 퀴즈를 풀어 보세요! 문제는 매번 새로 나와요.",
  quizAll: "전체 랜덤", quizBest: "최고", quizNoRecord: "아직 기록 없음",
  quizNotEnough: "이 카테고리는 문장이 부족해서 퀴즈를 만들 수 없어요.",
  quizQMeaning: "이 문장의 뜻은 무엇일까요?",
  quizQReverse: "이 뜻에 맞는 한국어 문장은?",
  quizQListening: "잘 듣고 뜻을 골라 보세요",
  quizCorrect: "정답이에요!", quizWrong: "아쉬워요!",
  quizNext: "다음 문제", quizFinish: "결과 보기",
  quizPerfect: "완벽해요! 모두 맞혔어요 🎉", quizGood: "잘하고 있어요! 조금만 더 연습해요.",
  quizTryMore: "괜찮아요, 다시 도전하면 돼요!",
  quizRetry: "다시 풀기", quizOtherCat: "다른 카테고리 풀기",
  // 대화연습
  practiceTitle: "대화연습", practiceIntro: "실제 상황처럼 역할을 맡아 대화해 보세요. 상대방 말은 듣고, 내 차례에는 직접 말해 봐요!",
  practiceTurns: "대화", practiceDone: "완료",
  practiceMicTip: "🎤 말하기 연습은 마이크 권한이 필요해요. 크롬 브라우저에서 가장 잘 돼요. 마이크가 안 되면 듣고 따라 말하기로 연습할 수 있어요.",
  practiceYourTurn: "내 차례예요! 이렇게 말해 보세요",
  practiceShowAnswer: "한국어 문장 보기",
  practiceListenFirst: "먼저 듣기",
  practiceSpeak: "말해 보기", practiceListening: "듣고 있어요...",
  practiceGreat: "잘했어요! 아주 좋아요!", practiceAgain: "조금 달라요. 다시 한번 해 볼까요?",
  practiceOnceMore: "다시 말하기", practiceSkip: "건너뛰기", practiceNext: "다음",
  practiceSelfCheck: "따라 말해 봤어요",
  practiceMicError: "마이크를 사용할 수 없어요. 브라우저 마이크 권한을 확인해 주세요.",
  practiceComplete: "대화 완료! 정말 잘했어요 👏", practiceRetry: "다시 연습하기", practiceOther: "다른 대화 연습하기",
  qmQuiz: "퀴즈", qmPractice: "대화연습",
  // 육아정보
  parenting: "육아정보", source: "출처", writtenAt: "작성일",
  devNotice: "아이의 발달 속도에는 개인차가 있습니다. 이 정보는 의학적 진단을 대신하지 않습니다.",
  // 마이페이지
  myPage: "마이페이지", learningRecord: "학습 기록", savedPosts: "저장한 게시글",
  myPosts: "내가 작성한 글", settings: "설정", languageSetting: "언어 설정",
  notice: "공지사항", contact: "문의하기", terms: "이용약관", privacy: "개인정보처리방침",
  withdraw: "회원 탈퇴",
  withdrawNotice: "탈퇴 시 학습 기록은 삭제되며, 작성한 게시글과 댓글은 '탈퇴한 사용자'로 표시되어 남습니다. 삭제를 원하시면 탈퇴 전에 직접 삭제해 주세요.",
  todayCount: "오늘 학습한 문장", streak: "연속 학습일", totalProgress: "전체 진행률", days: "일",
  adminPage: "관리자 페이지",
  // 관리자
  adminLessons: "학습자료 관리", adminPosts: "게시글 관리", addSentence: "문장 등록",
  koreanText: "한국어 문장", vietnameseText: "베트남어 번역", hidePost: "숨김", unhidePost: "숨김 해제",
  hidden: "숨겨진 글", reported: "신고됨",
};

const vi: typeof ko = {
  appName: "KOMOM",
  slogan: "Mọi điều mẹ nước ngoài cần khi sống tại Hàn Quốc",
  navHome: "Trang chủ", navLearn: "Tiếng Hàn", navCommunity: "Cộng đồng", navParenting: "Nuôi con", navMy: "Trang của tôi",
  save: "Lưu", cancel: "Hủy", confirm: "Xác nhận", delete: "Xóa", edit: "Sửa", back: "Quay lại",
  loading: "Đang tải...", empty: "Chưa có nội dung", seeAll: "Xem tất cả", search: "Tìm kiếm",
  chooseLanguage: "Vui lòng chọn ngôn ngữ",
  start: "Bắt đầu",
  login: "Đăng nhập", signup: "Đăng ký", logout: "Đăng xuất",
  nickname: "Biệt danh", nicknamePh: "VD: Mẹ Linh",
  country: "Quốc gia", region: "Khu vực sinh sống", koreanLevel: "Trình độ tiếng Hàn",
  childAge: "Độ tuổi của con", noChild: "Chưa có con",
  levelNew: "Mới bắt đầu học", levelBeginner: "Sơ cấp", levelInter: "Trung cấp", levelAdv: "Cao cấp",
  agreeTerms: "Tôi đồng ý với Điều khoản sử dụng, Chính sách bảo mật và Quy định cộng đồng",
  loginKakao: "Bắt đầu với Kakao", loginGoogle: "Bắt đầu với Google", loginEmail: "Bắt đầu với Email",
  socialSoon: "Đăng nhập mạng xã hội sẽ có trong phiên bản chính thức",
  greeting: ", xin chào!", greetingSub: "Hôm nay cùng học tiếng Hàn nhé 🌱",
  todayKorean: "Tiếng Hàn hôm nay", quickMenu: "Menu nhanh",
  continueLearning: "Tiếp tục học", popularPosts: "Bài viết nổi bật", todayParenting: "Thông tin nuôi con hôm nay",
  qmHospital: "Tiếng Hàn bệnh viện", qmDaycare: "Tiếng Hàn nhà trẻ", qmDaily: "Tiếng Hàn đời sống",
  qmLangDev: "Phát triển ngôn ngữ", qmHot: "Bài viết hot", qmMeetup: "Gặp gỡ khu vực",
  progress: "Tiến độ",
  learnTitle: "Học tiếng Hàn", sentences: "câu", listen: "Nghe", listenSlow: "Nghe chậm", stop: "Dừng",
  keyWords: "Từ vựng chính", situation: "Tình huống sử dụng", explanation: "Giải thích",
  favorite: "Yêu thích", favorited: "Đã yêu thích", markDone: "Hoàn thành", done: "Xong!",
  favorites: "Câu đã yêu thích", noTts: "Thiết bị này không hỗ trợ giọng nói tiếng Hàn. Hãy thử trình duyệt Chrome.",
  difficulty: "Độ khó", diffEasy: "Dễ", diffMid: "Trung bình", diffHard: "Khó",
  community: "Cộng đồng", writePost: "Viết bài", title: "Tiêu đề", content: "Nội dung",
  category: "Danh mục", selectRegion: "Chọn khu vực", anonymous: "Viết ẩn danh",
  comments: "Bình luận", writeComment: "Nhập bình luận", reply: "Trả lời",
  like: "Thích", bookmark: "Lưu", share: "Chia sẻ", report: "Báo cáo", block: "Chặn",
  translateView: "Xem bản dịch", viewOriginal: "Xem bản gốc",
  translateNotice: "Nội dung được dịch tự động, có thể khác với ý nghĩa thực tế.",
  privacyWarn: "⚠️ Xin lưu ý không để lộ thông tin cá nhân như địa chỉ chính xác, số điện thoại, ảnh mặt con.",
  reportDone: "Đã tiếp nhận báo cáo. Quản trị viên sẽ kiểm tra.",
  reportReason: "Vui lòng chọn lý do báo cáo",
  medNotice: "Thông tin y tế trong cộng đồng không thay thế chẩn đoán của chuyên gia.",
  postSuccess: "Đã đăng bài viết",
  translating: "Đang dịch...",
  translateFail: "Hiện không thể dịch. Vui lòng thử lại sau.",
  quizTitle: "Quiz tiếng Hàn", quizIntro: "Làm quiz với những câu đã học! Câu hỏi sẽ thay đổi mỗi lần.",
  quizAll: "Ngẫu nhiên tất cả", quizBest: "Cao nhất", quizNoRecord: "Chưa có kết quả",
  quizNotEnough: "Chủ đề này chưa đủ câu để tạo quiz.",
  quizQMeaning: "Câu này có nghĩa là gì?",
  quizQReverse: "Câu tiếng Hàn nào đúng với nghĩa này?",
  quizQListening: "Nghe kỹ và chọn nghĩa đúng",
  quizCorrect: "Chính xác!", quizWrong: "Tiếc quá!",
  quizNext: "Câu tiếp theo", quizFinish: "Xem kết quả",
  quizPerfect: "Hoàn hảo! Đúng hết rồi 🎉", quizGood: "Bạn đang làm rất tốt! Luyện thêm chút nữa nhé.",
  quizTryMore: "Không sao, thử lại là được!",
  quizRetry: "Làm lại", quizOtherCat: "Chọn chủ đề khác",
  practiceTitle: "Luyện hội thoại", practiceIntro: "Đóng vai như tình huống thật. Nghe lời thoại của đối phương, đến lượt mình thì tự nói nhé!",
  practiceTurns: "lượt thoại", practiceDone: "Hoàn thành",
  practiceMicTip: "🎤 Luyện nói cần quyền micro. Hoạt động tốt nhất trên Chrome. Nếu micro không dùng được, bạn có thể luyện bằng cách nghe và nói theo.",
  practiceYourTurn: "Đến lượt bạn! Hãy nói như thế này",
  practiceShowAnswer: "Xem câu tiếng Hàn",
  practiceListenFirst: "Nghe trước",
  practiceSpeak: "Nói thử", practiceListening: "Đang nghe...",
  practiceGreat: "Giỏi lắm! Rất tốt!", practiceAgain: "Hơi khác một chút. Thử lại nhé?",
  practiceOnceMore: "Nói lại", practiceSkip: "Bỏ qua", practiceNext: "Tiếp theo",
  practiceSelfCheck: "Tôi đã nói theo",
  practiceMicError: "Không dùng được micro. Vui lòng kiểm tra quyền micro của trình duyệt.",
  practiceComplete: "Hoàn thành hội thoại! Bạn làm rất tốt 👏", practiceRetry: "Luyện lại", practiceOther: "Luyện hội thoại khác",
  qmQuiz: "Quiz", qmPractice: "Luyện nói",
  parenting: "Thông tin nuôi con", source: "Nguồn", writtenAt: "Ngày viết",
  devNotice: "Tốc độ phát triển của mỗi trẻ là khác nhau. Thông tin này không thay thế chẩn đoán y khoa.",
  myPage: "Trang của tôi", learningRecord: "Lịch sử học tập", savedPosts: "Bài viết đã lưu",
  myPosts: "Bài viết của tôi", settings: "Cài đặt", languageSetting: "Cài đặt ngôn ngữ",
  notice: "Thông báo", contact: "Liên hệ", terms: "Điều khoản sử dụng", privacy: "Chính sách bảo mật",
  withdraw: "Xóa tài khoản",
  withdrawNotice: "Khi xóa tài khoản, lịch sử học tập sẽ bị xóa. Bài viết và bình luận sẽ hiển thị là 'Người dùng đã rời đi'. Nếu muốn xóa, hãy xóa trước khi rời đi.",
  todayCount: "Câu đã học hôm nay", streak: "Ngày học liên tục", totalProgress: "Tiến độ tổng", days: "ngày",
  adminPage: "Trang quản trị",
  adminLessons: "Quản lý bài học", adminPosts: "Quản lý bài viết", addSentence: "Thêm câu",
  koreanText: "Câu tiếng Hàn", vietnameseText: "Bản dịch tiếng Việt", hidePost: "Ẩn", unhidePost: "Bỏ ẩn",
  hidden: "Bài đã ẩn", reported: "Bị báo cáo",
};

const translations: Record<Locale, typeof ko> = { ko, vi };
export type TKey = keyof typeof ko;

interface I18nCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TKey) => string;
}
const Ctx = createContext<I18nCtx>({ locale: "ko", setLocale: () => {}, t: (k) => ko[k] });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem("komom_locale");
    return saved === "vi" ? "vi" : "ko";
  });
  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("komom_locale", l);
  };
  const t = (key: TKey) => translations[locale][key] ?? ko[key];
  return <Ctx.Provider value={{ locale, setLocale, t }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
