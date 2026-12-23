export function getAppName() {
  return process.env.NEXT_PUBLIC_APP_NAME?.trim() || "StudioShop";
}
