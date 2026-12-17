import { randomBytes } from "node:crypto";
let developmentKey: string | undefined;
export function signingSecret(env: NodeJS.ProcessEnv = process.env): string {
  const value = env.STRATEGY_LAB_SECRET;
  if (value && Buffer.byteLength(value, "utf8") >= 32) return value;
  if (env.NODE_ENV === "production" || env.VERCEL === "1")
    throw new Error(
      "STRATEGY_LAB_SECRET eksik veya çok kısa. Üretim ortamında en az 32 baytlık güçlü bir anahtar ayarla; ardından yeniden dağıt.",
    );
  // Local development only; production NEVER falls back to a generated/file key.
  return (developmentKey ??= randomBytes(32).toString("hex"));
}
