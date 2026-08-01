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
import { TrendingUp, Layers, Hash } from "lucide-react";
import { useChartColors } from "./chart-theme";
import { cn } from "@/lib/utils";
import type { ChartData } from "@/lib/charts/types";

// Purely cosmetic classification from the label text - buildDefaultCharts()
// in lib/charts/defaults.ts always titles its cards "Total {col}" /
// "Average {col}" / "Row count", so this covers every auto-generated card;
// custom cards fall back to a generic "Custom Metric" caption.
export function numberCardPresentation(label: string) {
  if (label.startsWith("Total")) {
    return { Icon: TrendingUp, caption: "Aggregated Sum", captionClass: "text-emerald-600 dark:text-emerald-400" };
  }
  if (label.startsWith("Average")) {
    return { Icon: Hash, caption: "Derived Metric", captionClass: "text-primary" };
  }
  if (label === "Row count") {
    return { Icon: Layers, caption: "Volume Metric", captionClass: "text-muted-foreground" };
  }
  return { Icon: Hash, caption: "Custom Metric", captionClass: "text-muted-foreground" };
}

// Fixed locale, not `undefined` - the browser's locale and the Node server's
// default locale can differ (e.g. "69.4B" vs "69.4bn"), which previously
// caused an SSR/CSR hydration mismatch on this exact text.
function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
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
    const { caption, captionClass } = numberCardPresentation(data.card.label);
    return (
      <div className="flex h-full min-h-[100px] flex-col justify-center gap-1">
        <span className="text-3xl font-semibold tracking-tight text-foreground">
          {formatCompactNumber(data.card.value)}
        </span>
        <span className="text-sm text-muted-foreground">{data.card.label}</span>
        <span className={cn("text-xs font-medium", captionClass)}>{caption}</span>
      </div>
    );
  }

  if (data.kind === "line") {
    if (data.points.length === 0) return <EmptyState />;
    return (
      <ResponsiveContainer width="100%" height="100%">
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
      <ResponsiveContainer width="100%" height="100%">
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
      <ResponsiveContainer width="100%" height="100%">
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
