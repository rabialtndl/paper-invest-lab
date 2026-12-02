// Fail early on Vercel; local production API also validates at signing time.
if (
  process.env.VERCEL === "1" &&
  Buffer.byteLength(process.env.STRATEGY_LAB_SECRET ?? "", "utf8") < 32
) {
  throw new Error(
    "STRATEGY_LAB_SECRET eksik veya çok kısa. Vercel Environment Variables alanında en az 32 baytlık güçlü değer ayarla ve yeniden dağıt.",
  );
}
