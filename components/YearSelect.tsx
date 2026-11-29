"use client";
import { usePathname, useRouter } from "next/navigation";

export function YearSelect({ year, years }: { year: number; years: number[] }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-2 text-caption text-muted">
      Năm
      <select
        className="rounded-btn border border-line bg-card px-3 py-2 text-body font-semibold text-ink focus:border-primary focus:outline-none"
        value={year}
        onChange={(e) => router.push(`${pathname}?year=${e.target.value}`)}
      >
        {years.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
    </label>
  );
}
