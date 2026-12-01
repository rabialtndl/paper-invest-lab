import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import {
  configuration,
  lockRule,
  parseRule,
  SECTORS,
  type BacktestData,
  type LabMetadata,
  type LockedRule,
  type Rule,
} from "./model";
const root = () => path.join(process.cwd(), "src/generated/strategy-lab");
let cached: BacktestData | undefined;
export function backtestData(): BacktestData {
  return (cached ??= JSON.parse(
    readFileSync(path.join(root(), "data.json"), "utf8"),
  ));
}
export function dataVersion(): string {
  return JSON.parse(readFileSync(path.join(root(), "version.json"), "utf8"));
}
export function metadata(): LabMetadata {
  const data = backtestData();
  return {
    version: dataVersion(),
    universeCount: data.stocks.length,
    sectors: Object.entries(SECTORS).map(([id, title]) => ({
      id,
      title,
      count: data.stocks.filter((s) => s.sector === id).length,
    })),
  };
}
function signature(payload: string): string {
  return createHmac(
    "sha256",
    readFileSync(path.join(root(), "lock-key"), "utf8"),
  )
    .update(payload)
    .digest("hex");
}
export function sealRule(rule: Rule): { lock: LockedRule; receipt: string } {
  const lock = lockRule(
    rule,
    randomUUID(),
    new Date().toISOString(),
    dataVersion(),
  );
  const payload = Buffer.from(JSON.stringify(lock)).toString("base64url");
  return { lock, receipt: payload + "." + signature(payload) };
}
export function verifyReceipt(receipt: unknown): LockedRule {
  if (typeof receipt !== "string" || receipt.length > 8192)
    throw new Error("Test dönemi için önce kuralı kilitle.");
  const [payload, mac, ...extra] = receipt.split(".");
  if (
    extra.length ||
    !payload ||
    !mac ||
    !/^[0-9a-f]{64}$/.test(mac) ||
    !timingSafeEqual(Buffer.from(signature(payload)), Buffer.from(mac))
  )
    throw new Error(
      "Kilit doğrulanamadı; kural veya kilit kaydı değiştirilmiş.",
    );
  const lock = JSON.parse(
    Buffer.from(payload, "base64url").toString("utf8"),
  ) as LockedRule;
  if (
    lock.status !== "locked" ||
    !lock.id ||
    !lock.lockedAt ||
    lock.dataVersion !== dataVersion() ||
    configuration(parseRule(lock.rule)) !== lock.configuration
  )
    throw new Error(
      "Kilit bu veri sürümüyle eşleşmiyor. Kayıtlı sonuçlar değişmez.",
    );
  return lockRule(lock.rule, lock.id, lock.lockedAt, lock.dataVersion);
}
