import { expect, it, vi } from "vitest";
import { signingSecret } from "./signing-secret";
import { sealRule, verifyReceipt } from "./repository";
import { EXAMPLE } from "./model";
it("fails clearly for missing/short production secrets and never falls back", () => {
  expect(() => signingSecret({ NODE_ENV: "production" })).toThrow(
    "STRATEGY_LAB_SECRET",
  );
  expect(() =>
    signingSecret({ NODE_ENV: "production", STRATEGY_LAB_SECRET: "short" }),
  ).toThrow("en az 32 bayt");
  expect(() => signingSecret({ NODE_ENV: "development", VERCEL: "1" })).toThrow(
    "STRATEGY_LAB_SECRET",
  );
  const key = "test-only-".repeat(8);
  expect(
    signingSecret({ NODE_ENV: "production", STRATEGY_LAB_SECRET: key }),
  ).toBe(key);
});
it("uses the environment secret for receipts and rejects a rotated key", () => {
  vi.stubEnv("STRATEGY_LAB_SECRET", "first-test-only-key-".repeat(4));
  try {
    const sealed = sealRule(EXAMPLE);
    expect(verifyReceipt(sealed.receipt)).toEqual(sealed.lock);
    vi.stubEnv("STRATEGY_LAB_SECRET", "rotated-test-only-key-".repeat(4));
    expect(() => verifyReceipt(sealed.receipt)).toThrow("Kilit doğrulanamadı");
  } finally {
    vi.unstubAllEnvs();
  }
});
