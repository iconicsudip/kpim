"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AiInsightPanel({
  dashboardId,
  initialText,
  initialIsFallback,
}: {
  dashboardId: string;
  initialText: string | null;
  initialIsFallback: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState(initialText);
  const [isFallback, setIsFallback] = useState(initialIsFallback);
  const [loading, setLoading] = useState(false);

  async function regenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dashboardId }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not regenerate the summary.");
      setText(body.insight.text);
      setIsFallback(body.insight.isFallback);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-primary/0 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="size-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">AI Insight</p>
            {loading ? (
              <p className="mt-1 text-sm text-muted-foreground">Generating your summary...</p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                {text ?? "Upload data to generate your first AI summary."}
              </p>
            )}
            {isFallback && !loading && (
              <p className="mt-1 text-xs text-muted-foreground">
                AI summary unavailable right now - your charts below are still current.
              </p>
            )}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={regenerate} disabled={loading} className="shrink-0">
          {loading ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
          Regenerate
        </Button>
      </div>
    </div>
  );
}
