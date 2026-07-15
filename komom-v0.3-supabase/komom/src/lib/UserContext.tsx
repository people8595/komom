/** 로그인 사용자 컨텍스트 — 앱 시작 시 1회 로드 후 전 화면에서 사용 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { UserProfile } from "../types";
import { getUser } from "./db";

interface UserCtx {
  user: UserProfile | null;
  loading: boolean;
  setUser: (u: UserProfile | null) => void;
}

const Ctx = createContext<UserCtx>({ user: null, loading: true, setUser: () => {} });

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  return <Ctx.Provider value={{ user, loading, setUser }}>{children}</Ctx.Provider>;
}

export const useUser = () => useContext(Ctx);
