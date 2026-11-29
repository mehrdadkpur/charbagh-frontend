export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://localhost:7003"
).replace(/\/+$/, "");


export function resolveApiAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}
