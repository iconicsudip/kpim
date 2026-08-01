"use client";

import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, Users, DollarSign } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

const MOCK_DATA = [
  { name: "Jan", mrr: 12400 },
  { name: "Feb", mrr: 14200 },
  { name: "Mar", mrr: 13800 },
  { name: "Apr", mrr: 18500 },
  { name: "May", mrr: 24200 },
  { name: "Jun", mrr: 31000 },
  { name: "Jul", mrr: 38400 },
  { name: "Aug", mrr: 45200 },
];

const AI_SUMMARY_TEXT = "The data shows a 17.7% month-over-month increase in MRR. This growth was primarily driven by the launch of the new Pro tier in May, which accounted for 65% of all new upgrades. Churn remains stable at 2.1%.";

export function LandingDashboardMockup() {
  const [displayedText, setDisplayedText] = useState("");
  
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(AI_SUMMARY_TEXT.substring(0, i));
      i++;
      if (i > AI_SUMMARY_TEXT.length) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-5xl rounded-2xl border border-white/10 bg-[#090a16]/90 p-2 shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-700 fill-mode-both mt-20">
      <div className="absolute -inset-0.5 bg-gradient-to-b from-indigo-500/30 to-purple-500/10 rounded-2xl blur-lg opacity-50 pointer-events-none" />
      
      <div className="relative rounded-xl border border-white/5 bg-[#050610] overflow-hidden flex flex-col h-[500px]">
        {/* Mock Window Header */}
        <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.02] px-4 py-3 shrink-0">
          <div className="flex gap-1.5">
            <div className="size-3 rounded-full bg-red-500/50" />
            <div className="size-3 rounded-full bg-yellow-500/50" />
            <div className="size-3 rounded-full bg-green-500/50" />
          </div>
          <div className="mx-auto text-xs font-medium text-white/30 px-12 py-1 rounded-md bg-white/5 border border-white/5">
            app.kpim.com/dashboard/growth
          </div>
        </div>

        <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
          {/* Left Column (KPIs & AI) */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4 shrink-0">
              <div className="rounded-xl border border-white/5 bg-gradient-to-br from-indigo-500/10 to-transparent p-4 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-3 right-3 text-indigo-400/30"><DollarSign className="size-5" /></div>
                <div className="text-3xl font-bold text-white mb-1">$45.2k</div>
                <div className="text-xs text-indigo-300">Monthly Revenue</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-3 right-3 text-emerald-400/30"><TrendingUp className="size-5" /></div>
                <div className="text-3xl font-bold text-emerald-400 mb-1">+17%</div>
                <div className="text-xs text-muted-foreground">MoM Growth</div>
              </div>
            </div>

            <div className="flex-1 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5 flex flex-col relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
              <div className="flex items-center gap-2 mb-4">
                <div className="flex size-6 items-center justify-center rounded-md bg-indigo-500">
                  <Sparkles className="size-3.5 text-white" />
                </div>
                <div className="text-sm font-semibold text-white">AI Analysis</div>
              </div>
              <div className="flex-1 relative">
                <p className="text-sm text-indigo-100/80 leading-relaxed font-medium">
                  {displayedText}
                  <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-indigo-400 animate-pulse" />
                </p>
              </div>
            </div>
          </div>

          {/* Right Column (Chart) */}
          <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.02] p-5 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-white font-semibold">MRR Trend</h3>
                <p className="text-xs text-muted-foreground">Last 8 months</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full">
                <TrendingUp className="size-3" />
                On track
              </div>
            </div>
            
            <div className="flex-1 w-full min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_DATA} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f1123', 
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                    itemStyle={{ color: '#818cf8' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="mrr" 
                    stroke="#818cf8" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorMrr)" 
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
