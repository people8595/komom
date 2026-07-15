/** KOMOM 앱 루트: 사용자 로드(로컬 또는 Supabase 세션) → 온보딩 or 메인 */
import { useEffect, useState } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { I18nProvider } from "./i18n";
import { UserProvider, useUser } from "./lib/UserContext";
import { BottomNav } from "./components/Shared";
import { LanguageSelect, Login } from "./pages/Onboarding";
import Home from "./pages/Home";
import { LearnCategories, LessonList, Favorites } from "./pages/Learn";
import { CommunityHome, CommunityByCat, PostDetail, WritePost } from "./pages/Community";
import { ParentingHome, ParentingDetail } from "./pages/Parenting";
import MyPage from "./pages/MyPage";
import Admin from "./pages/Admin";
import { QuizHome, QuizPlay } from "./pages/Quiz";
import { PracticeHome, PracticePlay } from "./pages/Practice";

function Shell() {
  const { user, loading } = useUser();
  const [step, setStep] = useState<"lang" | "login" | "main">("lang");

  // 사용자 로드 완료 시 단계 결정
  useEffect(() => {
    if (!loading) setStep(user ? "main" : "lang");
  }, [loading, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <span className="text-5xl">🌸</span>
        <p className="text-sm text-ink-faint">KOMOM</p>
      </div>
    );
  }

  return (
    <HashRouter>
      {step === "lang" && <LanguageSelect onDone={() => setStep("login")} />}
      {step === "login" && <Login onDone={() => setStep("main")} />}
      {step === "main" && (
        <>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<LearnCategories />} />
            <Route path="/learn/:categoryId" element={<LessonList />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/quiz" element={<QuizHome />} />
            <Route path="/quiz/:categoryId" element={<QuizPlay />} />
            <Route path="/practice" element={<PracticeHome />} />
            <Route path="/practice/:dialogueId" element={<PracticePlay />} />
            <Route path="/community" element={<CommunityHome />} />
            <Route path="/community/cat/:catId" element={<CommunityByCat />} />
            <Route path="/community/post/:postId" element={<PostDetail />} />
            <Route path="/community/write" element={<WritePost />} />
            <Route path="/parenting" element={<ParentingHome />} />
            <Route path="/parenting/:articleId" element={<ParentingDetail />} />
            <Route path="/my" element={<MyPage onLogout={() => setStep("lang")} />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
          <BottomNav />
        </>
      )}
    </HashRouter>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <UserProvider>
        <Shell />
      </UserProvider>
    </I18nProvider>
  );
}
