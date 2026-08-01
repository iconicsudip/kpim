"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Table2,
  Download,
  Search,
  Sparkles,
  Send,
  Loader2,
  Database,
  Grid3X3,
  Link2,
  ArrowRight,
  Upload,
} from "lucide-react";
import Papa from "papaparse";
import { toast } from "sonner";
import { DashboardSettingsDrawer } from "./DashboardSettingsDrawer";
import { DashboardTopBar } from "./DashboardTopBar";
import { AiInsightPanel } from "./AiInsightPanel";
import { DashboardFilters } from "./DashboardFilters";
import { KpiGrid } from "./KpiGrid";
import { DashboardGrid } from "./DashboardGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table } from "antd";
import type { CsvRow, ColumnMapping } from "@/lib/csv/types";
import type { ChartRecordLike } from "./DashboardGrid";

// Deterministic starter prompts from the actual column mapping - no extra
// AI round-trip needed just to suggest what's worth asking.
function buildSuggestedQuestions(mapping: ColumnMapping): string[] {
  const questions: string[] = [];
  const metric = mapping.valueColumns[0];

  if (metric) questions.push(`What's driving the total ${metric}?`);
  if (mapping.categoryColumn && metric) {
    questions.push(`Which ${mapping.categoryColumn} has the highest ${metric}?`);
  }
  if (mapping.dateColumn && metric) {
    questions.push(`How has ${metric} trended over time?`);
  }
  if (mapping.valueColumns.length > 1) {
    questions.push(`Compare ${mapping.valueColumns[0]} and ${mapping.valueColumns[1]}.`);
  }
  if (questions.length === 0) questions.push("Summarize the key trends in this data.");

  return questions.slice(0, 4);
}

interface DashboardDetailViewProps {
  dashboardId: string;
  dashboard: {
    id: string;
    name: string;
    shareEnabled: boolean;
    shareToken: string | null;
  };
  dataSource: {
    sourceType: string;
    rawData: unknown;
    columnMapping: unknown;
    [key: string]: unknown;
  } | null;
  charts: ChartRecordLike[];
  latestSummary: {
    summaryText: string;
    generatedAt: Date;
    modelUsed: string;
    isFallback: boolean;
  } | null;
  subscriptionStatus: "trialing" | "active" | "past_due" | "canceled";
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
}

