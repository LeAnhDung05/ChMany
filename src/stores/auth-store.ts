import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { BillingCycle, Profile, SubscriptionTier, UserLanguageEnrollment, UserRole } from "@/types";
import { isUserPro } from "@/lib/subscription";

interface AuthState {
  user: Profile | null;
  enrollments: UserLanguageEnrollment[];
  activeLanguage: "de" | "zh";
  isLoading: boolean;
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
  }) => Promise<Profile>;
  upgradeToPremium: (tier?: SubscriptionTier, cycle?: BillingCycle) => Promise<Profile | null>;
  loginAsDemo: (role: "student" | "admin" | "teacher") => void;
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
            throw new Error(data.error || "Đăng nhập thất bại");
          }

          set({
            user: data.user,
            enrollments: data.enrollments || [],
            isLoading: false,
          });

          // Set client-side session cookie fallback
          if (typeof document !== "undefined") {
            document.cookie = `auth-user-id=${data.user.id}; path=/; max-age=2592000; SameSite=Lax`;
          }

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

          // Set client-side session cookie fallback
          if (typeof document !== "undefined") {
            document.cookie = `auth-user-id=${data.user.id}; path=/; max-age=2592000; SameSite=Lax`;
          }

          return data.user;
        } catch (error: any) {
          set({ isLoading: false });
          throw error;
        }
      },

      upgradeToPremium: async (tier = "pro", cycle = "monthly") => {
        const currentUser = get().user;
        if (!currentUser) return null;

        const durationDays = cycle === "yearly" ? 365 : cycle === "lifetime" ? 36500 : 30;
        const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();

        const updatedUser: Profile = {
          ...currentUser,
          isPremium: true,
          subscriptionTier: tier,
          billingCycle: cycle,
          subscriptionExpiresAt: expiresAt,
        };

        set({ user: updatedUser });

        try {
          if (typeof window !== "undefined") {
            await fetch("/api/subscription/upgrade", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: currentUser.id,
                tier,
                billingCycle: cycle,
              }),
            }).catch(() => {});
          }
        } catch {}

        return updatedUser;
      },

      loginAsDemo: (role) => {
        let demoUser: Profile;
        let demoEnrollments: UserLanguageEnrollment[] = [];

        if (role === "admin") {
          demoUser = {
            id: "user_admin_demo",
            email: "admin@chmany.edu.vn",
            fullName: "Quản Trị Viên (Admin)",
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            roles: ["admin", "super_admin"],
            isPremium: true,
            subscriptionTier: "vip",
            createdAt: new Date().toISOString(),
          };
        } else if (role === "teacher") {
          demoUser = {
            id: "user_teacher_demo",
            email: "teacher@chmany.edu.vn",
            fullName: "Cô Lê Thị Hoa",
            preferredLocale: "vi-VN",
            preferredChineseScript: "traditional",
            timezone: "Asia/Ho_Chi_Minh",
            roles: ["teacher"],
            isPremium: true,
            subscriptionTier: "vip",
            createdAt: new Date().toISOString(),
          };
        } else {
          demoUser = {
            id: "user_student_demo",
            email: "student@chmany.edu.vn",
            fullName: "Nguyễn Văn Đức",
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            roles: ["student"],
            isPremium: false,
            subscriptionTier: "free",
            createdAt: new Date().toISOString(),
          };
          demoEnrollments = [
            {
              id: "enr_1",
              userId: "user_student_demo",
              languageCode: "de",
              targetFramework: "cefr",
              targetLevel: "A1",
              learningGoal: "study_abroad",
              isActive: true,
              createdAt: new Date().toISOString(),
            },
            {
              id: "enr_2",
              userId: "user_student_demo",
              languageCode: "zh",
              targetFramework: "hsk",
              targetLevel: "HSK 1",
              learningGoal: "exam_prep",
              isActive: true,
              createdAt: new Date().toISOString(),
            },
          ];
        }

        set({ user: demoUser, enrollments: demoEnrollments });

        if (typeof document !== "undefined") {
          document.cookie = `auth-user-id=${demoUser.id}; path=/; max-age=2592000; SameSite=Lax`;
        }
      },

      logout: async () => {
        try {
          if (typeof window !== "undefined") {
            await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
          }
        } catch {}

        if (typeof document !== "undefined") {
          document.cookie = "auth-user-id=; path=/; max-age=0;";
        }

        set({ user: null, enrollments: [] });
      },

      checkAuth: async () => {
        try {
          const res = await fetch("/api/auth/me");
          if (res.ok) {
            const data = await res.json();
            if (data.authenticated && data.user) {
              set({ user: data.user, enrollments: data.enrollments || [] });
            }
          }
        } catch {}
      },
    }),
    {
      name: "chmany-auth-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        enrollments: state.enrollments,
        activeLanguage: state.activeLanguage,
      }),
    }
  )
);
