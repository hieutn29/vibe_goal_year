import type { Metadata } from "next";
import { GoalForm } from "@/components/GoalForm";
import { SetupNotice } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { parseYear } from "@/lib/years";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tạo mục tiêu" };

export default async function NewGoalPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  if (!isSupabaseConfigured) return <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12"><SetupNotice /></div>;
  await requireUser("/goals/new");
  const year = parseYear((await searchParams).year);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <h1 className="text-page-title text-ink">Tạo mục tiêu mới</h1>
      <p className="mb-8 mt-1 text-muted">Điền lần lượt 5 phần S-M-A-R-T. Bạn có thể nhờ AI kiểm tra trước khi lưu.</p>
      <GoalForm defaultYear={year} />
    </div>
  );
}
