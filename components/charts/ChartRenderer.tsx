"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { useChartColors } from "./chart-theme";
import type { ChartData } from "@/lib/charts/types";

function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function formatTooltipValue(value: number | string | readonly (number | string)[] | undefined): string {
  const n = Array.isArray(value) ? value[0] : value;
  return typeof n === "number" ? formatCompactNumber(n) : String(n ?? "");
}

function EmptyState({ message = "Not enough data to show this chart yet." }: { message?: string }) {
  return (
    <div className="flex h-full min-h-[180px] items-center justify-center text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function ChartRenderer({ data }: { data: ChartData }) {
  const { categorical, sequential, chrome } = useChartColors();

  if (data.kind === "number_card") {
    return (
      <div className="flex h-full min-h-[100px] flex-col justify-center gap-1">
        <span className="text-3xl font-semibold tracking-tight" style={{ color: chrome.primaryText }}>
          {formatCompactNumber(data.card.value)}
        </span>
        <span className="text-sm text-muted-foreground">{data.card.label}</span>
      </div>
    );
  }

  if (data.kind === "line") {
    if (data.points.length === 0) return <EmptyState />;
    return (
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data.points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={chrome.gridline} vertical={false} />
          <XAxis dataKey="date" stroke={chrome.axis} tick={{ fill: chrome.mutedText, fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis
            stroke={chrome.axis}
            tick={{ fill: chrome.mutedText, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatCompactNumber}
            width={44}
          />
          <Tooltip
            contentStyle={{ background: chrome.surface, border: `1px solid ${chrome.gridline}`, borderRadius: 8, fontSize: 13 }}
            labelStyle={{ color: chrome.secondaryText }}
            formatter={(value) => formatTooltipValue(value)}
          />
          <Line type="monotone" dataKey="value" stroke={sequential} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (data.kind === "bar") {
    if (data.points.length === 0) return <EmptyState />;
    return (
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data.points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={chrome.gridline} vertical={false} />
          <XAxis
            dataKey="category"
            stroke={chrome.axis}
            tick={{ fill: chrome.mutedText, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={data.points.length > 4 ? -20 : 0}
            textAnchor={data.points.length > 4 ? "end" : "middle"}
            height={data.points.length > 4 ? 48 : 24}
          />
          <YAxis
            stroke={chrome.axis}
            tick={{ fill: chrome.mutedText, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatCompactNumber}
            width={44}
          />
          <Tooltip
            contentStyle={{ background: chrome.surface, border: `1px solid ${chrome.gridline}`, borderRadius: 8, fontSize: 13 }}
            labelStyle={{ color: chrome.secondaryText }}
            formatter={(value) => formatTooltipValue(value)}
            cursor={{ fill: chrome.gridline, opacity: 0.4 }}
          />
          <Bar dataKey="value" fill={sequential} radius={[4, 4, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (data.kind === "pie") {
    if (data.points.length === 0) return <EmptyState />;
    return (
      <ResponsiveContainer width="100%" height={240}>
        <PieChart margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <Pie
            data={data.points}
            dataKey="value"
            nameKey="category"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            strokeWidth={2}
            stroke={chrome.surface}
          >
            {data.points.map((_, i) => (
              <Cell key={i} fill={categorical[i % categorical.length]} />
            ))}
          </Pie>
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span style={{ color: chrome.secondaryText, fontSize: 12 }}>{value}</span>}
          />
          <Tooltip
            contentStyle={{ background: chrome.surface, border: `1px solid ${chrome.gridline}`, borderRadius: 8, fontSize: 13 }}
            formatter={(value) => formatTooltipValue(value)}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return <EmptyState />;
}
