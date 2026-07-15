/**
 * KOMOM 샘플(시드) 데이터 — 테스트용 더미데이터
 * 실서비스 전환 시 Supabase seed로 이관 (supabase/schema.sql 참고)
 */
import type { LearnCategory, Sentence, Post, Comment, ParentingArticle } from "../types";

export const LEARN_CATEGORIES: LearnCategory[] = [
  { id: "hospital", icon: "🏥", name: { ko: "병원", vi: "Bệnh viện" } },
  { id: "daycare", icon: "🏫", name: { ko: "어린이집", vi: "Nhà trẻ" } },
  { id: "daily", icon: "🛒", name: { ko: "일상생활", vi: "Đời sống hàng ngày" } },
  { id: "pharmacy", icon: "💊", name: { ko: "약국", vi: "Hiệu thuốc" } },
  { id: "greeting", icon: "👋", name: { ko: "인사와 자기소개", vi: "Chào hỏi & giới thiệu" } },
  { id: "emergency", icon: "🚨", name: { ko: "긴급상황", vi: "Tình huống khẩn cấp" } },
  { id: "child-talk", icon: "🧸", name: { ko: "자녀와 대화하기", vi: "Nói chuyện với con" } },
  { id: "office", icon: "🏛️", name: { ko: "관공서", vi: "Cơ quan hành chính" } },
];

