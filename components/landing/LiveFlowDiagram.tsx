"use client";

import { Database, FileSpreadsheet, Bot, LayoutDashboard, Sparkles, LineChart } from "lucide-react";
import { useEffect, useState } from "react";

export function LiveFlowDiagram() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section className="border-t border-white/5 bg-[#03040a] py-24 relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="mx-auto max-w-5xl px-6 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-sm font-medium text-indigo-400 mb-6 shadow-lg shadow-indigo-500/20">
            <Sparkles className="size-4" />
            <span>The Magic Pipeline</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">How it works</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            From raw, chaotic spreadsheet to beautiful, AI-powered insights in a matter of seconds.
          </p>
        </div>

        {/* FLow Diagram Container */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-12 md:gap-0 mt-10">
          
          {/* Animated Connectors (Desktop) */}
          {mounted && (
            <div className="hidden md:block absolute top-[45px] left-[15%] right-[15%] h-[2px] z-0">
              <svg width="100%" height="100%" preserveAspectRatio="none">
                {/* Base dashed line */}
                <line x1="0" y1="1" x2="100%" y2="1" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="6 6" />
                {/* Animated glowing line */}
                <line x1="0" y1="1" x2="100%" y2="1" stroke="#818cf8" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" values="12;0" dur="0.8s" repeatCount="indefinite" />
                </line>
              </svg>
            </div>
          )}

          {/* Animated Connectors (Mobile) */}
          {mounted && (
            <div className="md:hidden absolute top-[10%] bottom-[10%] left-[50%] -translate-x-1/2 w-[2px] z-0">
               <svg width="100%" height="100%" preserveAspectRatio="none">
                <line x1="1" y1="0" x2="1" y2="100%" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="6 6" />
                <line x1="1" y1="0" x2="1" y2="100%" stroke="#818cf8" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" values="12;0" dur="0.8s" repeatCount="indefinite" />
                </line>
              </svg>
            </div>
          )}

          {/* Node 1: Connect Data */}
          <div className="relative z-10 flex flex-col items-center group w-full md:w-1/3">
            <div className="relative flex size-24 items-center justify-center rounded-2xl border-2 border-indigo-500/30 bg-[#090a16] shadow-[0_0_30px_rgba(99,102,241,0.2)] transition-all duration-500 group-hover:scale-110 group-hover:border-indigo-400 group-hover:shadow-[0_0_40px_rgba(99,102,241,0.4)]">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/20 to-transparent opacity-50" />
              <FileSpreadsheet className="size-10 text-indigo-400 relative z-10" />
            </div>
            <div className="mt-8 text-center px-4 bg-[#03040a]/80 backdrop-blur-md rounded-xl py-2">
              <h3 className="text-xl font-bold text-white mb-2">1. Connect Data</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Upload your messy CSV or Excel files. We auto-detect dates, metrics, and dimensions instantly.
              </p>
            </div>
          </div>

          {/* Node 2: AI Engine */}
          <div className="relative z-10 flex flex-col items-center group w-full md:w-1/3">
            <div className="relative flex size-24 items-center justify-center rounded-full border-2 border-purple-500/30 bg-[#090a16] shadow-[0_0_40px_rgba(168,85,247,0.3)] transition-all duration-500 group-hover:scale-110 group-hover:border-purple-400 group-hover:shadow-[0_0_60px_rgba(168,85,247,0.5)]">
               <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500/30 to-transparent opacity-50" />
               {/* Pulsing ring */}
               <div className="absolute inset-[-10px] rounded-full border border-purple-500/30 animate-ping opacity-20" style={{ animationDuration: '3s' }} />
               <Bot className="size-10 text-purple-400 relative z-10" />
            </div>
            <div className="mt-8 text-center px-4 bg-[#03040a]/80 backdrop-blur-md rounded-xl py-2">
              <h3 className="text-xl font-bold text-white mb-2">2. AI Processes</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Our engine automatically cleans the data, spots anomalies, and calculates growth trends.
              </p>
            </div>
          </div>

          {/* Node 3: Insights */}
          <div className="relative z-10 flex flex-col items-center group w-full md:w-1/3">
            <div className="relative flex size-24 items-center justify-center rounded-2xl border-2 border-emerald-500/30 bg-[#090a16] shadow-[0_0_30px_rgba(16,185,129,0.2)] transition-all duration-500 group-hover:scale-110 group-hover:border-emerald-400 group-hover:shadow-[0_0_40px_rgba(16,185,129,0.4)]">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500/20 to-transparent opacity-50" />
              <LineChart className="size-10 text-emerald-400 relative z-10" />
            </div>
            <div className="mt-8 text-center px-4 bg-[#03040a]/80 backdrop-blur-md rounded-xl py-2">
              <h3 className="text-xl font-bold text-white mb-2">3. View Insights</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Get a live, interactive dashboard complete with plain-English AI summaries.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
