import type { Company } from "./model";
const fold = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
export const matchesCompany = (
  company: Pick<Company, "ticker" | "name">,
  query: string,
) => fold(`${company.ticker} ${company.name}`).includes(fold(query.trim()));
