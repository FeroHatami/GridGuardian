"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { TimePoint } from "@/lib/types";

export function RiskTrendChart({ data }: { data: TimePoint[] }) {
  return (
    <div className="panel h-72 rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Overload Risk Trend</div>
        <div className="tiny-label">Composite risk score</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <AreaChart data={data}>
          <XAxis dataKey="time" stroke="#6f818b" tickLine={false} axisLine={false} />
          <YAxis stroke="#6f818b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Area type="monotone" dataKey="risk" stroke="#f6b84b" fill="#f6b84b" fillOpacity={0.18} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

