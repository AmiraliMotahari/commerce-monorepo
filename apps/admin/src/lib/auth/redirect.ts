export function safeNextPath(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";

  try {
    const url = new URL(value, "http://admin.local");
    if (url.origin !== "http://admin.local") return "/";
    if (url.pathname === "/login") return "/";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}
