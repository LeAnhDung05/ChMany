import { TrustTier } from "@/types/research";

export interface SourceQualityAssessment {
  score: number; // 0 - 100
  tier: TrustTier;
  institutionName: string;
  isAuthoritative: boolean;
  scoringFactors: {
    institutionalCredibility: number;
    educationalRelevance: number;
    contentFreshness: number;
    transparency: number;
    licenseClarity: number;
  };
  reasoningVi: string;
}

function matchesDomainBoundary(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

function isAcademicOrGovTld(hostname: string): boolean {
  return (
    hostname.endsWith(".edu") ||
    hostname.endsWith(".gov") ||
    /\.edu\.[a-z]{2}$/.test(hostname) ||
    /\.ac\.[a-z]{2}$/.test(hostname) ||
    /\.gov\.[a-z]{2}$/.test(hostname)
  );
}

export class QualityEvaluator {
  private tierADomains = [
    "goethe.de",
    "dw.com",
    "vhs-lernportal.de",
    "duden.de",
    "chinesetest.cn",
    "tocfl.edu.tw",
    "mandarin.ac.cn",
    "lmit.edu.tw",
    "edu.tw",
    "edu.cn",
    "gov.de",
    "univie.ac.at",
    "utexas.edu",
    "blcu.edu.cn",
    "ntnu.edu.tw",
  ];

  private tierBDomains = [
    "mein-deutschbuch.de",
    "dict.leo.org",
    "slowgerman.com",
    "easygerman.org",
    "resources.allsetlearning.com",
    "cc-cedict.org",
    "chinesepod.com",
    "fluentu.com",
    "italki.com",
  ];

  private tierCDomains = [
    "wordpress.com",
    "blogspot.com",
    "medium.com",
    "youtube.com",
    "reddit.com",
  ];

  evaluateSource(
    url: string,
    suggestedInstitution?: string,
    contentSample?: string
  ): SourceQualityAssessment {
    let hostname = "";
    try {
      hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      hostname = url.toLowerCase();
    }

    let credibility = 50;
    let tier: TrustTier = "TIER_C";
    let institution = suggestedInstitution || hostname;
    let reasoning = "";

    if (this.tierADomains.some((d) => matchesDomainBoundary(hostname, d))) {
      tier = "TIER_A";
      credibility = 98;
      if (matchesDomainBoundary(hostname, "goethe.de")) institution = "Goethe-Institut e.V.";
      else if (matchesDomainBoundary(hostname, "dw.com")) institution = "Deutsche Welle (DW)";
      else if (matchesDomainBoundary(hostname, "chinesetest.cn"))
        institution = "Chinese Testing International (CTI / Hanban)";
      else if (matchesDomainBoundary(hostname, "tocfl.edu.tw"))
        institution = "Steering Committee for SC-TOP";
      else if (matchesDomainBoundary(hostname, "vhs-lernportal.de"))
        institution = "Deutscher Volkshochschul-Verband";
      reasoning =
        "Nguồn cơ quan thẩm quyền chính thức / Viện khảo thí quốc gia hoặc trường đại học được công nhận.";
    } else if (this.tierBDomains.some((d) => matchesDomainBoundary(hostname, d))) {
      tier = "TIER_B";
      credibility = 88;
      reasoning =
        "Tổ chức sư phạm ngôn ngữ hoặc từ điển trực tuyến uy tín được cộng đồng quốc tế kiểm chứng.";
    } else if (this.tierCDomains.some((d) => matchesDomainBoundary(hostname, d))) {
      tier = "TIER_C";
      credibility = 55;
      reasoning =
        "Nguồn tài liệu bổ trợ độc lập từ giáo viên hoặc cộng đồng ngôn ngữ (Cần kiểm duyệt chuyên môn).";
    } else if (isAcademicOrGovTld(hostname)) {
      tier = "TIER_A";
      credibility = 92;
      reasoning = "Tên miền giáo dục chính phủ / Đại học được xác thực qua TLD học thuật.";
    } else {
      tier = "TIER_D";
      credibility = 45;
      reasoning =
        "Nguồn chưa được xác thực bản quyền hoặc danh tính học thuật. Không sử dụng làm chuẩn khảo thí.";
    }

    let relevance = 85;
    if (contentSample) {
      const lower = contentSample.toLowerCase();
      if (
        lower.includes("grammatik") ||
        lower.includes("wortschatz") ||
        lower.includes("hsk") ||
        lower.includes("tocfl") ||
        lower.includes("cefr") ||
        lower.includes("pinyin") ||
        lower.includes("bài tập")
      ) {
        relevance = 95;
      }
    }

    const freshness = 80;
    const transparency = tier === "TIER_A" ? 98 : tier === "TIER_B" ? 85 : 50;
    const licenseClarity = tier === "TIER_A" ? 95 : tier === "TIER_B" ? 80 : 50;

    const compositeScore = Math.round(
      credibility * 0.4 +
        relevance * 0.25 +
        transparency * 0.15 +
        licenseClarity * 0.1 +
        freshness * 0.1
    );

    return {
      score: Math.min(100, Math.max(0, compositeScore)),
      tier,
      institutionName: institution,
      isAuthoritative: tier === "TIER_A" || tier === "TIER_B",
      scoringFactors: {
        institutionalCredibility: credibility,
        educationalRelevance: relevance,
        contentFreshness: freshness,
        transparency,
        licenseClarity,
      },
      reasoningVi: reasoning,
    };
  }
}

export const qualityEvaluator = new QualityEvaluator();
