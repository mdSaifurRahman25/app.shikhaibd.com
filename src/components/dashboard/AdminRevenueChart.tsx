"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenueChartPoint } from "@/types/dashboard.types";

interface AdminRevenueChartProps {
  data: RevenueChartPoint[];
}

export default function AdminRevenueChart({ data }: AdminRevenueChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="shikhaiRevenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1B6B44" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#1B6B44" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DC" />
          <XAxis
            dataKey="month"
            stroke="#78716C"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#78716C"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `৳${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#16181D",
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: "12px",
              color: "#fff",
              fontSize: "12px",
            }}
            formatter={(value) => [
              `৳${Number(value || 0).toLocaleString("en-BD")}`,
              "Verified Revenue",
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#1B6B44"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#shikhaiRevenueGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
