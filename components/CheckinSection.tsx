"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatNumber } from "@/lib/progress";
import type { Checkin } from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { btn, Card, EmptyState, FieldError, inputClass, Spinner } from "./ui";
import { useToast } from "./Toast";

type Draft = { month: string; current_value: string; note: string };

export function CheckinSection({
  goalId,
  checkins,
  unit,
  target,
  year,
}: {
  goalId: string;
  checkins: Checkin[];
  unit: string;
  target: number;
  year: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const usedMonths = new Set(checkins.map((c) => c.month));
  const nowYear = new Date().getFullYear();
  const suggested =
    year === nowYear && !usedMonths.has(new Date().getMonth() + 1)
      ? new Date().getMonth() + 1
      : Array.from({ length: 12 }, (_, i) => i + 1).find((m) => !usedMonths.has(m)) ?? 12;

  const [draft, setDraft] = useState<Draft>({ month: String(suggested), current_value: "", note: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Checkin | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...checkins].sort((a, b) => a.month - b.month);

  function startEdit(c: Checkin) {
    setEditingId(c.id);
    setDraft({ month: String(c.month), current_value: String(c.current_value), note: c.note ?? "" });
    setErrors({});
    document.getElementById("checkin-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function reset() {
    setEditingId(null);
    setDraft({ month: String(suggested), current_value: "", note: "" });
    setErrors({});
  }

  function validate() {
    const e: typeof errors = {};
    const m = Number(draft.month);
    if (!Number.isInteger(m) || m < 1 || m > 12) e.month = "Chọn tháng từ 1 đến 12";
    else if (checkins.some((c) => c.month === m && c.id !== editingId)) e.month = `Tháng ${m} đã có check-in, hãy sửa dòng đó`;
    const v = Number(draft.current_value);
    if (draft.current_value === "" || !Number.isFinite(v) || v < 0) e.current_value = "Giá trị phải là số không âm";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      month: Number(draft.month),
      current_value: Number(draft.current_value),
      note: draft.note.trim() || null,
    };
    const supabase = createClient();
    const { error } = editingId
      ? await supabase.from("checkins").update(payload).eq("id", editingId)
      : await supabase.from("checkins").insert({ ...payload, goal_id: goalId });
    setSaving(false);
    if (error) {
      const msg = error.code === "23505" ? "Tháng này đã có check-in" : error.message;
      return toast("Lưu check-in thất bại: " + msg, "error");
    }
    toast(editingId ? "Đã cập nhật check-in" : "Đã thêm check-in");
    reset();
    router.refresh();
  }

  async function remove() {
    if (!toDelete) return;
    setDeleting(true);
    const { error } = await createClient().from("checkins").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (error) return toast("Xoá thất bại: " + error.message, "error");
    if (editingId === toDelete.id) reset();
    setToDelete(null);
    toast("Đã xoá check-in");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-line px-5 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-ink">Danh sách check-in</h2>
        </div>
        {sorted.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState title="Chưa có check-in nào. Hãy nhập giá trị tháng này ở form thêm check-in." />
          </div>
        ) : (
          <>
          {/* Điện thoại: danh sách thẻ, không phải cuộn ngang */}
          <ul className="divide-y divide-line sm:hidden">
            {sorted.map((c) => (
              <li key={c.id} className={`px-5 py-4 ${editingId === c.id ? "bg-primary-light/40" : ""}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-ink">Tháng {c.month}</span>
                  <span className="text-caption text-muted">
                    {Math.min(100, Math.round((Number(c.current_value) / target) * 100))}% đích
                  </span>
                </div>
                <p className="mt-1 text-ink">{formatNumber(c.current_value)} {unit}</p>
                {c.note && <p className="mt-1 break-words text-caption text-muted">{c.note}</p>}
                <div className="mt-3 flex gap-2">
                  <button type="button" className={`${btn.secondary} flex-1`} onClick={() => startEdit(c)}>
                    Sửa
                  </button>
                  <button
                    type="button"
                    className={`${btn.secondary} flex-1 text-danger hover:border-danger hover:text-danger`}
                    onClick={() => setToDelete(c)}
                  >
                    Xoá
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[480px] text-left text-caption">
              <thead className="bg-page text-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Tháng</th>
                  <th className="px-3 py-3 font-semibold">Giá trị</th>
                  <th className="px-3 py-3 font-semibold">% đích</th>
                  <th className="px-3 py-3 font-semibold">Ghi chú</th>
                  <th className="px-6 py-3 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((c) => (
                  <tr key={c.id} className={`border-t border-line ${editingId === c.id ? "bg-primary-light/40" : ""}`}>
                    <td className="px-6 py-3 font-semibold text-ink">Tháng {c.month}</td>
                    <td className="px-3 py-3 text-ink">{formatNumber(c.current_value)} {unit}</td>
                    <td className="px-3 py-3 text-muted">{Math.min(100, Math.round((Number(c.current_value) / target) * 100))}%</td>
                    <td className="max-w-[220px] break-words px-3 py-3 text-muted">{c.note || "—"}</td>
                    <td className="whitespace-nowrap px-6 py-3 text-right">
                      <button type="button" className="font-semibold text-primary hover:underline" onClick={() => startEdit(c)}>
                        Sửa
                      </button>
                      <button type="button" className="ml-4 font-semibold text-danger hover:underline" onClick={() => setToDelete(c)}>
                        Xoá
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>

      <Card>
        <h2 id="checkin-form" className="text-lg font-bold text-ink">
          {editingId ? "Sửa check-in" : "Thêm check-in"}
        </h2>
        <p className="mt-1 text-caption text-muted">Nhập giá trị luỹ kế tới tháng đó (ví dụ tổng số sách đã đọc).</p>
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="ci-month" className="mb-1 block text-caption font-semibold text-ink">Tháng</label>
            <select id="ci-month" className={inputClass} value={draft.month}
              onChange={(e) => setDraft((d) => ({ ...d, month: e.target.value }))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Tháng {m}{usedMonths.has(m) && checkins.find((c) => c.month === m)?.id !== editingId ? " (đã có)" : ""}
                </option>
              ))}
            </select>
            <FieldError message={errors.month} />
          </div>
          <div>
            <label htmlFor="ci-value" className="mb-1 block text-caption font-semibold text-ink">Giá trị hiện tại ({unit})</label>
            <input id="ci-value" type="number" min="0" step="any" inputMode="decimal" className={inputClass}
              value={draft.current_value} onChange={(e) => setDraft((d) => ({ ...d, current_value: e.target.value }))} />
            <FieldError message={errors.current_value} />
          </div>
          <div>
            <label htmlFor="ci-note" className="mb-1 block text-caption font-semibold text-ink">Ghi chú</label>
            <textarea id="ci-note" rows={2} className={inputClass} value={draft.note} maxLength={500}
              onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))} placeholder="Tháng này thế nào?" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className={`${btn.primary} flex-1`} disabled={saving}>
              {saving && <Spinner />}
              {editingId ? "Lưu" : "Thêm check-in"}
            </button>
            {editingId && (
              <button type="button" className={btn.secondary} onClick={reset}>Huỷ</button>
            )}
          </div>
        </form>
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Xoá check-in?"
        message={toDelete ? `Check-in tháng ${toDelete.month} sẽ bị xoá.` : ""}
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
