export const BASE_PATH = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

export function withBase(pathStr: string): string {
  if (!pathStr || pathStr === "/") {
    return BASE_PATH ? `${BASE_PATH}/` : "/";
  }
  const clean = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
  return `${BASE_PATH}${clean}`;
}
