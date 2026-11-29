"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Goal, GoalStatus, SmartCheckResult, SmartKey } from "@/lib/types";
import { btn, Card, FieldError, inputClass, Spinner } from "./ui";
import { useToast } from "./Toast";

type FormState = {
  year: string;
  title: string;
  specific: string;
  metric_name: string;
  target_value: string;
  unit: string;
  achievable_note: string;
  relevant_note: string;
  deadline: string;
  status: GoalStatus;
};

const SMART_NAMES: Record<SmartKey, string> = {
  S: "Cụ thể",
  M: "Đo lường được",
  A: "Khả thi",
  R: "Liên quan",
  T: "Có hạn chót",
};

function Group({ letter, title, hint, children }: { letter: string; title: string; hint: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-card border border-line bg-card p-4 sm:p-5">
      <legend className="flex items-center gap-3 px-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
          {letter}
        </span>
        <span className="font-bold text-ink">{title}</span>
      </legend>
      <p className="mb-4 text-caption text-muted">{hint}</p>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-caption font-semibold text-ink">
      {children}
    </label>
  );
}

function scoreColor(score: number) {
  if (score >= 4) return "bg-success text-white";
  if (score === 3) return "bg-warning text-white";
  return "bg-danger text-white";
}

export function GoalForm({ goal, defaultYear }: { goal?: Goal; defaultYear: number }) {
  const router = useRouter();
  const toast = useToast();
  const [f, setF] = useState<FormState>(() => ({
    year: String(goal?.year ?? defaultYear),
    title: goal?.title ?? "",
    specific: goal?.specific ?? "",
    metric_name: goal?.metric_name ?? "",
    target_value: goal ? String(goal.target_value) : "",
    unit: goal?.unit ?? "",
    achievable_note: goal?.achievable_note ?? "",
    relevant_note: goal?.relevant_note ?? "",
    deadline: goal?.deadline ?? `${defaultYear}-12-31`,
    status: goal?.status ?? "active",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);
  const [ai, setAi] = useState<{ loading: boolean; result?: SmartCheckResult; error?: string }>({ loading: false });

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function validate() {
    const e: typeof errors = {};
    const year = Number(f.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) e.year = "Năm không hợp lệ";
    if (!f.title.trim()) e.title = "Hãy đặt tên cho mục tiêu";
    if (f.specific.trim().length < 10) e.specific = "Hãy mô tả cụ thể hơn (ít nhất 10 ký tự)";
    if (!f.metric_name.trim()) e.metric_name = "Hãy nhập chỉ số đo lường";
    const target = Number(f.target_value);
    if (!f.target_value || !Number.isFinite(target) || target <= 0) e.target_value = "Giá trị đích phải là số lớn hơn 0";
    if (!f.unit.trim()) e.unit = "Hãy nhập đơn vị";
    if (!f.deadline) e.deadline = "Hãy chọn hạn chót";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!validate()) {
      toast("Vui lòng kiểm tra lại các ô báo lỗi", "error");
      return;
    }
    setSaving(true);
    const payload = {
      year: Number(f.year),
      title: f.title.trim(),
      specific: f.specific.trim(),
      metric_name: f.metric_name.trim(),
      target_value: Number(f.target_value),
      unit: f.unit.trim(),
      achievable_note: f.achievable_note.trim() || null,
      relevant_note: f.relevant_note.trim() || null,
      deadline: f.deadline,
      status: f.status,
    };
    const supabase = createClient();
    const { data, error } = goal
      ? await supabase.from("goals").update(payload).eq("id", goal.id).select("id").single()
      : await supabase.from("goals").insert(payload).select("id").single();
    setSaving(false);
    if (error || !data) {
      toast("Lưu thất bại: " + (error?.message ?? "không rõ lỗi"), "error");
      return;
    }
    toast(goal ? "Đã cập nhật mục tiêu" : "Đã tạo mục tiêu");
    router.push(`/goals/${data.id}`);
    router.refresh();
  }

  async function checkWithAi() {
    if (!f.title.trim() && !f.specific.trim()) {
      setAi({ loading: false, error: "Hãy nhập tên hoặc mô tả mục tiêu trước khi kiểm tra" });
      return;
    }
    setAi({ loading: true });
    try {
      const res = await fetch("/api/ai/check-smart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "AI tạm thời không khả dụng");
      setAi({ loading: false, result: data as SmartCheckResult });
    } catch (e) {
      setAi({ loading: false, error: e instanceof Error ? e.message : "AI tạm thời không khả dụng" });
    }
  }

  const total = ai.result ? (["S", "M", "A", "R", "T"] as SmartKey[]).reduce((s, k) => s + ai.result![k].score, 0) : 0;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <div>
          <Label htmlFor="title">Tên mục tiêu</Label>
          <input id="title" className={inputClass} value={f.title} onChange={(e) => set("title", e.target.value)}
            placeholder="Ví dụ: Đọc 24 cuốn sách" maxLength={120} />
          <FieldError message={errors.title} />
        </div>
        <div>
          <Label htmlFor="year">Năm</Label>
          <input id="year" type="number" className={inputClass} value={f.year} onChange={(e) => set("year", e.target.value)} />
          <FieldError message={errors.year} />
        </div>
      </div>

      <Group letter="S" title="Specific – Cụ thể" hint="Bạn sẽ làm gì, khi nào, ở đâu, bằng cách nào?">
        <div>
          <Label htmlFor="specific">Mô tả cụ thể</Label>
          <textarea id="specific" rows={3} className={inputClass} value={f.specific}
            onChange={(e) => set("specific", e.target.value)}
            placeholder="Ví dụ: Đọc sách phát triển bản thân mỗi tối 30 phút trước khi ngủ" />
          <FieldError message={errors.specific} />
        </div>
      </Group>

      <Group letter="M" title="Measurable – Đo lường được" hint="Con số nào cho biết bạn đã đạt mục tiêu?">
        <div>
          <Label htmlFor="metric_name">Chỉ số</Label>
          <input id="metric_name" className={inputClass} value={f.metric_name}
            onChange={(e) => set("metric_name", e.target.value)} placeholder="Ví dụ: Số sách đã đọc" />
          <FieldError message={errors.metric_name} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="target_value">Giá trị đích</Label>
            <input id="target_value" type="number" min="0" step="any" inputMode="decimal" className={inputClass}
              value={f.target_value} onChange={(e) => set("target_value", e.target.value)} placeholder="24" />
            <FieldError message={errors.target_value} />
          </div>
          <div>
            <Label htmlFor="unit">Đơn vị</Label>
            <input id="unit" className={inputClass} value={f.unit} onChange={(e) => set("unit", e.target.value)}
              placeholder="cuốn" />
            <FieldError message={errors.unit} />
          </div>
        </div>
      </Group>

      <Group letter="A" title="Achievable – Khả thi" hint="Vì sao bạn tin mục tiêu này vừa sức?">
        <textarea id="achievable_note" rows={2} className={inputClass} value={f.achievable_note}
          onChange={(e) => set("achievable_note", e.target.value)} aria-label="Ghi chú khả thi"
          placeholder="Ví dụ: Trung bình 2 cuốn/tháng, năm ngoái đã đọc 12 cuốn" />
      </Group>

      <Group letter="R" title="Relevant – Liên quan" hint="Mục tiêu này quan trọng với bạn vì sao?">
        <textarea id="relevant_note" rows={2} className={inputClass} value={f.relevant_note}
          onChange={(e) => set("relevant_note", e.target.value)} aria-label="Ghi chú liên quan"
          placeholder="Ví dụ: Mở rộng kiến thức, giảm thời gian lướt điện thoại" />
      </Group>

      <Group letter="T" title="Time-bound – Có hạn chót" hint="Khi nào bạn phải hoàn thành?">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="deadline">Hạn chót</Label>
            <input id="deadline" type="date" className={inputClass} value={f.deadline}
              onChange={(e) => set("deadline", e.target.value)} />
            <FieldError message={errors.deadline} />
          </div>
          {goal && (
            <div>
              <Label htmlFor="status">Trạng thái</Label>
              <select id="status" className={inputClass} value={f.status}
                onChange={(e) => set("status", e.target.value as GoalStatus)}>
                <option value="active">Đang làm</option>
                <option value="paused">Tạm dừng</option>
                <option value="done">Hoàn thành</option>
              </select>
            </div>
          )}
        </div>
      </Group>

      {/* AI check */}
      <Card className="border-primary/30 bg-primary-light/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-bold text-ink">Kiểm tra bằng AI</p>
            <p className="text-caption text-muted">AI chấm từng tiêu chí SMART (1–5 điểm) và gợi ý viết lại.</p>
          </div>
          <button type="button" className={`${btn.secondary} w-full sm:w-auto`} onClick={checkWithAi} disabled={ai.loading}>
            {ai.loading && <Spinner />}
            {ai.loading ? "Đang kiểm tra…" : "Kiểm tra bằng AI"}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">
          Lưu ý: khi bấm nút, nội dung mục tiêu sẽ được gửi tới dịch vụ AI bên thứ ba (OpenRouter) để phân tích. Giới hạn
          20 lượt mỗi ngày.
        </p>

        {ai.error && (
          <p className="mt-4 rounded-btn bg-warning-light px-3 py-2 text-caption text-warning">
            {ai.error}. Bạn vẫn có thể lưu mục tiêu bình thường.
          </p>
        )}

        {ai.result && (
          <div className="mt-5 space-y-3">
            <p className="text-caption font-semibold text-ink">Tổng điểm: {total}/25</p>
            <ul className="space-y-2">
              {(["S", "M", "A", "R", "T"] as SmartKey[]).map((k) => (
                <li key={k} className="flex items-start gap-3 rounded-btn border border-line bg-card p-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${scoreColor(ai.result![k].score)}`}>
                    {ai.result![k].score}
                  </span>
                  <div className="min-w-0">
                    <p className="text-caption font-semibold text-ink">{k} – {SMART_NAMES[k]}</p>
                    <p className="text-caption text-muted">{ai.result![k].reason}</p>
                  </div>
                </li>
              ))}
            </ul>
            {ai.result.rewrite && (
              <div className="rounded-btn border border-accent bg-accent-light p-4">
                <p className="text-caption font-semibold text-ink">Gợi ý viết lại</p>
                <p className="mt-1 text-ink">{ai.result.rewrite}</p>
                <button type="button" className="mt-2 text-caption font-semibold text-primary hover:underline"
                  onClick={() => set("specific", ai.result!.rewrite)}>
                  Dùng câu này cho phần Cụ thể
                </button>
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={goal ? `/goals/${goal.id}` : "/goals"} className={`${btn.secondary} py-3 sm:py-2`}>Huỷ</Link>
        <button type="submit" className={`${btn.primary} px-6 py-3 sm:py-2`} disabled={saving}>
          {saving && <Spinner />}
          {goal ? "Lưu thay đổi" : "Tạo mục tiêu"}
        </button>
      </div>
    </form>
  );
}
