import { CURRENT_YEAR } from "./progress";

export function parseYear(v: string | undefined) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 2000 && n <= 2100 ? n : CURRENT_YEAR;
}

/** Danh sách năm cho bộ chọn: các năm có mục tiêu + năm hiện tại + năm sau. */
export function yearOptions(existing: number[], selected: number) {
  return Array.from(new Set([...existing, CURRENT_YEAR, CURRENT_YEAR + 1, selected])).sort((a, b) => b - a);
}
