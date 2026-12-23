export type BackendCookieJar = Record<string, string>;

export const CSRF_COOKIE_NAME = "__Host-StudioShopAPI.Csrf";
export const SESSION_COOKIE_NAME = "__Host-StudioShopAPI.Session";

const MANAGED_COOKIE_PREFIX = "__Host-StudioShopAPI.";

function isManagedCookie(name: string) {
  return name.startsWith(MANAGED_COOKIE_PREFIX);
}

function isExpired(attributes: string[]) {
  const now = Date.now();

  for (const attribute of attributes) {
    const [rawName, rawValue = ""] = attribute.split("=");
    const name = rawName.trim().toLowerCase();

    if (name === "max-age") {
      const seconds = Number(rawValue.trim());
      if (Number.isFinite(seconds) && seconds <= 0) return true;
    }

    if (name === "expires") {
      const timestamp = Date.parse(rawValue.trim());
      if (Number.isFinite(timestamp) && timestamp <= now) return true;
    }
  }

  return false;
}

export function mergeSetCookie(
  jar: BackendCookieJar,
  setCookie: string | string[] | undefined,
): BackendCookieJar {
  const next = { ...jar };
  if (!setCookie) return next;

  const headers = Array.isArray(setCookie) ? setCookie : [setCookie];

  for (const header of headers) {
    const [cookiePair, ...attributes] = header.split(";");
    if (!cookiePair) continue;

    const separator = cookiePair.indexOf("=");
    if (separator <= 0) continue;

    const name = cookiePair.slice(0, separator).trim();
    const value = cookiePair.slice(separator + 1).trim();

    if (!isManagedCookie(name)) continue;

    if (!value || isExpired(attributes)) {
      delete next[name];
    } else {
      next[name] = value;
    }
  }

  return next;
}

export function serializeCookies(jar: BackendCookieJar) {
  return Object.entries(jar)
    .filter(([name, value]) => isManagedCookie(name) && value)
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}
