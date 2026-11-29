import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckinSection } from "@/components/CheckinSection";
import { GoalActions } from "@/components/GoalActions";
import { ProgressChart } from "@/components/ProgressChart";
import { Card, ProgressBar, StatusBadge } from "@/components/ui";
import { isUuid, requireUser } from "@/lib/auth";
import { formatDate, formatNumber, latestCheckin, progressPercent } from "@/lib/progress";
import type { Checkin, Goal } from "@/lib/types";

export const metadata: Metadata = { title: "Chi tiết mục tiêu" };

export default async function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await requireUser(`/goals/${id}`);

  const [{ data: goalData }, { data: checkinData }] = await Promise.all([
    supabase.from("goals").select("*").eq("id", id).maybeSingle(),
    supabase.from("checkins").select("*").eq("goal_id", id).order("month"),
  ]);
  if (!goalData) notFound();
  const goal = goalData as Goal;
  const checkins = (checkinData ?? []) as Checkin[];
  const pct = progressPercent(goal, checkins);
  const last = latestCheckin(checkins);

  const smart = [
    { k: "S", name: "Cụ thể", body: goal.specific },
    {
      k: "M",
      name: "Đo lường được",
      body: `${goal.metric_name}: đích ${formatNumber(goal.target_value)} ${goal.unit}`,
    },
    { k: "A", name: "Khả thi", body: goal.achievable_note || "Chưa ghi chú" },
    { k: "R", name: "Liên quan", body: goal.relevant_note || "Chưa ghi chú" },
    { k: "T", name: "Có hạn chót", body: `Hoàn thành trước ${formatDate(goal.deadline)}` },
  ];

  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:py-12">
      <Link href={`/goals?year=${goal.year}`} className="text-caption font-semibold text-primary hover:underline">
        ← Mục tiêu năm {goal.year}
      </Link>

      {/* Header */}
      <Card className="mt-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-[26px] font-bold leading-[34px] text-ink sm:text-page-title">{goal.title}</h1>
              <StatusBadge status={goal.status} />
            </div>
            <p className="mt-1 text-muted">
              {last ? formatNumber(last.current_value) : 0} / {formatNumber(goal.target_value)} {goal.unit}
              {last ? ` · cập nhật tháng ${last.month}` : " · chưa có check-in"}
            </p>
          </div>
          <GoalActions id={goal.id} title={goal.title} status={goal.status} />
        </div>
        <div className="mt-6">
          <ProgressBar value={pct} />
        </div>
      </Card>

      {/* SMART + chart */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <h2 className="text-lg font-bold text-ink">5 phần SMART</h2>
          <dl className="mt-4 space-y-4">
            {smart.map((s) => (
              <div key={s.k} className="flex gap-3">
                <dt className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {s.k}
                </dt>
                <dd className="min-w-0">
                  <p className="text-caption font-semibold text-ink">{s.name}</p>
                  <p className="whitespace-pre-line break-words text-muted">{s.body}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-ink">Tiến độ theo tháng</h2>
          <p className="text-caption text-muted">Đường nét đứt màu vàng là giá trị đích.</p>
          <div className="mt-4">
            <ProgressChart checkins={checkins} target={Number(goal.target_value)} unit={goal.unit} />
          </div>
        </Card>
      </div>

      {/* Checkins */}
      <div className="mt-6">
        <CheckinSection
          goalId={goal.id}
          checkins={checkins}
          unit={goal.unit}
          target={Number(goal.target_value)}
          year={goal.year}
        />
      </div>
    </div>
  );
}
