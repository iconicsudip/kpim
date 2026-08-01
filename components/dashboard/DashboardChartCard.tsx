"use client";

import { memo, useMemo, useState, useRef } from "react";
import { Hash, TrendingUp, BarChart3, PieChart as PieChartIcon, Maximize2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "antd";
import { ChartRenderer, numberCardPresentation } from "@/components/charts/ChartRenderer";
import { computeChartData } from "@/lib/charts/compute";
import { cn } from "@/lib/utils";
import type { ChartConfig, ChartType } from "@/lib/charts/types";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";

const TYPE_ICONS: { type: ChartType; Icon: typeof Hash }[] = [
  { type: "number_card", Icon: Hash },
  { type: "line", Icon: TrendingUp },
  { type: "bar", Icon: BarChart3 },
  { type: "pie", Icon: PieChartIcon },
];

function DashboardChartCardImpl({
  id,
  title,
  chartType,
  config,
  rows,
  columnMapping,
  onRemove,
  onResize,
}: {
  id: string;
  title: string;
  chartType: ChartType;
  config: ChartConfig;
  rows: CsvRow[];
  columnMapping: ColumnMapping;
  onRemove: (id: string) => void;
  onResize?: (id: string, w: number, h: number, isFinal: boolean) => void;
}) {
  // Aggregation only depends on which columns feed the chart, not on
  // display-only fields like w/h - keying on those individually (instead of
  // the whole config object, disabled below) means a resize drag doesn't
  // re-run the O(rows) aggregation on every grid-snap tick.
  const data = useMemo(
    () => computeChartData(chartType, config, rows),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chartType, config.dateColumn, config.valueColumn, config.categoryColumn, config.aggregation, config.title, rows],
  );

  // View-only toggle - lets you preview this chart's data as a different
  // mark without changing what's actually stored (chartType on the record
  // is unchanged; re-computed client-side from the same config + rows).
  const [displayType, setDisplayType] = useState<ChartType>(chartType);
  const [expanded, setExpanded] = useState(false);

  // All hooks must run before this - keep any early return below them.
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [dragHeight, setDragHeight] = useState<number | null>(null);

  if (!data) return null;

  const dateCol = config.dateColumn || columnMapping.dateColumn || undefined;
  const categoryCol = config.categoryColumn || columnMapping.categoryColumn || undefined;
  const valueCol = config.valueColumn || columnMapping.valueColumns?.[0] || (rows[0] ? Object.keys(rows[0])[0] : undefined);

  const mergedConfig: ChartConfig = {
    ...config,
    dateColumn: dateCol,
    categoryColumn: categoryCol,
    valueColumn: valueCol,
  };

  const displayData = displayType === data.kind ? data : (computeChartData(displayType, mergedConfig, rows) ?? data);
  const canToggle = Boolean(dateCol) || Boolean(categoryCol);

  function startDrag(e: React.PointerEvent<HTMLDivElement>, side: "left" | "right" | "corner") {
    e.preventDefault();
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const initialWidth = rect.width;
    const initialHeight = rect.height;
    const startX = e.clientX;
    const startY = e.clientY;

    const startW = config.w || (chartType === "number_card" ? 1 : 2);
    const startH = config.h || (chartType === "number_card" ? 1 : 2);
    let currentW = startW;
    let currentH = startH;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      if (side === "corner") {
        setDragWidth(Math.max(200, initialWidth + deltaX));
        setDragHeight(Math.max(120, initialHeight + deltaY));

        const colsDelta = Math.round(deltaX / 260);
        const rowsDelta = Math.round(deltaY / 170);
        const newW = Math.max(1, Math.min(4, startW + colsDelta));
        const newH = Math.max(1, Math.min(4, startH + rowsDelta));

        if ((newW !== currentW || newH !== currentH) && onResize) {
          currentW = newW;
          currentH = newH;
          onResize(id, newW, newH, false);
        }
      } else {
        const newWidth = side === "right"
          ? initialWidth + deltaX
          : initialWidth - deltaX;
        setDragWidth(Math.max(200, newWidth));

        const colsDelta = Math.round(deltaX / 260);
        const newW = side === "right"
          ? Math.max(1, Math.min(4, startW + colsDelta))
          : Math.max(1, Math.min(4, startW - colsDelta));

        if (newW !== currentW && onResize) {
          currentW = newW;
          onResize(id, newW, currentH, false);
        }
      }
    };

    const handlePointerUp = (upEvent: PointerEvent) => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);

      const deltaX = upEvent.clientX - startX;
      const deltaY = upEvent.clientY - startY;

      setDragWidth(null);
      setDragHeight(null);

      if (side === "corner") {
        const finalWidth = initialWidth + deltaX;
        const finalHeight = initialHeight + deltaY;

        const finalW = finalWidth > 180 ? Math.max(1, Math.min(4, Math.round(finalWidth / 260))) : 1;
        const finalH = finalHeight > 100 ? Math.max(1, Math.min(4, Math.round(finalHeight / 170))) : 1;

        if (onResize) {
          onResize(id, finalW, finalH, true);
        }
      } else {
        const finalWidth = side === "right"
          ? initialWidth + deltaX
          : initialWidth - deltaX;

        const finalW = finalWidth > 180 ? Math.max(1, Math.min(4, Math.round(finalWidth / 260))) : 1;

        if (onResize) {
          onResize(id, finalW, currentH, true);
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }

  const header = (
    <div className="flex items-center gap-0.5">
      {canToggle &&
        TYPE_ICONS.map(({ type, Icon }) => {
          const disabled =
            (type === "line" && !dateCol) || ((type === "bar" || type === "pie") && !categoryCol);
          return (
            <Button
              key={type}
              variant="ghost"
              size="icon"
              className={cn("size-6", displayType === type && "bg-muted/65 text-indigo-400 border border-indigo-500/20 shadow-sm")}
              disabled={disabled}
              onClick={() => setDisplayType(type)}
              aria-label={`Show as ${type}`}
            >
              <Icon className="size-3.5" />
            </Button>
          );
        })}
      <Button variant="ghost" size="icon" className="size-6 text-white hover:text-indigo-400" onClick={() => setExpanded(true)} aria-label="Expand">
        <Maximize2 className="size-3.5" />
      </Button>
      <Button variant="ghost" size="icon" className="size-6 text-rose-500 hover:bg-rose-500/10" onClick={() => onRemove(id)} aria-label="Remove chart">
        <X className="size-3.5" />
      </Button>
    </div>
  );

  const isNumber = displayType === "number_card";
  let DisplayIcon = Hash;
  let displayIconColor = "text-indigo-400";

  if (isNumber) {
    const pres = numberCardPresentation(title);
    DisplayIcon = pres.Icon;
    displayIconColor = pres.captionClass;
  } else if (displayType === "line") {
    DisplayIcon = TrendingUp;
  } else if (displayType === "bar") {
    DisplayIcon = BarChart3;
  } else if (displayType === "pie") {
    DisplayIcon = PieChartIcon;
  }

  return (
    <>
      <div
        ref={cardRef}
        style={{
          width: dragWidth ? `${dragWidth}px` : undefined,
          height: dragHeight ? `${dragHeight}px` : undefined,
          zIndex: (dragWidth || dragHeight) ? 50 : undefined,
          position: "relative"
        }}
        className={cn(
          "relative group/card overflow-hidden select-none transition-shadow duration-200 h-full w-full",
          (dragWidth || dragHeight) && "ring-2 ring-indigo-500/80 shadow-lg shadow-indigo-500/10 scale-[1.005]"
        )}
      >
        <Card className="w-full h-full flex flex-col justify-between overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 gap-2 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <DisplayIcon className={cn("size-3.5 shrink-0", displayIconColor)} />
              <CardTitle className="text-xs font-semibold text-muted-foreground truncate" title={title}>
                {title}
              </CardTitle>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              {header}
            </div>
          </CardHeader>
          <CardContent className="flex-1 min-h-0 w-full p-4 pt-0">
            <ChartRenderer data={displayData} />
          </CardContent>
        </Card>

        {onResize && (
          <>
            {/* Left Drag Handle */}
            <div
              onPointerDown={(e) => startDrag(e, "left")}
              className="absolute left-0 top-0 bottom-0 w-2 hover:w-3.5 cursor-col-resize hover:bg-indigo-500/20 active:bg-indigo-500/45 opacity-0 group-hover/card:opacity-100 transition-all rounded-l-lg z-20 flex items-center justify-center"
              title="Drag left edge to resize"
            >
              <div className="w-1 h-8 bg-muted-foreground/35 rounded-full" />
            </div>

            {/* Right Drag Handle */}
            <div
              onPointerDown={(e) => startDrag(e, "right")}
              className="absolute right-0 top-0 bottom-0 w-2 hover:w-3.5 cursor-col-resize hover:bg-indigo-500/20 active:bg-indigo-500/45 opacity-0 group-hover/card:opacity-100 transition-all rounded-r-lg z-20 flex items-center justify-center"
              title="Drag right edge to resize"
            >
              <div className="w-1 h-8 bg-muted-foreground/35 rounded-full" />
            </div>

            {/* Corner Drag Handle */}
            <div
              onPointerDown={(e) => startDrag(e, "corner")}
              className="absolute right-0 bottom-0 size-4.5 cursor-se-resize hover:bg-indigo-500/30 active:bg-indigo-500/50 opacity-0 group-hover/card:opacity-100 transition-all rounded-br-lg z-25 flex items-end justify-end p-0.5 select-none"
              title="Drag corner to resize card"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-muted-foreground/45 hover:text-indigo-400">
                <path d="M7 1L9 3M4 1L9 6M1 1L9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          </>
        )}
      </div>

              <Modal
          open={expanded}
          onCancel={() => setExpanded(false)}
          footer={null}
          width={768} // max-w-3xl
          centered
          className="!w-[95vw] sm:!w-[90vw] md:!w-[768px]"
          styles={{
            container: { backgroundColor: "#090a16", border: "1px solid rgba(255,255,255,0.1)", padding: 0 },
            body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto", overflowX: "hidden" }
          }}
          title={
            <div className="flex items-center gap-2 text-white px-6 pt-6 pb-2">
              <div className="text-lg font-semibold">{title}</div>
            </div>
          }
        >
          <div className="px-6 pb-6 h-[400px] w-full">
            <ChartRenderer data={displayData} />
          </div>
        </Modal>
          </>
  );
}

export const DashboardChartCard = memo(DashboardChartCardImpl);
