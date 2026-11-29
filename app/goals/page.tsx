import type { Metadata } from "next";
import Link from "next/link";
import { btn, Card, EmptyState, ProgressBar, SetupNotice, StatusBadge } from "@/components/ui";
import { YearSelect } from "@/components/YearSelect";
import { requireUser } from "@/lib/auth";
import { formatDate, formatNumber, latestCheckin, progressPercent } from "@/lib/progress";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Checkin, Goal } from "@/lib/types";
import { parseYear, yearOptions } from "@/lib/years";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mục tiêu của tôi" };

type GoalWithCheckins = Goal & { checkins: Pick<Checkin, "month" | "current_value">[] };

export default async function GoalsPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  if (!isSupabaseConfigured) return <div className="mx-auto max-w-content px-4 py-12"><SetupNotice /></div>;
  const year = parseYear((await searchParams).year);
  const { supabase } = await requireUser("/goals");

  const [{ data, error }, { data: allYears }] = await Promise.all([
    supabase
      .from("goals")
      .select("*, checkins(month, current_value)")
      .eq("year", year)
      .order("created_at", { ascending: true }),
    supabase.from("goals").select("year"),
  ]);
  const goals = (data ?? []) as GoalWithCheckins[];
  const years = yearOptions((allYears ?? []).map((g: { year: number }) => g.year), year);

  const avg = goals.length
    ? Math.round(goals.reduce((s, g) => s + progressPercent(g, g.checkins), 0) / goals.length)
    : 0;
  const doneCount = goals.filter((g) => g.status === "done" || progressPercent(g, g.checkins) >= 100).length;

  return (
    <div className="mx-auto max-w-content px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page-title text-ink">Mục tiêu của tôi</h1>
          <p className="mt-1 text-muted">Theo dõi tiến độ các mục tiêu năm {year}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <YearSelect year={year} years={years} />
          <Link href={`/goals/new?year=${year}`} className={`${btn.primary} px-5 py-3`}>
            + Thêm mục tiêu
          </Link>
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-btn bg-danger-light px-4 py-3 text-caption text-danger">
          Không tải được dữ liệu: {error.message}
        </p>
      )}

      {goals.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-caption text-muted">Số mục tiêu</p>
            <p className="mt-1 text-3xl font-bold text-ink">{goals.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-caption text-muted">Tiến độ trung bình</p>
            <p className="mt-1 text-3xl font-bold text-primary">{avg}%</p>
          </Card>
          <Card className="p-5">
            <p className="text-caption text-muted">Đã hoàn thành</p>
            <p className="mt-1 text-3xl font-bold text-success">{doneCount}</p>
          </Card>
        </div>
      )}

      <div className="mt-8">
        {goals.length === 0 && !error ? (
          <EmptyState title="Chưa có mục tiêu, hãy tạo mục tiêu đầu tiên">
            <Link href={`/goals/new?year=${year}`} className={btn.primary}>Thêm mục tiêu</Link>
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((g) => {
              const pct = progressPercent(g, g.checkins);
              const last = latestCheckin(g.checkins);
              return (
                <Link
                  key={g.id}
                  href={`/goals/${g.id}`}
                  className="group flex flex-col rounded-card border border-line bg-card p-6 shadow-soft transition hover:-translate-y-0.5 hover:border-primary"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-bold text-ink group-hover:text-primary">{g.title}</h2>
                    <StatusBadge status={g.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-caption text-muted">{g.specific}</p>
                  <div className="mt-auto pt-5">
                    <ProgressBar value={pct} />
                    <div className="mt-3 flex justify-between text-caption text-muted">
                      <span>
                        {last ? formatNumber(last.current_value) : 0} / {formatNumber(g.target_value)} {g.unit}
                      </span>
                      <span>Hạn {formatDate(g.deadline)}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
