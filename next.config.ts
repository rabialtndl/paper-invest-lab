import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/history": ["./src/generated/history/**/*.json"],
  },
};
export default config;
