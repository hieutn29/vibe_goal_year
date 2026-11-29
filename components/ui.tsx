import type { ReactNode } from "react";
import { RESULT_LABEL, STATUS_LABEL } from "@/lib/progress";
import type { GoalStatus, ReviewResult } from "@/lib/types";

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-btn px-4 py-2 text-caption font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const btn = {
  primary: `${BTN_BASE} bg-primary text-white hover:bg-primary-dark`,
  secondary: `${BTN_BASE} border border-line bg-card text-ink hover:border-primary hover:text-primary`,
  danger: `${BTN_BASE} bg-danger text-white hover:bg-red-700`,
  ghost: `${BTN_BASE} text-muted hover:text-primary`,
};

export const inputClass =
  "w-full rounded-btn border border-line bg-card px-3 py-2 text-body text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  // Chỉ dùng padding mặc định khi className không tự đặt padding (p-*, sm:p-*...),
  // vì Tailwind không đảm bảo class viết sau sẽ thắng class mặc định.
  const pad = /(^|\s)([\w-]+:)*p-/.test(className) ? "" : "p-5 sm:p-6";
  return <div className={`rounded-card border border-line bg-card shadow-soft ${pad} ${className}`}>{children}</div>;
}

export function ProgressBar({ value, label = true }: { value: number; label?: boolean }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${v}%` }} />
      </div>
      {label && <span className="w-11 text-right text-caption font-semibold text-ink">{v}%</span>}
    </div>
  );
}

const STATUS_STYLE: Record<GoalStatus, string> = {
  active: "bg-primary-light text-primary-dark",
  paused: "bg-slate-100 text-muted",
  done: "bg-success-light text-success",
};

export function StatusBadge({ status }: { status: GoalStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export const RESULT_STYLE: Record<ReviewResult, { badge: string; active: string }> = {
  achieved: { badge: "bg-success-light text-success", active: "border-success bg-success text-white" },
  partial: { badge: "bg-warning-light text-warning", active: "border-warning bg-warning text-white" },
  missed: { badge: "bg-danger-light text-danger", active: "border-danger bg-danger text-white" },
};

export function ResultBadge({ result }: { result: ReviewResult }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${RESULT_STYLE[result].badge}`}>
      {RESULT_LABEL[result]}
    </span>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-caption text-danger">{message}</p>;
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden
    />
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line bg-card px-4 py-10 text-center sm:px-6 sm:py-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" className="mx-auto mb-4 h-12 w-12 opacity-70" />
      <p className="text-body font-semibold text-ink">{title}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function SetupNotice() {
  return (
    <Card className="border-warning bg-warning-light">
      <p className="font-semibold text-ink">Chưa cấu hình Supabase</p>
      <p className="mt-1 text-caption text-muted">
        Tạo file <code>.env.local</code> từ <code>.env.example</code>, điền <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, chạy <code>supabase/schema.sql</code> rồi khởi động lại web.
      </p>
    </Card>
  );
}
