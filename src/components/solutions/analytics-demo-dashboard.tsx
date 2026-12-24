"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { Activity, Clock, Database, Info, TrendingUp } from "lucide-react";
import {
  ANALYTICS_DEMO_CHANNEL_DATA,
  ANALYTICS_DEMO_KPI_DISTRIBUTION,
  ANALYTICS_DEMO_MONTHLY_DATA,
} from "@/lib/default-data";
import { Badge } from "@/components/ui/badge";

const COLORS = ["#123653", "#1597A8", "#36B7D5", "#6B7785"];

export function AnalyticsDemoDashboard() {
  const [range, setRange] = useState<"6m" | "3m">("6m");
  const trendData =
    range === "6m" ? ANALYTICS_DEMO_MONTHLY_DATA : ANALYTICS_DEMO_MONTHLY_DATA.slice(-3);

  return (
    <div className="space-y-6 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-5 sm:p-7">
      {/* Explicit DEMO DATA banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <div className="flex items-start gap-2.5 text-xs text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            <strong>DEMO DATA — Simulated Metrics for Preview:</strong> Charts below illustrate
            BI dashboard capabilities using illustrative sample datasets and do not represent
            actual Noryvanta or client operational figures.
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white p-1">
          {(["3m", "6m"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setRange(opt)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                range === opt
                  ? "bg-[#123653] text-white"
                  : "text-[#52606F] hover:text-[#123653]"
              }`}
            >
              {opt === "3m" ? "Last 3 Mo" : "Last 6 Mo"}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: "Workflow Efficiency Index", value: range === "6m" ? "85 / 100" : "85 / 100", delta: "+24 pts (demo)" },
          { icon: Clock, label: "Automated Hours Saved", value: range === "6m" ? "1,814 hrs" : "1,134 hrs", delta: "Simulated YTD" },
          { icon: Activity, label: "Service Tickets Resolved", value: range === "6m" ? "2,463" : "1,412", delta: "Sample queue" },
          { icon: Database, label: "Data Sources Connected", value: "4 Feeds", delta: "Mock connectors" },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-xl border border-[#E5EAF0] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#52606F]">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#123653]">{kpi.value}</p>
              <Badge variant="neutral" className="mt-2 text-[10px]">
                {kpi.delta}
              </Badge>
            </div>
          );
        })}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Area trend chart */}
        <div className="lg:col-span-8 rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#123653]">
                Operational Efficiency & Revenue Index (Demo)
              </h3>
              <p className="text-xs text-[#52606F]">Simulated monthly trend comparison</p>
            </div>
            <Badge variant="sky">DEMO</Badge>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillEff" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1597A8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1597A8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#123653" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#123653" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                <XAxis dataKey="month" stroke="#6B7785" fontSize={12} />
                <YAxis stroke="#6B7785" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E5EAF0",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area
                  type="monotone"
                  dataKey="efficiencyIdx"
                  name="Efficiency Index"
                  stroke="#1597A8"
                  strokeWidth={2.5}
                  fill="url(#fillEff)"
                />
                <Area
                  type="monotone"
                  dataKey="revenueIdx"
                  name="Growth Index"
                  stroke="#123653"
                  strokeWidth={2.5}
                  fill="url(#fillRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart channel mix */}
        <div className="lg:col-span-4 rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#123653]">Data Ingestion Mix</h3>
              <p className="text-xs text-[#52606F]">Share by channel (demo)</p>
            </div>
            <Badge variant="sky">DEMO</Badge>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ANALYTICS_DEMO_CHANNEL_DATA}
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="channel"
                >
                  {ANALYTICS_DEMO_CHANNEL_DATA.map((entry, index) => (
                    <Cell key={entry.channel} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Bar Chart: Automation shift */}
        <div className="lg:col-span-12 rounded-xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#123653]">
                Manual vs. Automated Workflow Share by Quarter (Demo)
              </h3>
              <p className="text-xs text-[#52606F]">
                Illustrative reporting progression for process automation engagements
              </p>
            </div>
            <Badge variant="sky">DEMO</Badge>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ANALYTICS_DEMO_KPI_DISTRIBUTION} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                <XAxis dataKey="quarter" stroke="#6B7785" fontSize={12} />
                <YAxis stroke="#6B7785" fontSize={12} unit="%" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="automated" name="Automated (%)" stackId="a" fill="#1597A8" radius={[0, 0, 0, 0]} />
                <Bar dataKey="manual" name="Manual (%)" stackId="a" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
