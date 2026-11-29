import type { Metadata } from "next";
import Link from "next/link";
import { ReviewCard } from "@/components/ReviewCard";
import { btn, Card, EmptyState, SetupNotice } from "@/components/ui";
import { YearSelect } from "@/components/YearSelect";
import { YearSummary } from "@/components/YearSummary";
import { requireUser } from "@/lib/auth";
import { latestCheckin, progressPercent } from "@/lib/progress";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Checkin, Goal, YearlyReview } from "@/lib/types";
import { parseYear, yearOptions } from "@/lib/years";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tổng kết năm" };

type Row = Goal & {
  checkins: Pick<Checkin, "month" | "current_value">[];
  yearly_reviews: YearlyReview[] | YearlyReview | null;
};

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  if (!isSupabaseConfigured) return <div className="mx-auto max-w-content px-4 py-8 sm:py-12"><SetupNotice /></div>;
  const year = parseYear((await searchParams).year);
  const { supabase } = await requireUser("/review");

  const [{ data, error }, { data: allYears }] = await Promise.all([
    supabase
      .from("goals")
      .select("*, checkins(month, current_value), yearly_reviews(*)")
      .eq("year", year)
      .order("created_at"),
    supabase.from("goals").select("year"),
  ]);
  const rows = (data ?? []) as Row[];
  const years = yearOptions((allYears ?? []).map((g: { year: number }) => g.year), year);

  const items = rows.map((g) => {
    const review = Array.isArray(g.yearly_reviews) ? g.yearly_reviews[0] ?? null : g.yearly_reviews;
    return { goal: g, review, percent: progressPercent(g, g.checkins), last: latestCheckin(g.checkins) };
  });
  const count = (r: string) => items.filter((i) => i.review?.result === r).length;

  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page-title text-ink">Tổng kết năm {year}</h1>
          <p className="mt-1 text-muted">Nhìn lại từng mục tiêu một cách trung thực và rút ra bài học.</p>
        </div>
        <YearSelect year={year} years={years} />
      </div>

      {error && (
        <p className="mt-6 rounded-btn bg-danger-light px-4 py-3 text-caption text-danger">
          Không tải được dữ liệu: {error.message}
        </p>
      )}

      {items.length === 0 && !error ? (
        <div className="mt-8">
          <EmptyState title={`Chưa có mục tiêu nào trong năm ${year}`}>
            <Link href={`/goals/new?year=${year}`} className={btn.primary}>Tạo mục tiêu</Link>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            <Card className="p-4 sm:p-5">
              <p className="text-caption text-muted">Đã tổng kết</p>
              <p className="mt-1 text-2xl font-bold text-ink sm:text-3xl">{items.filter((i) => i.review).length}/{items.length}</p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="text-caption text-muted">Đạt</p>
              <p className="mt-1 text-2xl font-bold text-success sm:text-3xl">{count("achieved")}</p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="text-caption text-muted">Đạt một phần</p>
              <p className="mt-1 text-2xl font-bold text-warning sm:text-3xl">{count("partial")}</p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="text-caption text-muted">Chưa đạt</p>
              <p className="mt-1 text-2xl font-bold text-danger sm:text-3xl">{count("missed")}</p>
            </Card>
          </div>

          <div className="mt-6">
            <YearSummary year={year} />
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
            {items.map((i) => (
              <ReviewCard
                key={i.goal.id + (i.review?.id ?? "")}
                goal={i.goal}
                review={i.review}
                percent={i.percent}
                lastValue={i.last ? Number(i.last.current_value) : 0}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
