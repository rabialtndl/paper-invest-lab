import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { HistoryCompany } from "./access";
let cache:
  | Promise<{ companies: HistoryCompany[]; sessions: string[] }>
  | undefined;
export function historyRepository() {
  cache ??= (async () => {
    const directory = path.join(process.cwd(), "src/generated/history");
    const manifest = JSON.parse(
      await readFile(path.join(directory, "manifest.json"), "utf8"),
    ) as { tickers: string[]; sessions: string[] };
    const companies = await Promise.all(
      manifest.tickers.map(
        async (ticker) =>
          JSON.parse(
            await readFile(path.join(directory, `${ticker}.json`), "utf8"),
          ) as HistoryCompany,
      ),
    );
    return { companies, sessions: manifest.sessions };
  })();
  return cache;
}
