import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/history": ["./src/generated/history/**/*.json"],
    "/api/strategy-lab": ["./src/generated/strategy-lab/*.json"],
  },
};
export default config;
