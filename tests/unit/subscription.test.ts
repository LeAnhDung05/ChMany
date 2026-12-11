import { describe, it, expect } from "vitest";
import {
  isUserPro,
  isUserLifetimePro,
  canAccessCourse,
  canAccessExam,
  SUBSCRIPTION_PLANS,
  LIFETIME_PRO_PRICE_VND,
} from "@/lib/subscription";
import { repository } from "@/lib/db/repository";
import { Course, Examination, Profile } from "@/types";
import {
  SEED_COURSES,
  SEED_EXAMINATIONS,
  SEED_GRAMMAR,
  SEED_VOCABULARY,
} from "@/lib/db/seed-data";

describe("Subscription System & Content Gating Audit", () => {
  const freeStudent: Profile = {
    id: "user_test_free",
    email: "free@chmany.edu.vn",
    fullName: "Học Viên Free",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["student"],
    isPremium: false,
    subscriptionTier: "free",
    createdAt: new Date().toISOString(),
  };

  const proStudent: Profile = {
    id: "user_test_pro",
    email: "pro@chmany.edu.vn",
    fullName: "Học Viên Pro",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["student"],
    isPremium: true,
    subscriptionTier: "pro",
    subscriptionExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    billingCycle: "monthly",
    createdAt: new Date().toISOString(),
  };

  const expiredProStudent: Profile = {
    ...proStudent,
    isPremium: false,
    subscriptionTier: "pro",
    subscriptionExpiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Expired yesterday
  };

  const adminUser: Profile = {
    id: "user_test_admin",
    email: "admin@chmany.edu.vn",
    fullName: "Quản Trị Viên",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["admin"],
    createdAt: new Date().toISOString(),
  };

  const freeCourse: Course = {
    id: "course_free",
    levelId: "de_a1",
    languageCode: "de",
    titleVi: "Khóa Học Miễn Phí",
    descriptionVi: "Dành cho người mới bắt đầu",
    orderIndex: 1,
    isPublished: true,
    isPro: false,
  };

  const proCourse: Course = {
    id: "course_pro_b1",
    levelId: "de_b1",
    languageCode: "de",
    titleVi: "Khóa Học B1 Chuyên Sâu",
    descriptionVi: "Dành cho học viên nâng cao",
    orderIndex: 5,
    isPublished: true,
    isPro: true,
  };

  const freeExam: Examination = {
    id: "exam_free_a1",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "A1",
    title: "Đề Thi Thử Goethe A1",
    descriptionVi: "Đề thi thử miễn phí",
    durationMinutes: 60,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    isPro: false,
  };

  const proExam: Examination = {
    id: "exam_pro_b1",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "B1",
    title: "Đề Thi Thử Goethe B1",
    descriptionVi: "Đề thi thử chuyên sâu B1",
    durationMinutes: 90,
    passingScore: 60,
    totalScore: 100,
    isPublished: true,
    isPro: true,
  };

  describe("Subscription Plans & Matrix", () => {
    it("lists the free plan and the 259k VND permanent lifetime Pro upgrade plan", () => {
      expect(SUBSCRIPTION_PLANS).toHaveLength(2);

      const freePlan = SUBSCRIPTION_PLANS.find((p) => p.tier === "free");
      expect(freePlan).toBeDefined();
      expect(freePlan?.priceVnd).toBe(0);

      const lifetimePlan = SUBSCRIPTION_PLANS.find((p) => p.id === "plan_pro_lifetime");
      expect(lifetimePlan).toBeDefined();
      expect(lifetimePlan?.tier).toBe("pro");
      expect(lifetimePlan?.priceVnd).toBe(259000);
      expect(lifetimePlan?.priceVnd).toBe(LIFETIME_PRO_PRICE_VND);
      expect(lifetimePlan?.billingPeriod).toBe("lifetime");
      expect(lifetimePlan?.billingCycle).toBe("lifetime");
    });
  });

  describe("Privilege Determination (isUserPro)", () => {
    it("identifies free students as non-pro", () => {
      expect(isUserPro(freeStudent)).toBe(false);
      expect(isUserPro(null)).toBe(false);
      expect(isUserPro(undefined)).toBe(false);
    });

    it("identifies active pro students as pro", () => {
      expect(isUserPro(proStudent)).toBe(true);
    });

    it("identifies expired pro accounts as non-pro", () => {
      expect(isUserPro(expiredProStudent)).toBe(false);
    });

    it("revokes Pro access for expired monthly/yearly plans even when legacy isPremium is still true (CQ-01)", () => {
      const expiredWithLegacyFlagMonthly: Profile = {
        ...proStudent,
        isPremium: true,
        subscriptionTier: "pro",
        billingCycle: "monthly",
        subscriptionExpiresAt: new Date(Date.now() - 60_000).toISOString(),
      };
      const expiredWithLegacyFlagYearly: Profile = {
        ...proStudent,
        isPremium: true,
        subscriptionTier: "pro",
        billingCycle: "yearly",
        subscriptionExpiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      };
      const monthlyMissingExpiry: Profile = {
        ...proStudent,
        isPremium: true,
        subscriptionTier: "pro",
        billingCycle: "monthly",
        subscriptionExpiresAt: undefined,
      };
      const staleFreeWithFlag: Profile = {
        ...freeStudent,
        isPremium: true,
        subscriptionTier: "free",
      };

      expect(isUserPro(expiredWithLegacyFlagMonthly)).toBe(false);
      expect(isUserPro(expiredWithLegacyFlagYearly)).toBe(false);
      expect(isUserPro(monthlyMissingExpiry)).toBe(false);
      expect(isUserPro(staleFreeWithFlag)).toBe(false);
      expect(canAccessCourse(proCourse, expiredWithLegacyFlagMonthly)).toBe(false);
      expect(canAccessExam(proExam, expiredWithLegacyFlagYearly)).toBe(false);
    });

    it("automatically grants pro privileges to teachers, admins, and super_admins", () => {
      expect(isUserPro(adminUser)).toBe(true);
      expect(
        isUserPro({
          ...freeStudent,
          roles: ["teacher"],
        })
      ).toBe(true);
    });
  });

  describe("Content Gating Rules", () => {
    it("allows everyone to access free introductory courses", () => {
      expect(canAccessCourse(freeCourse, freeStudent)).toBe(true);
      expect(canAccessCourse(freeCourse, proStudent)).toBe(true);
      expect(canAccessCourse(freeCourse, null)).toBe(true);
    });

    it("locks pro courses for free students while allowing pro students", () => {
      expect(canAccessCourse(proCourse, freeStudent)).toBe(false);
      expect(canAccessCourse(proCourse, null)).toBe(false);
      expect(canAccessCourse(proCourse, proStudent)).toBe(true);
      expect(canAccessCourse(proCourse, adminUser)).toBe(true);
    });

    it("locks pro exams for free students while allowing pro students", () => {
      expect(canAccessExam(freeExam, freeStudent)).toBe(true);
      expect(canAccessExam(proExam, freeStudent)).toBe(false);
      expect(canAccessExam(proExam, proStudent)).toBe(true);
      expect(canAccessExam(proExam, adminUser)).toBe(true);
    });
  });

  describe("Repository Subscription Upgrades", () => {
    it("successfully upgrades a free student to pro monthly", async () => {
      const studentId = "student_upgrade_monthly_test";
      await repository.createProfile({
        ...freeStudent,
        id: studentId,
      });

      const upgraded = await repository.upgradeUserSubscription(studentId, "pro", "monthly");
      expect(upgraded.isPremium).toBe(true);
      expect(upgraded.subscriptionTier).toBe("pro");
      expect(upgraded.billingCycle).toBe("monthly");
      expect(upgraded.subscriptionExpiresAt).toBeDefined();

      const expiration = new Date(upgraded.subscriptionExpiresAt!).getTime();
      const expectedMin = Date.now() + 29 * 24 * 60 * 60 * 1000;
      expect(expiration).toBeGreaterThan(expectedMin);
    });

    it("successfully upgrades a student to yearly with 365 days validity", async () => {
      const studentId = "student_upgrade_yearly_test";
      await repository.createProfile({
        ...freeStudent,
        id: studentId,
      });

      const upgraded = await repository.upgradeUserSubscription(studentId, "pro", "yearly");
      expect(upgraded.isPremium).toBe(true);
      expect(upgraded.subscriptionTier).toBe("pro");
      expect(upgraded.billingCycle).toBe("yearly");

      const expiration = new Date(upgraded.subscriptionExpiresAt!).getTime();
      const expectedMin = Date.now() + 360 * 24 * 60 * 60 * 1000;
      expect(expiration).toBeGreaterThan(expectedMin);
    });

    it("successfully upgrades a student to permanent lifetime Pro without expiration", async () => {
      const studentId = "student_upgrade_lifetime_test";
      await repository.createProfile({
        ...freeStudent,
        id: studentId,
      });

      const upgraded = await repository.upgradeUserSubscription(studentId, "pro", "lifetime");
      expect(upgraded.isPremium).toBe(true);
      expect(upgraded.subscriptionTier).toBe("pro");
      expect(upgraded.billingCycle).toBe("lifetime");
      expect(upgraded.subscriptionExpiresAt).toBeUndefined();
      expect(isUserPro(upgraded)).toBe(true);
      expect(isUserLifetimePro(upgraded)).toBe(true);
    });
  });

  describe("Expanded Educational Content Verification", () => {
    it("contains advanced courses for German B1, B2 and Chinese HSK 3, 4, TOCFL Band B", () => {
      const b1Course = SEED_COURSES.find((c) => c.id === "course_de_b1_ausbildung");
      expect(b1Course).toBeDefined();
      expect(b1Course?.isPro).toBe(true);

      const b2Course = SEED_COURSES.find((c) => c.id === "course_de_b2_professional");
      expect(b2Course).toBeDefined();
      expect(b2Course?.isPro).toBe(true);

      const hsk3Course = SEED_COURSES.find((c) => c.id === "course_zh_hsk3_intermediate");
      expect(hsk3Course).toBeDefined();
      expect(hsk3Course?.isPro).toBe(true);

      const hsk4Course = SEED_COURSES.find((c) => c.id === "course_zh_hsk4_upper");
      expect(hsk4Course).toBeDefined();
      expect(hsk4Course?.isPro).toBe(true);

      const tocflBCourse = SEED_COURSES.find((c) => c.id === "course_zh_tocfl_band_b");
      expect(tocflBCourse).toBeDefined();
      expect(tocflBCourse?.isPro).toBe(true);
    });

    it("contains official specification mock examinations for B1, B2, HSK 3, HSK 4, and TOCFL Band B", () => {
      const goetheB1 = SEED_EXAMINATIONS.find((e) => e.id === "exam_goethe_b1_mock");
      expect(goetheB1).toBeDefined();
      expect(goetheB1?.isPro).toBe(true);
      expect(goetheB1?.durationMinutes).toBe(25);

      const telcB2 = SEED_EXAMINATIONS.find((e) => e.id === "exam_telc_b2_mock");
      expect(telcB2).toBeDefined();
      expect(telcB2?.isPro).toBe(true);

      const hsk3 = SEED_EXAMINATIONS.find((e) => e.id === "exam_hsk3_mock");
      expect(hsk3).toBeDefined();
      expect(hsk3?.isPro).toBe(true);

      const hsk4 = SEED_EXAMINATIONS.find((e) => e.id === "exam_hsk4_mock");
      expect(hsk4).toBeDefined();
      expect(hsk4?.isPro).toBe(true);

      const tocflB = SEED_EXAMINATIONS.find((e) => e.id === "exam_tocfl_band_b_mock");
      expect(tocflB).toBeDefined();
      expect(tocflB?.isPro).toBe(true);
    });

    it("verifies advanced grammar topics like Passiv, Konjunktiv II, 把字句, and 被字句", () => {
      const passiv = SEED_GRAMMAR.find((g) => g.id === "gram_de_b1_passiv");
      expect(passiv).toBeDefined();
      expect(passiv?.examples.length).toBeGreaterThan(0);

      const baSentence = SEED_GRAMMAR.find((g) => g.id === "gram_zh_hsk3_ba");
      expect(baSentence).toBeDefined();

      const beiSentence = SEED_GRAMMAR.find((g) => g.id === "gram_zh_hsk4_bei");
      expect(beiSentence).toBeDefined();
    });

    it("verifies accurate vocabulary items for German B1/B2 and Chinese HSK 3/4/TOCFL Band B", () => {
      const bewerbung = SEED_VOCABULARY.find((v) => v.word === "die Bewerbung");
      expect(bewerbung).toBeDefined();
      expect(bewerbung?.deArticle).toBe("die");
      expect(bewerbung?.dePlural).toBe("die Bewerbungen");

      const manager = SEED_VOCABULARY.find((v) => v.word === "经理");
      expect(manager).toBeDefined();
      expect(manager?.zhSimplified).toBe("经理");
      expect(manager?.zhTraditional).toBe("經理");
      expect(manager?.zhPinyin).toBe("jīnglǐ");

      const xuanke = SEED_VOCABULARY.find((v) => v.word === "選課");
      expect(xuanke).toBeDefined();
      expect(xuanke?.zhTraditional).toBe("選課");
    });
  });
});