export const SENTENCES: Sentence[] = [
  // ── 병원 ──
  {
    id: "s1", categoryId: "hospital", order: 1, difficulty: 1,
    ko: "아이가 열이 나요.",
    translations: { vi: "Con tôi bị sốt." },
    keyWords: [
      { ko: "아이", vi: "con, trẻ em" },
      { ko: "열", vi: "sốt" },
      { ko: "나요", vi: "bị, có" },
    ],
    situation: {
      ko: "아이가 열이 나서 병원이나 약국에 갔을 때 사용합니다.",
      vi: "Dùng khi đưa con đến bệnh viện hoặc hiệu thuốc vì con bị sốt.",
    },
  },
  {
    id: "s2", categoryId: "hospital", order: 2, difficulty: 1,
    ko: "어제부터 기침을 했어요.",
    translations: { vi: "Con tôi bị ho từ hôm qua." },
    keyWords: [
      { ko: "어제부터", vi: "từ hôm qua" },
      { ko: "기침", vi: "ho" },
    ],
    situation: {
      ko: "의사 선생님께 증상이 시작된 시점을 설명할 때 사용합니다.",
      vi: "Dùng khi giải thích với bác sĩ về thời điểm bắt đầu triệu chứng.",
    },
  },
  {
    id: "s3", categoryId: "hospital", order: 3, difficulty: 2,
    ko: "약은 하루에 몇 번 먹어야 해요?",
    translations: { vi: "Thuốc này phải uống mấy lần một ngày?" },
    keyWords: [
      { ko: "약", vi: "thuốc" },
      { ko: "하루에", vi: "một ngày" },
      { ko: "몇 번", vi: "mấy lần" },
    ],
    situation: {
      ko: "약국에서 복용 방법을 물어볼 때 사용합니다.",
      vi: "Dùng khi hỏi cách uống thuốc tại hiệu thuốc.",
    },
  },
  {
    id: "s4", categoryId: "hospital", order: 4, difficulty: 2,
    ko: "예방접종을 하러 왔어요.",
    translations: { vi: "Tôi đến để tiêm phòng cho con." },
    keyWords: [
      { ko: "예방접종", vi: "tiêm phòng" },
      { ko: "~하러 왔어요", vi: "đến để làm ~" },
    ],
    situation: {
      ko: "소아과에서 예방접종 접수를 할 때 사용합니다.",
      vi: "Dùng khi đăng ký tiêm phòng tại khoa nhi.",
    },
  },
  // ── 어린이집 ──
  {
    id: "s5", categoryId: "daycare", order: 1, difficulty: 1,
    ko: "아이가 오늘 밥을 잘 먹었나요?",
    translations: { vi: "Hôm nay con tôi có ăn cơm tốt không?" },
    keyWords: [
      { ko: "밥", vi: "cơm" },
      { ko: "잘 먹었나요?", vi: "có ăn tốt không?" },
    ],
    situation: {
      ko: "어린이집 하원 시간에 선생님께 물어볼 때 사용합니다.",
      vi: "Dùng khi hỏi cô giáo lúc đón con ở nhà trẻ.",
    },
  },
  {
    id: "s6", categoryId: "daycare", order: 2, difficulty: 1,
    ko: "오늘 조금 늦게 데리러 갈게요.",
    translations: { vi: "Hôm nay tôi sẽ đến đón con muộn một chút." },
    keyWords: [
      { ko: "늦게", vi: "muộn" },
      { ko: "데리러 가다", vi: "đến đón" },
    ],
    situation: {
      ko: "하원 시간보다 늦을 것 같을 때 미리 연락하며 사용합니다.",
      vi: "Dùng khi báo trước là sẽ đón con muộn hơn giờ tan lớp.",
    },
  },
  {
    id: "s7", categoryId: "daycare", order: 3, difficulty: 2,
    ko: "준비물이 있으면 알려주세요.",
    translations: { vi: "Nếu có đồ dùng cần chuẩn bị, xin hãy cho tôi biết." },
    keyWords: [
      { ko: "준비물", vi: "đồ dùng cần chuẩn bị" },
      { ko: "알려주세요", vi: "xin cho tôi biết" },
    ],
    situation: {
      ko: "선생님께 준비물 안내를 부탁드릴 때 사용합니다.",
      vi: "Dùng khi nhờ cô giáo thông báo về đồ dùng cần chuẩn bị.",
    },
  },
  // ── 일상생활 ──
  {
    id: "s8", categoryId: "daily", order: 1, difficulty: 1,
    ko: "이것은 얼마예요?",
    translations: { vi: "Cái này bao nhiêu tiền?" },
    keyWords: [
      { ko: "이것", vi: "cái này" },
      { ko: "얼마", vi: "bao nhiêu tiền" },
    ],
    situation: {
      ko: "시장이나 가게에서 가격을 물어볼 때 사용합니다.",
      vi: "Dùng khi hỏi giá ở chợ hoặc cửa hàng.",
    },
  },
  {
    id: "s9", categoryId: "daily", order: 2, difficulty: 1,
    ko: "카드로 결제할게요.",
    translations: { vi: "Tôi sẽ thanh toán bằng thẻ." },
    keyWords: [
      { ko: "카드", vi: "thẻ" },
      { ko: "결제하다", vi: "thanh toán" },
    ],
    situation: {
      ko: "가게에서 카드로 계산할 때 사용합니다.",
      vi: "Dùng khi thanh toán bằng thẻ ở cửa hàng.",
    },
  },
  {
    id: "s10", categoryId: "daily", order: 3, difficulty: 1,
    ko: "다시 한번 말씀해 주세요.",
    translations: { vi: "Xin hãy nói lại một lần nữa." },
    keyWords: [
      { ko: "다시 한번", vi: "một lần nữa" },
      { ko: "말씀해 주세요", vi: "xin hãy nói" },
    ],
    situation: {
      ko: "상대방의 말을 이해하지 못했을 때 정중하게 다시 부탁하는 표현입니다.",
      vi: "Cách nói lịch sự khi chưa nghe rõ và muốn đối phương nói lại.",
    },
  },
  // ── 긴급상황 ──
  {
    id: "s11", categoryId: "emergency", order: 1, difficulty: 2,
    ko: "구급차를 불러 주세요.",
    translations: { vi: "Xin hãy gọi xe cấp cứu." },
    keyWords: [
      { ko: "구급차", vi: "xe cấp cứu" },
      { ko: "부르다", vi: "gọi" },
    ],
    situation: {
      ko: "응급 상황에서 주변 사람에게 도움을 요청할 때 사용합니다. 응급 전화는 119입니다.",
      vi: "Dùng khi nhờ người xung quanh giúp trong tình huống khẩn cấp. Số cấp cứu là 119.",
    },
  },
  // ── 자녀와 대화 ──
  {
    id: "s12", categoryId: "child-talk", order: 1, difficulty: 1,
    ko: "오늘 뭐 하고 놀았어?",
    translations: { vi: "Hôm nay con chơi gì?" },
    keyWords: [
      { ko: "뭐", vi: "cái gì" },
      { ko: "놀다", vi: "chơi" },
    ],
    situation: {
      ko: "아이와 하루를 이야기하며 대화를 시작할 때 사용합니다.",
      vi: "Dùng để bắt đầu trò chuyện với con về một ngày của bé.",
    },
  },
];

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

export const COMMUNITY_CATEGORIES = [
  { id: "free", name: { ko: "자유 이야기", vi: "Trò chuyện tự do" }, icon: "💬" },
  { id: "worry", name: { ko: "육아 고민", vi: "Nỗi lo nuôi con" }, icon: "🤱" },
  { id: "daycare", name: { ko: "어린이집·유치원", vi: "Nhà trẻ · Mẫu giáo" }, icon: "🏫" },
  { id: "langdev", name: { ko: "자녀 언어발달", vi: "Phát triển ngôn ngữ" }, icon: "🗣️" },
  { id: "health", name: { ko: "병원·건강", vi: "Bệnh viện · Sức khỏe" }, icon: "🏥" },
  { id: "life", name: { ko: "한국 생활", vi: "Cuộc sống Hàn Quốc" }, icon: "🏠" },
  { id: "visa", name: { ko: "비자·행정", vi: "Visa · Hành chính" }, icon: "📋" },
  { id: "meetup", name: { ko: "지역 모임", vi: "Gặp gỡ khu vực" }, icon: "📍" },
  { id: "vn", name: { ko: "베트남 엄마 모임", vi: "Hội mẹ Việt Nam" }, icon: "🇻🇳" },
  { id: "sos", name: { ko: "긴급 도움 요청", vi: "Cần giúp gấp" }, icon: "🆘" },
];

