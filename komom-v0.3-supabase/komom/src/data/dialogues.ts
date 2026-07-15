/**
 * 대화연습 시나리오 데이터
 * - role "other": 상대방(의사·선생님·약사) → 음성으로 듣기
 * - role "me":    사용자(엄마) 차례 → 따라 말하기 / 음성인식 연습
 * 실서비스 전환 시 Supabase learning_dialogues 테이블로 이관
 */

export interface DialogueTurn {
  role: "other" | "me";
  ko: string;
  translations: Record<string, string>; // locale → 번역
}

export interface Dialogue {
  id: string;
  icon: string;
  categoryId: string; // 학습 카테고리와 연결
  title: Record<string, string>;
  otherLabel: Record<string, string>; // 상대방 호칭 (의사 선생님 등)
  turns: DialogueTurn[];
}

export const DIALOGUES: Dialogue[] = [
  {
    id: "d1",
    icon: "🏥",
    categoryId: "hospital",
    title: { ko: "소아과 진료 받기", vi: "Khám nhi khoa" },
    otherLabel: { ko: "의사 선생님", vi: "Bác sĩ" },
    turns: [
      {
        role: "other",
        ko: "안녕하세요. 아이가 어디가 아파서 왔어요?",
        translations: { vi: "Xin chào. Bé bị làm sao mà đến khám vậy ạ?" },
      },
      {
        role: "me",
        ko: "아이가 열이 나요.",
        translations: { vi: "Con tôi bị sốt." },
      },
      {
        role: "other",
        ko: "언제부터 열이 났어요?",
        translations: { vi: "Bé sốt từ khi nào?" },
      },
      {
        role: "me",
        ko: "어제 저녁부터 열이 났어요.",
        translations: { vi: "Bé sốt từ tối hôm qua." },
      },
      {
        role: "other",
        ko: "네, 진찰해 볼게요. 감기예요. 약을 처방해 드릴게요.",
        translations: { vi: "Vâng, để tôi khám cho bé. Bé bị cảm. Tôi sẽ kê thuốc cho bé." },
      },
      {
        role: "me",
        ko: "약은 하루에 몇 번 먹어야 해요?",
        translations: { vi: "Thuốc này phải uống mấy lần một ngày?" },
      },
      {
        role: "other",
        ko: "하루에 세 번, 밥 먹고 30분 후에 먹이세요.",
        translations: { vi: "Ngày ba lần, cho bé uống sau khi ăn 30 phút." },
      },
      {
        role: "me",
        ko: "네, 감사합니다.",
        translations: { vi: "Vâng, cảm ơn bác sĩ." },
      },
    ],
  },
  {
    id: "d2",
    icon: "🏫",
    categoryId: "daycare",
    title: { ko: "어린이집 선생님과 대화하기", vi: "Nói chuyện với cô giáo nhà trẻ" },
    otherLabel: { ko: "선생님", vi: "Cô giáo" },
    turns: [
      {
        role: "other",
        ko: "어머니, 안녕하세요!",
        translations: { vi: "Chào chị!" },
      },
      {
        role: "me",
        ko: "선생님, 안녕하세요.",
        translations: { vi: "Chào cô ạ." },
      },
      {
        role: "other",
        ko: "오늘 아이 컨디션은 어때요?",
        translations: { vi: "Hôm nay tình trạng của bé thế nào ạ?" },
      },
      {
        role: "me",
        ko: "오늘 아이 컨디션이 안 좋아요.",
        translations: { vi: "Hôm nay bé không được khỏe." },
      },
      {
        role: "other",
        ko: "그렇군요. 오늘은 실내에서 조용히 놀게 할게요.",
        translations: { vi: "Vậy ạ. Hôm nay cô sẽ cho bé chơi yên tĩnh trong lớp." },
      },
      {
        role: "me",
        ko: "네, 부탁드려요. 그리고 내일은 병원에 가야 해서 결석해요.",
        translations: { vi: "Vâng, nhờ cô ạ. Và ngày mai bé phải đi bệnh viện nên sẽ nghỉ học." },
      },
      {
        role: "other",
        ko: "알겠습니다. 내일 결석 처리할게요. 몸조리 잘하세요!",
        translations: { vi: "Vâng, cô sẽ ghi nhận bé nghỉ ngày mai. Chúc bé mau khỏe!" },
      },
      {
        role: "me",
        ko: "감사합니다. 안녕히 계세요.",
        translations: { vi: "Cảm ơn cô. Chào cô ạ." },
      },
    ],
  },
  {
    id: "d3",
    icon: "💊",
    categoryId: "pharmacy",
    title: { ko: "약국에서 약 받기", vi: "Nhận thuốc ở hiệu thuốc" },
    otherLabel: { ko: "약사님", vi: "Dược sĩ" },
    turns: [
      {
        role: "me",
        ko: "안녕하세요. 처방전 여기 있어요.",
        translations: { vi: "Xin chào. Đơn thuốc đây ạ." },
      },
      {
        role: "other",
        ko: "네, 잠시만 기다려 주세요. ... 약 나왔습니다.",
        translations: { vi: "Vâng, chị chờ một chút nhé. ... Thuốc của chị đây ạ." },
      },
      {
        role: "me",
        ko: "아이 몸무게는 12킬로예요. 약이 맞아요?",
        translations: { vi: "Bé nặng 12 kg. Thuốc này có đúng liều không ạ?" },
      },
      {
        role: "other",
        ko: "네, 몸무게에 맞게 조제했어요. 시럽은 하루 세 번 5밀리씩 먹이세요.",
        translations: { vi: "Vâng, thuốc đã được pha đúng theo cân nặng. Siro cho bé uống ngày ba lần, mỗi lần 5 ml." },
      },
      {
        role: "me",
        ko: "네, 알겠습니다. 감사합니다.",
        translations: { vi: "Vâng, tôi hiểu rồi. Cảm ơn ạ." },
      },
    ],
  },
];
