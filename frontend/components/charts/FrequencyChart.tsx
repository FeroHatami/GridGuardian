"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { TimePoint } from "@/lib/types";

export function FrequencyChart({ data }: { data: TimePoint[] }) {
  return (
    <div className="panel h-72 rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Frequency Stability</div>
        <div className="tiny-label">Hz over the latest operating window</div>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <LineChart data={data}>
          <XAxis dataKey="time" stroke="#6f818b" tickLine={false} axisLine={false} />
          <YAxis domain={[49.85, 50.05]} stroke="#6f818b" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }}
            labelStyle={{ color: "#edf6f7" }}
          />
          <Line type="monotone" dataKey="frequency" stroke="#20d3ee" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

