"use client";

import { CheckCircle2, BarChart2, Zap, Share } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const BAR_DATA = [
  { name: "Mon", value: 120 },
  { name: "Tue", value: 250 },
  { name: "Wed", value: 180 },
  { name: "Thu", value: 390 },
  { name: "Fri", value: 280 },
];

export function ZigzagFeatures() {
  return (
    <section className="py-24 overflow-hidden relative">
      <div className="mx-auto max-w-6xl px-6">
        
        {/* Row 1: Data Table */}
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20 py-16">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-sm font-medium text-blue-400">
              <Zap className="size-4" />
              <span>Instant Organization</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Your data, perfectly organized.</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Drop in a chaotic CSV export and watch as our engine automatically formats, categorizes, and organizes it into a beautiful, sortable data table without you lifting a finger.
            </p>
            <ul className="space-y-3 pt-4">
              {["Auto-detects dates and currencies", "Smart column mapping", "Pagination built-in"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-indigo-100/80">
                  <CheckCircle2 className="size-5 text-blue-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full" />
            <div className="relative rounded-2xl border border-white/10 bg-[#090a16]/90 p-4 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-4">
                <div className="size-8 rounded bg-blue-500/20 flex items-center justify-center">
                  <div className="size-4 bg-blue-500 rounded-sm" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">transactions.csv</div>
                  <div className="text-xs text-muted-foreground">1,245 rows imported</div>
                </div>
              </div>
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="flex items-center justify-between p-2 rounded hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-4 bg-white/10 rounded" />
                      <div className="w-24 h-4 bg-white/5 rounded hidden sm:block" />
                    </div>
                    <div className="w-12 h-5 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex justify-center items-center">
                      <div className="w-6 h-1.5 bg-emerald-400/50 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: AI BarChart */}
        <div className="flex flex-col md:flex-row-reverse items-center gap-12 lg:gap-20 py-16">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-sm font-medium text-purple-400">
              <BarChart2 className="size-4" />
              <span>Contextual Insights</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">AI that actually understands context.</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Our AI doesn't just read the numbers. It understands the context of your charts, pointing out anomalies, identifying trends, and explaining the "why" behind the data.
            </p>
            <ul className="space-y-3 pt-4">
              {["Detects outliers automatically", "Explains complex trends", "Plain English summaries"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-indigo-100/80">
                  <CheckCircle2 className="size-5 text-purple-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-[100px] rounded-full" />
            <div className="relative rounded-2xl border border-white/10 bg-[#090a16]/90 p-5 shadow-2xl backdrop-blur-xl flex flex-col gap-4">
              <div className="h-[200px] w-full border border-white/5 rounded-xl bg-[#050610] p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={BAR_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} dy={10} />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#0f1123', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                    <Bar dataKey="value" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
                <div className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <div className="size-2 rounded-full bg-purple-400 animate-pulse" />
                  Insight Generated
                </div>
                <p className="text-sm text-purple-100/80 leading-relaxed">
                  Thursday saw a massive 116% spike in volume compared to the weekly average. This correlates with the mid-week promotional campaign.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Share Modal */}
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20 py-16">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-sm font-medium text-emerald-400">
              <Share className="size-4" />
              <span>One-Click Sharing</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Share securely in one click.</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              No need to invite stakeholders to a clunky BI tool or export massive PDFs. Just generate a secure, read-only link and send it directly to your team or clients.
            </p>
            <ul className="space-y-3 pt-4">
              {["Secure, read-only access", "No login required for viewers", "Toggle access on/off instantly"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-indigo-100/80">
                  <CheckCircle2 className="size-5 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-emerald-500/20 blur-[100px] rounded-full" />
            <div className="relative rounded-2xl border border-white/10 bg-[#090a16]/90 p-6 shadow-2xl backdrop-blur-xl">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white">Share Dashboard</h3>
                <p className="text-sm text-muted-foreground">Anyone with the link can view this dashboard.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050610] p-4 flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-6 bg-emerald-500 rounded-full relative shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                    <div className="absolute right-1 top-1 size-4 rounded-full bg-white shadow-sm" />
                  </div>
                  <span className="text-sm text-white font-medium">Link Sharing On</span>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="flex-1 h-10 rounded-lg border border-white/10 bg-white/5 flex items-center px-3 overflow-hidden">
                  <span className="text-sm text-muted-foreground truncate">https://kpim.com/share/x8j9f2k...</span>
                </div>
                <button className="h-10 px-4 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-400 transition-colors">
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
