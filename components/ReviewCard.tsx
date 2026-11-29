"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatNumber, RESULT_LABEL } from "@/lib/progress";
import type { Goal, ReviewResult, YearlyReview } from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { btn, Card, inputClass, ProgressBar, RESULT_STYLE, ResultBadge, Spinner } from "./ui";
import { useToast } from "./Toast";

const RESULTS: ReviewResult[] = ["achieved", "partial", "missed"];

export function ReviewCard({
  goal,
  review,
  percent,
  lastValue,
}: {
  goal: Goal;
  review: YearlyReview | null;
  percent: number;
  lastValue: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const suggested: ReviewResult = percent >= 100 ? "achieved" : percent >= 50 ? "partial" : "missed";
  const [result, setResult] = useState<ReviewResult | null>(review?.result ?? null);
  const [lessons, setLessons] = useState(review?.lessons ?? "");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [ai, setAi] = useState<{ loading: boolean; error?: string }>({ loading: false });
  const [resultError, setResultError] = useState("");

  const dirty = result !== (review?.result ?? null) || lessons !== (review?.lessons ?? "");

  async function save() {
    if (!result) {
      setResultError("Hãy chọn kết quả: đạt, đạt một phần hoặc chưa đạt");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const payload = { result, lessons: lessons.trim() || null };
    const { error } = review
      ? await supabase.from("yearly_reviews").update(payload).eq("id", review.id)
      : await supabase.from("yearly_reviews").insert({ ...payload, goal_id: goal.id });
    setSaving(false);
    if (error) return toast("Lưu tổng kết thất bại: " + error.message, "error");
    toast("Đã lưu tổng kết");
    router.refresh();
  }

  async function remove() {
    if (!review) return;
    setDeleting(true);
    const { error } = await createClient().from("yearly_reviews").delete().eq("id", review.id);
    setDeleting(false);
    if (error) return toast("Xoá thất bại: " + error.message, "error");
    setConfirm(false);
    setResult(null);
    setLessons("");
    toast("Đã xoá tổng kết");
    router.refresh();
  }

  async function summarize() {
    if (!review) return;
    setAi({ loading: true });
    try {
      const res = await fetch("/api/ai/year-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year: goal.year, goalIds: [goal.id] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "AI tạm thời không khả dụng");
      const { error } = await createClient()
        .from("yearly_reviews")
        .update({ ai_summary: data.summary })
        .eq("id", review.id);
      if (error) throw new Error("Không lưu được tóm tắt: " + error.message);
      setAi({ loading: false });
      toast("AI đã viết tóm tắt");
      router.refresh();
    } catch (e) {
      setAi({ loading: false, error: e instanceof Error ? e.message : "AI tạm thời không khả dụng" });
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/goals/${goal.id}`} className="break-words text-lg font-bold text-ink hover:text-primary">
            {goal.title}
          </Link>
          <p className="text-caption text-muted">
            {formatNumber(lastValue)} / {formatNumber(goal.target_value)} {goal.unit}
          </p>
        </div>
        {review && <ResultBadge result={review.result} />}
      </div>
      <div className="mt-4">
        <ProgressBar value={percent} />
      </div>

      <div className="mt-5">
        <p className="mb-2 text-caption font-semibold text-ink">
          Kết quả <span className="font-normal text-muted">(gợi ý theo tiến độ: {RESULT_LABEL[suggested]})</span>
        </p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Kết quả mục tiêu">
          {RESULTS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={result === r}
              onClick={() => {
                setResult(r);
                setResultError("");
              }}
              className={`min-h-[44px] rounded-btn border px-1.5 py-2 text-caption font-semibold leading-tight transition-colors sm:px-2 ${
                result === r ? RESULT_STYLE[r].active : "border-line bg-card text-muted hover:border-ink"
              }`}
            >
              {RESULT_LABEL[r]}
            </button>
          ))}
        </div>
        {resultError && <p className="mt-1 text-caption text-danger">{resultError}</p>}
      </div>

      <div className="mt-4">
        <label htmlFor={`lessons-${goal.id}`} className="mb-1 block text-caption font-semibold text-ink">
          Bài học
        </label>
        <textarea
          id={`lessons-${goal.id}`}
          rows={3}
          className={inputClass}
          value={lessons}
          maxLength={2000}
          onChange={(e) => setLessons(e.target.value)}
          placeholder="Điều gì giúp bạn tiến bộ? Điều gì cản trở? Năm sau sẽ làm khác thế nào?"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btn.primary} onClick={save} disabled={saving || (!dirty && !!review)}>
          {saving && <Spinner />}
          {review ? "Cập nhật" : "Lưu tổng kết"}
        </button>
        {review && (
          <button type="button" className={btn.ghost} onClick={() => setConfirm(true)}>
            Xoá tổng kết
          </button>
        )}
      </div>

      <div className="mt-5 rounded-btn border border-line bg-page p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-caption font-semibold text-ink">Tóm tắt của AI</p>
          <button
            type="button"
            className="text-caption font-semibold text-primary hover:underline disabled:text-muted disabled:no-underline"
            onClick={summarize}
            disabled={!review || ai.loading}
            title={!review ? "Lưu tổng kết trước" : undefined}
          >
            {ai.loading ? "Đang viết…" : review?.ai_summary ? "Viết lại" : "Nhờ AI tóm tắt"}
          </button>
        </div>
        {ai.loading && <p className="mt-2 flex items-center gap-2 text-caption text-muted"><Spinner /> AI đang đọc dữ liệu…</p>}
        {ai.error && <p className="mt-2 text-caption text-warning">{ai.error}</p>}
        {!ai.loading && (
          <p className="mt-2 whitespace-pre-line text-caption text-muted">
            {review?.ai_summary || (review ? "Chưa có tóm tắt." : "Lưu tổng kết trước, sau đó nhờ AI tóm tắt.")}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        title="Xoá tổng kết?"
        message={`Kết quả, bài học và tóm tắt AI của “${goal.title}” sẽ bị xoá. Mục tiêu và check-in vẫn giữ nguyên.`}
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
      />
    </Card>
  );
}
