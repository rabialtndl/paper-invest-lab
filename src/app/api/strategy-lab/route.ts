import { NextResponse } from "next/server";
import {
  backtestData,
  metadata,
  sealRule,
  verifyReceipt,
} from "@/lib/backtest/repository";
import { runExploration, runTest } from "@/lib/backtest/engine";
import { parseRule } from "@/lib/backtest/model";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
export async function GET() {
  return NextResponse.json(metadata(), { headers });
}
// POST carries a rule, not a portfolio mutation. Nothing is saved on the server.
export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 20000)
      return NextResponse.json(
        { error: "İstek çok büyük." },
        { status: 413, headers },
      );
    const body = JSON.parse(text);
    if (body.dataMode !== "history")
      throw new Error(
        "Strateji Laboratuvarı yalnız gerçek geçmiş veri modunda kullanılabilir.",
      );
    if (body.phase === "test") {
      const lock = verifyReceipt(body.receipt);
      return NextResponse.json(
        { lock, result: runTest(backtestData(), lock) },
        { headers },
      );
    }
    if (body.phase !== "explore" && body.phase !== "lock")
      throw new Error("Geçersiz laboratuvar adımı.");
    const rule = parseRule(body.rule);
    const exploration = runExploration(backtestData(), rule);
    if (body.phase === "lock")
      return NextResponse.json({ ...sealRule(rule), exploration }, { headers });
    return NextResponse.json({ result: exploration }, { headers });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && !("code" in error)
            ? error.message
            : "Laboratuvar verisi okunamadı.",
      },
      { status: 400, headers },
    );
  }
}
