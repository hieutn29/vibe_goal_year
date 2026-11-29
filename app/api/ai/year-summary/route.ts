import { NextResponse } from "next/server";
import { aiErrorResponse, chat, requireUserWithQuota } from "@/lib/openrouter";
import { progressPercent, RESULT_LABEL } from "@/lib/progress";
import type { Checkin, Goal, YearlyReview } from "@/lib/types";

const SYSTEM = `Bạn là huấn luyện viên cá nhân, giọng thân thiện, ngắn gọn, viết bằng tiếng Việt.
Dựa trên dữ liệu mục tiêu năm, check-in hàng tháng và bài học người dùng tự viết, hãy viết một đoạn nhận xét 4-6 câu gồm:
đã đạt được gì, còn thiếu gì, và 1-2 gợi ý cụ thể cho năm sau. Không dùng markdown, không gạch đầu dòng.`;

/**
 * Body: { year: number, goalIds?: string[] }.
 * Dữ liệu được đọc lại từ Supabase (theo RLS) thay vì tin dữ liệu gửi lên.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const year = Number(body.year);
    if (!Number.isInteger(year)) return NextResponse.json({ error: "Năm không hợp lệ" }, { status: 400 });
    const goalIds: string[] | undefined = Array.isArray(body.goalIds)
      ? body.goalIds.filter((x: unknown) => typeof x === "string").slice(0, 50)
      : undefined;

    const { supabase } = await requireUserWithQuota();

    let q = supabase.from("goals").select("*").eq("year", year);
    if (goalIds?.length) q = q.in("id", goalIds);
    const { data: goals } = await q;
    if (!goals?.length) return NextResponse.json({ error: "Không có mục tiêu nào trong năm này" }, { status: 400 });

    const ids = goals.map((g: Goal) => g.id);
    const [{ data: checkins }, { data: reviews }] = await Promise.all([
      supabase.from("checkins").select("*").in("goal_id", ids),
      supabase.from("yearly_reviews").select("*").in("goal_id", ids),
    ]);

    const lines = (goals as Goal[]).map((g) => {
      const cs = ((checkins ?? []) as Checkin[]).filter((c) => c.goal_id === g.id).sort((a, b) => a.month - b.month);
      const r = ((reviews ?? []) as YearlyReview[]).find((x) => x.goal_id === g.id);
      const history = cs.map((c) => `T${c.month}: ${c.current_value}${c.note ? ` (${c.note.slice(0, 120)})` : ""}`).join("; ");
      return `- Mục tiêu "${g.title}": ${g.metric_name} đích ${g.target_value} ${g.unit}, hạn ${g.deadline}. Tiến độ ${progressPercent(g, cs)}%.
  Check-in: ${history || "chưa có"}.
  Tự đánh giá: ${r ? RESULT_LABEL[r.result] : "chưa đánh giá"}. Bài học: ${r?.lessons?.slice(0, 600) || "chưa ghi"}.`;
    });

    const summary = await chat([
      { role: "system", content: SYSTEM },
      { role: "user", content: `Năm ${year}:\n${lines.join("\n")}` },
    ]);
    return NextResponse.json({ summary: summary.slice(0, 3000) });
  } catch (err) {
    return aiErrorResponse(err);
  }
}
