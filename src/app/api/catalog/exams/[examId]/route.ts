import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { examId: string } }
) {
  // Always conceal solutions & explanations on the public exam metadata endpoint
  const exam = await repository.getPublishedExaminationById(params.examId, true);
  if (!exam) {
    return NextResponse.json({ error: "Đề thi không khả dụng." }, { status: 404 });
  }
  return NextResponse.json({ exam });
}
