import { NextRequest, NextResponse } from "next/server";
import { historyRepository } from "@/lib/history/repository";
import { historySnapshot, snapForward } from "@/lib/history/access";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const { companies, sessions } = await historyRepository();
    const date = snapForward(
      params.get("date") ?? "2022-01-03",
      sessions,
      params.get("start") === "1",
    );
    const references = (params.get("references") ?? "")
      .split(",")
      .filter(Boolean)
      .slice(0, 200);
    const snapshot = historySnapshot(companies, date, references);
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Geçmiş veri okunamadı.",
      },
      { status: 400 },
    );
  }
}
