"use client";
import { useState } from "react";
import { btn, Card, Spinner } from "./ui";

export function YearSummary({ year }: { year: number }) {
  const [state, setState] = useState<{ loading: boolean; text?: string; error?: string }>({ loading: false });

  async function run() {
    setState({ loading: true });
    try {
      const res = await fetch("/api/ai/year-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "AI tạm thời không khả dụng");
      setState({ loading: false, text: data.summary });
    } catch (e) {
      setState({ loading: false, error: e instanceof Error ? e.message : "AI tạm thời không khả dụng" });
    }
  }

  return (
    <Card className="border-accent bg-accent-light/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold text-ink">Nhận xét cả năm {year} của AI</p>
          <p className="text-caption text-muted">Đã đạt gì, còn thiếu gì, nên làm gì năm sau.</p>
        </div>
        <button type="button" className={`${btn.primary} w-full sm:w-auto`} onClick={run} disabled={state.loading}>
          {state.loading && <Spinner />}
          {state.loading ? "Đang viết…" : state.text ? "Viết lại" : "Tóm tắt cả năm"}
        </button>
      </div>
      <p className="mt-3 text-xs text-muted">
        Mục tiêu, check-in và bài học của bạn sẽ được gửi tới dịch vụ AI bên thứ ba (OpenRouter). Giới hạn 20 lượt/ngày.
      </p>
      {state.error && <p className="mt-3 text-caption text-warning">{state.error}</p>}
      {state.text && <p className="mt-4 whitespace-pre-line rounded-btn bg-card p-4 text-ink">{state.text}</p>}
    </Card>
  );
}
