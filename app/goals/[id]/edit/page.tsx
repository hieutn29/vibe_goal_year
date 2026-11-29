import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GoalForm } from "@/components/GoalForm";
import { isUuid, requireUser } from "@/lib/auth";
import type { Goal } from "@/lib/types";

export const metadata: Metadata = { title: "Sửa mục tiêu" };

export default async function EditGoalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await requireUser(`/goals/${id}/edit`);
  const { data: goal } = await supabase.from("goals").select("*").eq("id", id).maybeSingle();
  if (!goal) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <h1 className="text-page-title text-ink">Sửa mục tiêu</h1>
      <p className="mb-8 mt-1 text-muted">{(goal as Goal).title}</p>
      <GoalForm goal={goal as Goal} defaultYear={(goal as Goal).year} />
    </div>
  );
}
