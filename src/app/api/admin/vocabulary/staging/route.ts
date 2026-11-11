import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { VocabularyStagingItem } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const lang = searchParams.get("lang");
    const status = searchParams.get("status");
    const level = searchParams.get("level");
    const search = searchParams.get("search")?.toLowerCase().trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.min(100, Math.max(10, parseInt(searchParams.get("pageSize") || "50", 10)));

    const stagingPath = path.resolve(process.cwd(), "content/data/staging_vocabulary_records.json");
    if (!fs.existsSync(stagingPath)) {
      return NextResponse.json({ items: [], total: 0, page, pageSize, totalPages: 0 });
    }

    const allRecords: VocabularyStagingItem[] = JSON.parse(fs.readFileSync(stagingPath, "utf-8"));

    let filtered = allRecords;
    if (lang && lang !== "all") {
      filtered = filtered.filter((r) => r.languageCode === lang);
    }
    if (status && status !== "all") {
      filtered = filtered.filter((r) => r.verificationStatus === status);
    }
    if (level && level !== "all") {
      filtered = filtered.filter((r) => r.levelCode === level);
    }
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.word.toLowerCase().includes(search) ||
          r.translationVi.toLowerCase().includes(search) ||
          (r.zhPinyin && r.zhPinyin.toLowerCase().includes(search))
      );
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIdx = (page - 1) * pageSize;
    const items = filtered.slice(startIdx, startIdx + pageSize);

    return NextResponse.json({
      items,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to query staging vocabulary" }, { status: 500 });
  }
}

