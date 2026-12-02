import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Profile, UserLanguageEnrollment, UserRole } from "@/types";
import { isUserPro } from "@/lib/subscription";

interface AuthState {
  user: Profile | null;
  enrollments: UserLanguageEnrollment[];
  activeLanguage: "de" | "zh";
  isLoading: boolean;
  isLoggingOut: boolean;
  setUser: (user: Profile | null) => void;
  setEnrollments: (enrollments: UserLanguageEnrollment[]) => void;
  setActiveLanguage: (lang: "de" | "zh") => void;
  hasRole: (role: UserRole) => boolean;
  isPro: () => boolean;
  login: (email: string, password: string) => Promise<Profile>;
  register: (params: {
    fullName: string;
    email: string;
    password: string;
    role?: "student" | "teacher";
    language?: "de" | "zh";
  }) => Promise<Profile | null>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      enrollments: [],
      activeLanguage: "de",
      isLoading: false,
      isLoggingOut: false,

      setUser: (user) => set({ user }),
      setEnrollments: (enrollments) => set({ enrollments }),
      setActiveLanguage: (activeLanguage) => set({ activeLanguage }),

      hasRole: (role: UserRole) => {
        const roles = get().user?.roles || [];
        if (roles.includes("super_admin")) return true;
        return roles.includes(role);
      },

      isPro: () => {
        return isUserPro(get().user);
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            const authErr = new Error(data.error || "Đăng nhập thất bại") as Error & {
              code?: string;
            };
            authErr.code = data.code;
            throw authErr;
          }

          set({
            user: data.user,
            enrollments: data.enrollments || [],
            isLoading: false,
          });

          return data.user;
        } catch (error: any) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (params) => {
        set({ isLoading: true });
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(params),
          });
          const data = await res.json();
          if (res.status === 202 && data.requiresEmailVerification === true) {
            set({ isLoading: false });
            return null;
          }
          if (!res.ok || !data.success) {
            throw new Error(data.error || "Đăng ký thất bại");
          }

          const targetLang = params.language || "de";
          set({
            user: data.user,
            enrollments: data.enrollments || [],
            activeLanguage: targetLang,
            isLoading: false,
          });

          return data.user;
        } catch (error: any) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        const prevUserId = get().user?.id;
        set({ isLoggingOut: true });
        try {
          if (typeof window !== "undefined") {
            await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
            try {
              const keysToDelete: string[] = [];
              for (let i = 0; i < window.localStorage.length; i++) {
                const k = window.localStorage.key(i);
                if (!k) continue;
                if (
                  k.startsWith("lesson_notes_") ||
                  k.startsWith("exam_draft_") ||
                  (prevUserId && k.startsWith(`chmany_exam_draft_${prevUserId}_`))
                ) {
                  keysToDelete.push(k);
                }
              }
              for (const k of keysToDelete) {
                window.localStorage.removeItem(k);
              }
            } catch {}
          }
        } catch {}

        set({ user: null, enrollments: [], isLoggingOut: false });
      },

      checkAuth: async () => {
        try {
          const res = await fetch("/api/auth/me");
          if (res.ok) {
            const data = await res.json();
            if (data.authenticated && data.user) {
              set({ user: data.user, enrollments: data.enrollments || [] });
            } else {
              set({ user: null, enrollments: [] });
            }
          }
        } catch {
          set({ user: null, enrollments: [] });
        }
      },
    }),
    {
      name: "chmany-auth-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ activeLanguage: state.activeLanguage }),
    }
  )
);
