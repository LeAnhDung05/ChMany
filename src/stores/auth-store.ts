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
  authChecked: boolean;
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
    termsAccepted: boolean;
    termsVersion?: string;
    privacyVersion?: string;
  }) => Promise<Profile | null>;
  logout: () => Promise<void>;
  checkAuth: (options?: { force?: boolean }) => Promise<void>;
}

let inFlightAuthCheck: Promise<void> | null = null;

const safeBrowserStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage removal errors
    }
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      enrollments: [],
      activeLanguage: "de",
      isLoading: false,
      isLoggingOut: false,
      authChecked: false,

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
            authChecked: true,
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
            authChecked: true,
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

        set({ user: null, enrollments: [], isLoggingOut: false, authChecked: true });
      },

      checkAuth: async (options) => {
        if (!options?.force && get().authChecked) {
          return;
        }
        if (inFlightAuthCheck) {
          return inFlightAuthCheck;
        }
        inFlightAuthCheck = (async () => {
          try {
            const res = await fetch("/api/auth/me", { cache: "no-store" });
            if (res.ok) {
              const data = await res.json();
              if (data.authenticated && data.user) {
                set({
                  user: data.user,
                  enrollments: data.enrollments || [],
                  authChecked: true,
                });
                return;
              }
            }
            set({ user: null, enrollments: [], authChecked: true });
          } catch {
            set({ user: null, enrollments: [], authChecked: true });
          } finally {
            inFlightAuthCheck = null;
          }
        })();
        return inFlightAuthCheck;
      },
    }),
    {
      name: "chmany-auth-session",
      storage: createJSONStorage(() => safeBrowserStorage),
      partialize: (state) => ({ activeLanguage: state.activeLanguage }),
    }
  )
);
