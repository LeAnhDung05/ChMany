import { NextResponse } from "next/server";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getEffectivePaymentConfig();

  return NextResponse.json(
    {
      status: config.status,
      mode: config.activationMode,
      paymentsLocked: config.paymentsLocked,
      priceVnd: config.lifetimePriceVnd,
      billingCycle: "lifetime",
      message: config.message,
    },
    {
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
