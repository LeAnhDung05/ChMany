import { NextResponse } from "next/server";
import { paymentReadiness } from "@/config/payment-readiness";

export async function POST() {
  return NextResponse.json(
    { success: false, error: paymentReadiness.message },
    { status: 503 }
  );
}
