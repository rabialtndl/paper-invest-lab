import { NextRequest, NextResponse } from "next/server";
import { fictionalSnapshot } from "@/lib/fictional";
import { FICTIONAL_START_DATE } from "@/lib/fictional-scenario";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  try {
    const date =
      request.nextUrl.searchParams.get("date") ?? FICTIONAL_START_DATE;
    return NextResponse.json(fictionalSnapshot(date), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Kurgusal veri okunamadı.",
      },
      { status: 400 },
    );
  }
}
