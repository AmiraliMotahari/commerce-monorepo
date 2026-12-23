export function formatAmount(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDate(value: string) {
  return formatDateTime(value).split(",")[0] ?? value;
}

export function shortId(value: string, length = 8) {
  return value.length > length ? value.slice(0, length) : value;
}

export const orderStatusLabels: Record<string, string> = {
  pending_payment: "Pending payment",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const schemaStatusLabels: Record<string, string> = {
  draft: "Draft",
  published: "Published",
  deprecated: "Deprecated",
};

export const orderStatusTone: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-900 border-amber-200",
  paid: "bg-sky-100 text-sky-900 border-sky-200",
  processing: "bg-indigo-100 text-indigo-900 border-indigo-200",
  shipped: "bg-cyan-100 text-cyan-900 border-cyan-200",
  delivered: "bg-emerald-100 text-emerald-900 border-emerald-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
};

export const schemaStatusTone: Record<string, string> = {
  draft: "bg-amber-100 text-amber-900 border-amber-200",
  published: "bg-emerald-100 text-emerald-900 border-emerald-200",
  deprecated: "bg-zinc-100 text-zinc-800 border-zinc-200",
};

export function isJsonObjectText(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Boolean(parsed) && typeof parsed === "object" && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

export function prettyJson(value: unknown) {
  if (value === undefined || value === null) return "{}";
  return JSON.stringify(value, null, 2);
}
