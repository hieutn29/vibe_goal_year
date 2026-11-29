"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { GoalStatus } from "@/lib/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { btn } from "./ui";
import { useToast } from "./Toast";

export function GoalActions({ id, title, status }: { id: string; title: string; status: GoalStatus }) {
  const router = useRouter();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function changeStatus(next: GoalStatus) {
    setBusy(true);
    const { error } = await createClient().from("goals").update({ status: next }).eq("id", id);
    setBusy(false);
    if (error) return toast("Không đổi được trạng thái: " + error.message, "error");
    toast(next === "paused" ? "Đã tạm dừng mục tiêu" : next === "done" ? "Chúc mừng! Đã đánh dấu hoàn thành" : "Đã tiếp tục mục tiêu");
    router.refresh();
  }

  async function remove() {
    setBusy(true);
    const { error } = await createClient().from("goals").delete().eq("id", id);
    setBusy(false);
    if (error) return toast("Xoá thất bại: " + error.message, "error");
    setConfirm(false);
    toast("Đã xoá mục tiêu");
    router.push("/goals");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link href={`/goals/${id}/edit`} className={btn.secondary}>Sửa</Link>
      {status === "active" && (
        <>
          <button type="button" className={btn.secondary} onClick={() => changeStatus("paused")} disabled={busy}>Tạm dừng</button>
          <button type="button" className={btn.secondary} onClick={() => changeStatus("done")} disabled={busy}>Hoàn thành</button>
        </>
      )}
      {status !== "active" && (
        <button type="button" className={btn.secondary} onClick={() => changeStatus("active")} disabled={busy}>
          {status === "paused" ? "Tiếp tục" : "Mở lại"}
        </button>
      )}
      <button type="button" className={btn.danger} onClick={() => setConfirm(true)} disabled={busy}>Xoá</button>
      <ConfirmDialog
        open={confirm}
        title="Xoá mục tiêu?"
        message={`“${title}” cùng toàn bộ check-in và tổng kết sẽ bị xoá vĩnh viễn.`}
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}
