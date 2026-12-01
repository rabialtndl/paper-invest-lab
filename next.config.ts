import type { NextConfig } from "next";
const config: NextConfig = {
  outputFileTracingIncludes: {
    "/api/history": ["./src/generated/history/**/*.json"],
  },
};
export default config;
