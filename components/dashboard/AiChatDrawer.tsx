"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Send, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function AiChatDrawer({
  dashboardId,
  suggestedQuestions,
}: {
  dashboardId: string;
  suggestedQuestions: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const [aiPrompt, setAiPrompt] = useState("");
  const [generatingChart, setGeneratingChart] = useState(false);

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

  async function handleAiGenerateChart() {
    if (!aiPrompt.trim() || generatingChart) return;
    setGeneratingChart(true);
    try {
      const res = await fetch("/api/ai/suggest-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dashboardId, prompt: aiPrompt }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not generate that chart.");
      toast.success(`Added chart: "${body.chart.config.title}"`);
      setAiPrompt("");
      setChatHistory((h) => [
        ...h,
        { role: "assistant", content: `Successfully built and added "${body.chart.config.title}" to this dashboard.` },
      ]);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setGeneratingChart(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-indigo-500/30 text-indigo-400 font-bold hover:bg-indigo-500/10 text-xs bg-indigo-500/5 shadow-sm shadow-indigo-500/5 cursor-pointer"
          >
            <Sparkles className="size-3.5 text-indigo-400" />
            Chat AI
          </Button>
        }
      />
      <DialogContent
        showCloseButton
        className="top-0 right-0 left-auto bottom-0 h-full max-h-none w-full max-w-md translate-x-0 translate-y-0 grid-rows-[auto_1fr_auto] gap-0 overflow-y-auto rounded-none sm:max-w-md bg-[#090a16]"
      >
        <DialogHeader className="pb-4 border-b border-border/10">
          <DialogTitle className="text-white flex items-center gap-1.5">
            <Sparkles className="size-4 text-indigo-400" />
            Dashboard AI Assistant
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            Chat based on the active metrics, dimensions, and KPI charts.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full overflow-y-auto space-y-4 py-4 justify-between">
          {/* Scrollable Conversation area */}
          <div
            ref={chatContainerRef}
            className="flex-1 min-h-[250px] overflow-y-auto space-y-3 rounded-lg border border-border/40 p-3 bg-card/20"
          >
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center h-full">
                <Sparkles className="size-8 text-indigo-500/40 mb-3 animate-pulse" />
                <p className="text-xs font-semibold text-white">Ask anything about this dashboard</p>
                <p className="text-[11px] text-muted-foreground mt-1 max-w-[240px]">
                  Query totals, perform category comparisons, or request custom charts.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-1.5 px-2">
                  {suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendChatMessage(q)}
                      disabled={chatLoading}
                      className="rounded-full border border-indigo-500/25 bg-indigo-500/5 px-2.5 py-1 text-[10px] font-medium text-indigo-300 transition-colors hover:bg-indigo-500/15 hover:text-white disabled:opacity-50 cursor-pointer"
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
                      ? "ml-auto bg-indigo-600 text-white font-medium shadow-sm shadow-indigo-600/25"
                      : "bg-muted/30 border border-border/30 text-muted-foreground"
                  }`}
                >
                  <span className="text-[9px] font-bold text-white mb-0.5 uppercase tracking-wider">
                    {msg.role === "user" ? "You" : "AI"}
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

          {/* Quick AI Chart builder section */}
          <div className="border-t border-border/10 pt-3.5 space-y-2">
            <Label className="text-[11px] text-muted-foreground">AI Chart Generator</Label>
            <div className="flex gap-1.5">
              <Input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. Build line chart of revenue"
                className="bg-muted/10 border-border/40 text-white text-xs h-8.5 rounded-lg"
              />
              <Button
                size="xs"
                disabled={generatingChart}
                onClick={handleAiGenerateChart}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2 rounded-lg text-xs"
              >
                {generatingChart ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
              </Button>
            </div>
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSendChat} className="flex gap-1.5 pt-1">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a question about this data..."
              className="bg-muted/10 border-border/40 text-white text-xs h-9 rounded-lg"
            />
            <Button
              type="submit"
              disabled={chatLoading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-9 px-3 rounded-lg"
            >
              <Send className="size-3.5 text-white" />
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
