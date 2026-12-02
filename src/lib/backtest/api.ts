/** The same read-only protocol is used by interactive actions and demo replay. */
export async function labAPI<T>(body?: unknown): Promise<T> {
  const response = await fetch(
    "/api/strategy-lab",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataMode: "history", ...(body as object) }),
        }
      : { cache: "no-store" },
  );
  const value = await response.json();
  if (!response.ok)
    throw new Error(value.error ?? "Laboratuvar işlemi tamamlanamadı.");
  return value as T;
}
