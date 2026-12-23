export type RawSearchParams = Record<
  string,
  string | string[] | undefined
>;

export function searchParamValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parsePageNumber(value: string | string[] | undefined) {
  const raw = searchParamValue(value);
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function parseOptionalText(
  value: string | string[] | undefined,
  max: number,
) {
  const raw = searchParamValue(value)?.trim();
  if (!raw) return undefined;
  return raw.slice(0, max);
}

export function parseUuidParam(value: string | string[] | undefined) {
  const raw = searchParamValue(value)?.trim();
  if (!raw) return undefined;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    raw,
  )
    ? raw
    : undefined;
}

export function parseVersionParam(value: string | string[] | undefined) {
  const raw = searchParamValue(value);
  if (!raw) return undefined;
  const version = Number(raw);
  return Number.isInteger(version) && version >= 1 ? version : undefined;
}

export function buildQueryString(
  params: Record<string, string | number | undefined | null>,
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