export const SEED_POSTS: Post[] = [
  {
    id: "p1", categoryId: "daycare", authorId: "demo1", authorNickname: "Thu맘", anonymous: false,
    region: "경기",
    title: "어린이집 준비물은 어디에서 확인하나요?",
    content: "어린이집에서 준비물을 가져오라고 했는데 제가 한국어를 잘 이해하지 못했어요. 보통 어디에서 확인할 수 있나요?",
    translated: {
      vi: "Nhà trẻ bảo mang đồ dùng chuẩn bị nhưng tôi chưa hiểu rõ tiếng Hàn. Thường thì có thể kiểm tra ở đâu ạ?",
      titleVi: "Kiểm tra đồ dùng chuẩn bị cho nhà trẻ ở đâu?",
    },
    likes: ["u2", "u3", "u4"], bookmarks: [], reportCount: 0, hidden: false, createdAt: daysAgo(1),
  },
  {
    id: "p2", categoryId: "langdev", authorId: "demo2", authorNickname: "린엄마", anonymous: false,
    region: "서울",
    title: "집에서 아이와 어떤 놀이를 하면 좋을까요?",
    content: "아이가 말을 많이 하지 않아서 걱정돼요. 집에서 쉽게 할 수 있는 말놀이가 있으면 알려주세요.",
    translated: {
      vi: "Con tôi ít nói nên tôi hơi lo. Có trò chơi ngôn ngữ nào dễ làm ở nhà không ạ?",
      titleVi: "Chơi gì với con ở nhà thì tốt?",
    },
    likes: ["u1", "u5"], bookmarks: [], reportCount: 0, hidden: false, createdAt: daysAgo(2),
  },
  {
    id: "p3", categoryId: "vn", authorId: "demo3", authorNickname: "익명", anonymous: true,
    region: "인천",
    title: "인천 사는 베트남 엄마들 계신가요?",
    content: "아이가 두 살이에요. 인천에서 같이 놀이터 가거나 이야기 나눌 베트남 엄마 친구를 찾고 있어요!",
    translated: {
      vi: "Con mình 2 tuổi. Mình đang tìm các mẹ Việt ở Incheon để cùng đi công viên và trò chuyện!",
      titleVi: "Có mẹ Việt nào sống ở Incheon không?",
    },
    likes: ["u1", "u2", "u3", "u4", "u5"], bookmarks: [], reportCount: 0, hidden: false, createdAt: daysAgo(0),
  },
];

export const SEED_COMMENTS: Comment[] = [
  {
    id: "c1", postId: "p1", authorId: "demo4", authorNickname: "하준맘", anonymous: false,
    content: "보통 '키즈노트' 앱 알림장에 준비물 공지가 올라와요. 선생님께 '준비물이 있으면 알려주세요'라고 말씀드려도 좋아요!",
    createdAt: daysAgo(1),
  },
  {
    id: "c2", postId: "p2", authorId: "demo5", authorNickname: "민트", anonymous: false,
    content: "그림책을 읽으면서 그림을 손가락으로 가리키고 이름을 말해주는 놀이가 좋아요. 아이의 발달 속도에는 개인차가 있으니, 걱정이 계속되면 육아종합지원센터나 다문화가족지원센터에서 무료 언어발달 상담을 받아보실 수 있어요.",
    createdAt: daysAgo(1),
  },
];

