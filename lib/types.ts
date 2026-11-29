export type GoalStatus = "active" | "paused" | "done";
export type ReviewResult = "achieved" | "partial" | "missed";

export interface Goal {
  id: string;
  user_id: string;
  year: number;
  title: string;
  specific: string;
  metric_name: string;
  target_value: number;
  unit: string;
  achievable_note: string | null;
  relevant_note: string | null;
  deadline: string;
  status: GoalStatus;
  created_at: string;
}

export interface Checkin {
  id: string;
  goal_id: string;
  user_id: string;
  month: number;
  current_value: number;
  note: string | null;
  created_at: string;
}

export interface YearlyReview {
  id: string;
  goal_id: string;
  user_id: string;
  result: ReviewResult;
  lessons: string | null;
  ai_summary: string | null;
  created_at: string;
}

export type SmartKey = "S" | "M" | "A" | "R" | "T";

export interface SmartScore {
  score: number;
  reason: string;
}

export type SmartCheckResult = Record<SmartKey, SmartScore> & { rewrite: string };