export function DashboardDetailView({
  dashboardId,
  dashboard,
  dataSource,
  charts,
  latestSummary,
  subscriptionStatus,
  trialEndsAt,
  cancelAtPeriodEnd,
  currentPeriodEnd,
}: DashboardDetailViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "dashboard";

  const rows = useMemo(() => (dataSource?.rawData as CsvRow[]) ?? [], [dataSource]);
  const columnMapping = useMemo(() => (dataSource?.columnMapping as ColumnMapping) ?? {
    dateColumn: null,
    valueColumns: [],
    categoryColumn: null,
  }, [dataSource]);
  const columns = useMemo(() => dataSource ? Object.keys(rows[0] ?? {}) : [], [dataSource, rows]);

  // Client-side filtered rows state
  const [filteredRows, setFilteredRows] = useState<CsvRow[]>(rows);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRows(rows);
  }, [rows]);

  // --- Sub-view: 1. Dashboard View ---
  const renderDashboardView = () => {
    return (
      <div className="space-y-6">
        <AiInsightPanel
          dashboardId={dashboardId}
          initialText={latestSummary?.summaryText ?? null}
          initialIsFallback={latestSummary?.isFallback ?? false}
        />
        <DashboardFilters
          rows={rows}
          columns={columns}
          categoryColumn={columnMapping.categoryColumn}
          dateColumn={columnMapping.dateColumn}
          onFilterChange={setFilteredRows}
        />
        <KpiGrid rows={filteredRows} columnMapping={columnMapping} />
        <DashboardGrid dashboardId={dashboardId} charts={charts} rows={filteredRows} columns={columns} columnMapping={columnMapping} />
      </div>
    );
  };

  // --- Sub-view: 2. Raw Data Table View ---
  const [tableSearch, setTableSearch] = useState("");

  const tableFilteredRows = useMemo(() => {
    if (!tableSearch.trim()) return rows;
    const lower = tableSearch.toLowerCase();
    return rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(lower)));
  }, [rows, tableSearch]);

  const antdColumns = useMemo(() => {
    return columns.map((col) => ({
      title: col,
      dataIndex: col,
      key: col,
      render: (text: unknown) => (
        <span className="whitespace-nowrap text-xs text-muted-foreground">
          {(text as React.ReactNode) || <span className="text-muted-foreground/40 italic">empty</span>}
        </span>
      ),
    }));
  }, [columns]);

  const antdDataSource = useMemo(() => {
    return tableFilteredRows.map((row, i) => ({ ...row, key: i }));
  }, [tableFilteredRows]);

  function exportCsv() {
    const csv = Papa.unparse(tableFilteredRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${dashboard.name || "raw-data"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const renderTableView = () => {
    return (
      <Card className="border-border/30 bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b border-border/50">
          <div>
            <CardTitle className="text-base text-white">Raw Data Explorer</CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              {rows.length.toLocaleString()} total entries · {columns.length} columns
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">


            <Button variant="outline" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-white" onClick={exportCsv}>
              <Download className="size-3.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search entries..."
                value={tableSearch}
                onChange={(e) => {
                  setTableSearch(e.target.value);
                }}
                className="pl-9 bg-muted/20 border-border/50 h-9 text-sm text-white placeholder:text-muted-foreground/60 rounded-lg"
              />
            </div>
            {tableSearch && (
              <span className="text-xs text-muted-foreground font-medium">
                Found {tableFilteredRows.length.toLocaleString()} matches
              </span>
            )}
          </div>

          <div className="overflow-auto rounded-lg border border-border/40">
                          <Table
                columns={antdColumns}
                dataSource={antdDataSource}
                pagination={{ pageSize: 25, showSizeChanger: true }}
                size="small"
                scroll={{ x: "max-content" }}
              />
                      </div>
        </CardContent>
      </Card>
    );
  };



  // --- Sub-view: 4. AI Insights Panel & Interactive Chat ---
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, chatLoading]);

  async function sendChatMessage(userMsg: string) {
    if (!userMsg.trim() || chatLoading) return;
    setChatInput("");
    setChatHistory((h) => [...h, { role: "user", content: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dashboardId,
          message: userMsg,
          history: chatHistory,
        }),
      });

      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Failed to query the assistant.");

      setChatHistory((h) => [...h, { role: "assistant", content: body.response }]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
      setChatHistory((h) => [
        ...h,
        { role: "assistant", content: "Error: I could not contact the AI assistant right now." },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    sendChatMessage(chatInput.trim());
  }


  const [generatingChart, setGeneratingChart] = useState(false);

  async function handleAiGenerateChart(prompt: string) {
    if (!prompt.trim() || generatingChart) return;
    setGeneratingChart(true);
    try {
      const res = await fetch("/api/ai/suggest-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dashboardId, prompt }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not generate that chart.");
      toast.success(`Successfully added chart: "${body.chart.config.title}"`);
      setChatInput("");
      setChatHistory((h) => [...h, { role: "assistant", content: `Added "${body.chart.config.title}" to this dashboard.` }]);
      router.push(`/dashboard/${dashboardId}?tab=dashboard`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setGeneratingChart(false);
    }
  }

  const suggestedQuestions = useMemo(() => buildSuggestedQuestions(columnMapping), [columnMapping]);

  const renderInsightsView = () => {
    return (
      <div className="space-y-6">
        <AiInsightPanel
          dashboardId={dashboardId}
          initialText={latestSummary?.summaryText ?? null}
          initialIsFallback={latestSummary?.isFallback ?? false}
        />

        <Card className="border-border/30 bg-card">
          <CardHeader className="pb-4 border-b border-border/50">
            <CardTitle className="text-base text-white flex items-center gap-1.5">
              <Sparkles className="size-4 text-indigo-400" />
              Interactive AI Assistant
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Query metrics, trends, and details using natural language.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {/* Conversation Log */}
            <div ref={chatContainerRef} className="min-h-[220px] max-h-[350px] overflow-y-auto space-y-3 rounded-lg border border-border/40 p-4 bg-muted/10">
              {chatHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Sparkles className="size-8 text-indigo-500/50 mb-2.5 animate-pulse" />
                  <p className="text-xs font-semibold text-white">Ask anything about your numbers</p>
                  <p className="text-[11px] text-muted-foreground mt-1 max-w-[280px]">
                    e.g. &quot;What is the top plan tier by revenue?&quot; or &quot;Show me growth trends.&quot;
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5 px-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendChatMessage(q)}
                        disabled={chatLoading}
                        className="rounded-full border border-indigo-500/25 bg-indigo-500/5 px-3 py-1.5 text-[11px] font-medium text-indigo-300 transition-colors hover:bg-indigo-500/15 hover:text-white disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col rounded-lg p-2.5 max-w-[85%] text-xs ${
                      msg.role === "user"
                        ? "ml-auto bg-indigo-600 text-white font-medium"
                        : "bg-muted/30 border border-border/30 text-muted-foreground"
                    }`}
                  >
                    <span className="text-[10px] font-bold text-white mb-1 uppercase tracking-wider">
                      {msg.role === "user" ? "You" : "AI Assistant"}
                    </span>
                    <p className="leading-relaxed whitespace-pre-line">{msg.content}</p>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="flex items-center gap-1.5 text-xs text-indigo-400 bg-indigo-500/10 px-3 py-2 rounded-lg w-[140px] border border-indigo-500/20">
                  <Loader2 className="size-3 animate-spin" />
                  Analyzing data...
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendChat} className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question, or describe a chart to add..."
                disabled={chatLoading || generatingChart}
                className="bg-muted/20 border-border/50 text-white placeholder:text-muted-foreground/60 rounded-lg h-10 text-xs flex-1"
              />
              <Button
                type="button"
                variant="outline"
                title="AI Generate KPI Card"
                disabled={chatLoading || generatingChart || !chatInput.trim()}
                onClick={() => handleAiGenerateChart(chatInput)}
                className="shrink-0 h-10 gap-1.5 rounded-lg border-indigo-500/30 px-3 text-xs text-indigo-400 hover:bg-indigo-500/10 hover:text-white flex items-center font-medium"
              >
                {generatingChart ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5 fill-indigo-400/15" />}
                Generate KPI
              </Button>
              <Button
                type="submit"
                disabled={chatLoading || generatingChart || !chatInput.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 text-white shrink-0 h-10 px-3 rounded-lg"
              >
                <Send className="size-3.5 text-white" />
              </Button>
            </form>
            <p className="text-[10px] text-muted-foreground">
              Type a question and hit send, or describe a metric/chart and hit <span className="font-medium">KPI</span> to add it to this dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  };

  // --- Sub-view: 5. Connectors Dashboard View ---
  // Only the first two rows are real capabilities that exist today - both
  // are one-time snapshot imports (upload/replace the CSV data for this
  // dashboard), not a persistent "connection" (there's no live-sync/OAuth
  // for either, so neither gets a "Connected" checkmark - that would claim
  // an ongoing link that doesn't exist). Stripe/Postgres aren't built at
  // all yet - flagged "Coming soon" with no live link, not "Ready"/"Premium"
  // (which would falsely imply upgrading unlocks them today).
  const connectors = [
    {
      name: "CSV File Upload",
      description: "Auto-detect metrics, dates, and category dimensions from spreadsheets.",
      badge: "Available",
      badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      icon: Table2,
      available: true,
    },
    {
      name: "Google Sheets",
      description: "One-time snapshot import from a publicly-viewable sheet link - not a live sync yet.",
      badge: "Manual import",
      badgeClass: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      icon: Link2,
      available: true,
    },
    {
      name: "Stripe API Integration",
      description: "Direct feed. Auto-populates subscription MRR, customers, and plans.",
      badge: "Coming soon",
      badgeClass: "bg-muted text-muted-foreground border-border/50",
      icon: Database,
      available: false,
    },
    {
      name: "PostgreSQL Database",
      description: "Connect to transaction logs or tables for live custom analytics.",
      badge: "Coming soon",
      badgeClass: "bg-muted text-muted-foreground border-border/50",
      icon: Grid3X3,
      available: false,
    },
  ];

  const renderConnectorsView = () => {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Data Connectors</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage your incoming metric streams. Integrate data sources for unified dashboards.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {connectors.map((c, i) => {
            const Icon = c.icon;
            return (
              <Card key={i} className="border-border/30 bg-card hover:border-indigo-500/20 transition-all duration-200">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/15">
                    <Icon className="size-5" />
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold border uppercase tracking-wider ${c.badgeClass}`}>
                    {c.badge}
                  </span>
                </CardHeader>
                <CardContent className="pt-2">
                  <p className="font-bold text-sm text-white">{c.name}</p>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    {c.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-border/20 flex justify-end">
                    {c.available ? (
                      <DashboardSettingsDrawer
                        dashboardId={dashboardId}
                        dashboardName={dashboard.name}
                        shareEnabled={dashboard.shareEnabled}
                        shareToken={dashboard.shareToken}
                        columns={columns}
                        columnMapping={columnMapping}
                        hasData={Boolean(dataSource)}
                        defaultSection="replace-data"
                        customTrigger={
                          <Button
                            size="xs"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] py-3.5 px-3 rounded-lg font-semibold gap-1"
                          >
                            Use this source <ArrowRight className="size-2.5 text-white" />
                          </Button>
                        }
                      />
                    ) : (
                      <span className="text-[11px] font-medium text-muted-foreground">Not built yet</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <DashboardTopBar
        dashboardId={dashboardId}
        dashboardName={dashboard.name}
        hasData={Boolean(dataSource)}
        sourceType={dataSource?.sourceType ?? null}
        shareEnabled={dashboard.shareEnabled}
        shareToken={dashboard.shareToken}
        columns={columns}
        rows={rows}
        columnMapping={columnMapping}
        subscriptionStatus={subscriptionStatus}
        trialEndsAt={trialEndsAt}
        cancelAtPeriodEnd={cancelAtPeriodEnd}
        currentPeriodEnd={currentPeriodEnd}
      />

      <div className="space-y-6 pt-2">
        {!dataSource ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border/60 py-16 text-center bg-card/10">
            <Database className="size-8 text-muted-foreground animate-bounce" />
            <div>
              <p className="text-sm font-semibold text-white">This dashboard has no data yet.</p>
              <p className="text-xs text-muted-foreground mt-0.5">Upload a CSV/Excel file or select a sample dataset above to populate.</p>
            </div>
            <DashboardSettingsDrawer
              dashboardId={dashboardId}
              dashboardName={dashboard.name}
              shareEnabled={dashboard.shareEnabled}
              shareToken={dashboard.shareToken}
              columns={columns}
              columnMapping={columnMapping}
              hasData={Boolean(dataSource)}
              defaultSection="replace-data"
              customTrigger={
                <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4.5 px-4 rounded-lg mt-1">
                  <Upload className="size-4 text-white mr-2" />Upload CSV
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && renderDashboardView()}
            {activeTab === "table" && renderTableView()}
            {activeTab === "insights" && renderInsightsView()}
            {activeTab === "connectors" && renderConnectorsView()}
          </>
        )}
      </div>
    </div>
  );
}