export const PARENTING_ARTICLES: ParentingArticle[] = [
  {
    id: "a1", emoji: "🗣️",
    category: { ko: "자녀 언어발달", vi: "Phát triển ngôn ngữ" },
    title: {
      ko: "엄마의 모국어로 말해도 될까요?",
      vi: "Mẹ có thể nói với con bằng tiếng mẹ đẻ không?",
    },
    body: {
      ko: "네, 괜찮습니다. 엄마가 가장 편한 언어로 아이에게 풍부하게 말을 걸어주는 것이 아이의 언어 발달에 도움이 됩니다.\n\n이중언어 환경 자체가 언어지연의 원인이 되는 것은 아닙니다. 아이는 두 언어를 함께 배울 수 있으며, 엄마의 모국어는 아이에게 소중한 자산이 됩니다.\n\n집에서는 베트남어로, 어린이집에서는 한국어로 자연스럽게 두 언어를 접하게 해 주세요. 발달이 걱정된다면 다문화가족지원센터의 무료 언어발달 지원 서비스를 이용할 수 있습니다.",
      vi: "Có, hoàn toàn được. Việc mẹ nói chuyện nhiều với con bằng ngôn ngữ mẹ thấy thoải mái nhất sẽ giúp ích cho sự phát triển ngôn ngữ của trẻ.\n\nMôi trường song ngữ không phải là nguyên nhân gây chậm nói. Trẻ có thể học hai ngôn ngữ cùng lúc, và tiếng mẹ đẻ của mẹ là tài sản quý giá cho con.\n\nHãy để con tiếp xúc tự nhiên: tiếng Việt ở nhà, tiếng Hàn ở nhà trẻ. Nếu lo lắng về sự phát triển, mẹ có thể sử dụng dịch vụ hỗ trợ phát triển ngôn ngữ miễn phí tại Trung tâm hỗ trợ gia đình đa văn hóa.",
    },
    source: "다문화가족지원포털 다누리 (참고)", writtenAt: "2026-07-01",
  },
  {
    id: "a2", emoji: "💉",
    category: { ko: "예방접종", vi: "Tiêm phòng" },
    title: {
      ko: "국가예방접종은 무료입니다",
      vi: "Tiêm chủng quốc gia là miễn phí",
    },
    body: {
      ko: "만 12세 이하 어린이는 지정 의료기관에서 국가예방접종을 무료로 받을 수 있습니다.\n\n접종 기록은 '예방접종도우미' 사이트나 아기수첩에서 확인할 수 있어요. 병원에 갈 때는 아기수첩을 꼭 가져가세요.\n\n접종 일정은 아이의 개월 수에 따라 다르므로, 소아과에서 다음 접종 시기를 확인해 두면 좋습니다.",
      vi: "Trẻ em dưới 12 tuổi được tiêm chủng quốc gia miễn phí tại các cơ sở y tế được chỉ định.\n\nCó thể kiểm tra lịch sử tiêm trên trang 'Hỗ trợ tiêm chủng' hoặc sổ tay em bé. Khi đến bệnh viện, nhớ mang theo sổ tay em bé.\n\nLịch tiêm khác nhau theo tháng tuổi của con, nên hỏi bác sĩ nhi về lần tiêm tiếp theo.",
    },
    source: "질병관리청 예방접종도우미 (참고)", writtenAt: "2026-06-20",
  },
  {
    id: "a3", emoji: "📚",
    category: { ko: "부모와 아이의 한국어 놀이", vi: "Trò chơi tiếng Hàn cùng con" },
    title: {
      ko: "그림책 읽어주기, 이렇게 해 보세요",
      vi: "Đọc sách tranh cho con, hãy thử cách này",
    },
    body: {
      ko: "그림책을 읽을 때는 글자를 그대로 읽는 것보다 그림을 함께 보며 이야기하는 것이 좋습니다.\n\n1. 그림을 가리키며 \"이게 뭐야?\" 하고 물어보세요.\n2. 아이가 대답할 때까지 천천히 기다려 주세요.\n3. 아이가 말하면 \"맞아, 강아지야!\" 하고 반응해 주세요.\n4. 같은 책을 여러 번 읽어도 괜찮아요. 반복은 아이에게 안정감을 줍니다.\n\n한국어 그림책은 가까운 도서관에서 무료로 빌릴 수 있고, 많은 도서관에 베트남어 그림책도 있습니다.",
      vi: "Khi đọc sách tranh, thay vì chỉ đọc chữ, hãy cùng con xem tranh và trò chuyện.\n\n1. Chỉ vào tranh và hỏi \"Đây là gì?\"\n2. Kiên nhẫn chờ con trả lời.\n3. Khi con nói, hãy phản hồi: \"Đúng rồi, là cún con!\"\n4. Đọc lại một cuốn nhiều lần cũng tốt. Sự lặp lại mang lại cảm giác an toàn cho trẻ.\n\nCó thể mượn sách tranh tiếng Hàn miễn phí ở thư viện gần nhà, nhiều thư viện còn có cả sách tranh tiếng Việt.",
    },
    source: "KOMOM 편집팀", writtenAt: "2026-07-10",
  },
];

export const REGIONS = ["서울", "경기", "인천", "부산", "대구", "대전", "광주", "기타"];
export const CHILD_AGE_GROUPS = [
  { id: "none", ko: "자녀 없음", vi: "Chưa có con" },
  { id: "pregnant", ko: "임신 중", vi: "Đang mang thai" },
  { id: "0-2", ko: "0~2세", vi: "0~2 tuổi" },
  { id: "3-5", ko: "3~5세", vi: "3~5 tuổi" },
  { id: "6-9", ko: "6~9세", vi: "6~9 tuổi" },
  { id: "10+", ko: "10세 이상", vi: "Trên 10 tuổi" },
];
