import type { Checkin, Goal } from "./types";

type CheckinLite = Pick<Checkin, "month" | "current_value">;

/** Check-in mới nhất = tháng lớn nhất. */
export function latestCheckin<T extends CheckinLite>(checkins: T[]): T | null {
  if (!checkins.length) return null;
  return checkins.reduce((a, b) => (b.month > a.month ? b : a));
}

/** % = current_value mới nhất / target_value × 100, tối đa 100 (PRD mục 4). */
export function progressPercent(goal: Pick<Goal, "target_value">, checkins: CheckinLite[]) {
  const last = latestCheckin(checkins);
  if (!last || !goal.target_value) return 0;
  const pct = (Number(last.current_value) / Number(goal.target_value)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export const STATUS_LABEL = { active: "Đang làm", paused: "Tạm dừng", done: "Hoàn thành" } as const;
export const RESULT_LABEL = { achieved: "Đạt", partial: "Đạt một phần", missed: "Chưa đạt" } as const;

export function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function formatNumber(n: number) {
  return Number(n).toLocaleString("vi-VN");
}

export const CURRENT_YEAR = new Date().getFullYear();
