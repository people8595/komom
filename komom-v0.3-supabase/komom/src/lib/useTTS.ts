/**
 * 한국어 음성 재생 훅 (요구사항 10번)
 * 재생 우선순위:
 *   1) 관리자가 등록한 audioUrl(MP3)이 있으면 해당 파일 재생
 *   2) 없으면 Web Speech API 한국어 TTS 재생
 *   3) 둘 다 불가하면 안내문 표시 (supported=false)
 * - 여러 번 빠르게 눌러도 겹치지 않도록 재생 전 기존 음성 중단
 */
import { useCallback, useEffect, useRef, useState } from "react";

export function useTTS() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const koVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  // 한국어 음성 선택 (voices는 비동기로 로드될 수 있음)
  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      koVoiceRef.current =
        voices.find((v) => v.lang === "ko-KR") ??
        voices.find((v) => v.lang.startsWith("ko")) ??
        null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const stop = useCallback(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeakingId(null);
  }, []);

  /**
   * @param id    재생 상태 표시용 고유 키 (예: "s1-slow")
   * @param text  한국어 문장
   * @param rate  1 = 일반, 0.6 = 느리게
   * @param audioUrl 등록된 MP3가 있으면 우선 재생
   */
  const speak = useCallback(
    (id: string, text: string, rate = 1, audioUrl?: string) => {
      stop(); // 기존 음성 중단 → 겹침 방지

      // 1) MP3 우선
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        audio.onended = () => setSpeakingId(null);
        audio.onerror = () => speakTTS(id, text, rate); // MP3 실패 시 TTS 폴백
        audioRef.current = audio;
        setSpeakingId(id);
        void audio.play();
        return;
      }
      speakTTS(id, text, rate);

      function speakTTS(ttsId: string, ttsText: string, ttsRate: number) {
        if (!("speechSynthesis" in window)) {
          setSupported(false);
          return;
        }
        const u = new SpeechSynthesisUtterance(ttsText);
        u.lang = "ko-KR";
        if (koVoiceRef.current) u.voice = koVoiceRef.current;
        u.rate = ttsRate;
        u.onend = () => setSpeakingId(null);
        u.onerror = () => setSpeakingId(null);
        setSpeakingId(ttsId);
        window.speechSynthesis.speak(u);
      }
    },
    [stop]
  );

  // 화면 이탈 시 음성 중단
  useEffect(() => stop, [stop]);

  return { speak, stop, speakingId, supported };
}
