"use client";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Checkin } from "@/lib/types";

export function ProgressChart({
  checkins,
  target,
  unit,
}: {
  checkins: Pick<Checkin, "month" | "current_value">[];
  target: number;
  unit: string;
}) {
  const byMonth = new Map(checkins.map((c) => [c.month, Number(c.current_value)]));
  const data = Array.from({ length: 12 }, (_, i) => ({ month: `T${i + 1}`, value: byMonth.get(i + 1) ?? null }));
  const maxValue = Math.max(target, ...checkins.map((c) => Number(c.current_value)));

  return (
    <div className="h-60 w-full sm:h-72" role="img" aria-label={`Biểu đồ check-in theo tháng, đích ${target} ${unit}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -8 }}>
          <CartesianGrid stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#475569", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "#E2E8F0" }}
            interval="preserveStartEnd"
            minTickGap={4}
          />
          <YAxis
            domain={[0, Math.ceil(maxValue * 1.1)]}
            tick={{ fill: "#475569", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          <Tooltip
            formatter={(v) => [`${Number(v).toLocaleString("vi-VN")} ${unit}`, "Giá trị"]}
            contentStyle={{ borderRadius: 8, borderColor: "#E2E8F0", fontSize: 14 }}
          />
          <ReferenceLine
            y={target}
            stroke="#F59E0B"
            strokeDasharray="6 4"
            label={{ value: `Đích ${target.toLocaleString("vi-VN")}`, position: "insideTopLeft", fill: "#D97706", fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0F766E"
            strokeWidth={3}
            dot={{ r: 4, fill: "#0F766E" }}
            activeDot={{ r: 6 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
