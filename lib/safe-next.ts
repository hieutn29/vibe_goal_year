/** Chỉ cho phép chuyển hướng tới đường dẫn nội bộ, tránh open redirect. */
export function safeNext(value: string | string[] | undefined, fallback = "/goals") {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\")) return fallback;
  return v;
}
