"use client";

import { Sparkles, Upload, MessageSquare, Share2, FileSpreadsheet, Lock } from "lucide-react";

export function FeatureGallery() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-sm font-medium text-indigo-400 mb-6">
          <Sparkles className="size-4" />
          <span>Powerful Features</span>
        </div>
        <h2 className="text-4xl font-bold tracking-tight text-white mb-4">Everything you need. Nothing you don't.</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          We stripped away the complexity of traditional BI tools so you can focus on what actually matters: understanding your data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[400px]">
        
        {/* Bento Box 1: Magic Upload */}
        <div className="md:col-span-2 group relative overflow-hidden rounded-3xl border border-white/10 bg-[#090a16] p-8 flex flex-col md:flex-row gap-8 items-center transition-colors hover:bg-[#0c0d1d]">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="flex-1 relative z-10 space-y-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Upload className="size-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Magic Drag & Drop</h3>
            <p className="text-muted-foreground leading-relaxed">
              Just drop your messy CSV export from Stripe, Shopify, or your CRM. Our AI automatically detects the dates, categories, and metrics—no mapping required.
            </p>
          </div>
          <div className="flex-1 w-full relative z-10 h-full min-h-[200px] rounded-2xl border border-white/5 bg-[#050610] p-4 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
            <div className="relative flex flex-col items-center justify-center w-48 h-48 rounded-2xl border-2 border-dashed border-blue-500/30 bg-blue-500/5 group-hover:border-blue-400/50 group-hover:bg-blue-500/10 transition-all duration-500">
              <FileSpreadsheet className="size-12 text-blue-400 mb-4 group-hover:-translate-y-2 transition-transform duration-500" />
              <div className="text-sm text-blue-300 font-medium">revenue_q3.csv</div>
            </div>
          </div>
        </div>

        {/* Bento Box 2: Plain English Querying */}
        <div className="md:col-span-1 group relative overflow-hidden rounded-3xl border border-white/10 bg-[#090a16] p-8 flex flex-col transition-colors hover:bg-[#0c0d1d]">
          <div className="absolute inset-0 bg-gradient-to-bl from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 space-y-4 mb-8">
            <div className="flex size-12 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <MessageSquare className="size-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Ask your Data</h3>
            <p className="text-muted-foreground leading-relaxed">
              Stop writing SQL. Just ask "Why did MRR drop in June?" and get instant answers.
            </p>
          </div>
          <div className="flex-1 relative z-10 rounded-2xl border border-white/5 bg-[#050610] p-4 flex flex-col gap-3 justify-end overflow-hidden">
             <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-[#050610] to-transparent z-10" />
             <div className="self-end bg-indigo-600 text-white text-xs px-3 py-2 rounded-2xl rounded-tr-sm max-w-[80%]">
               Which region grew fastest?
             </div>
             <div className="self-start bg-white/5 text-indigo-100 text-xs px-3 py-2 rounded-2xl rounded-tl-sm max-w-[90%] border border-white/5">
               <Sparkles className="size-3 inline mr-1 text-purple-400" />
               EMEA grew the fastest at 24% this quarter, primarily driven by enterprise sales.
             </div>
          </div>
        </div>

        {/* Bento Box 3: Instant Sharing */}
        <div className="md:col-span-1 group relative overflow-hidden rounded-3xl border border-white/10 bg-[#090a16] p-8 flex flex-col transition-colors hover:bg-[#0c0d1d]">
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 space-y-4 mb-8">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Share2 className="size-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Instant Sharing</h3>
            <p className="text-muted-foreground leading-relaxed">
              Generate secure, read-only links for your team or investors in one click.
            </p>
          </div>
          <div className="flex-1 relative z-10 rounded-2xl border border-white/5 bg-[#050610] p-5 flex items-center justify-center">
            <div className="w-full rounded-xl bg-white/5 border border-white/10 p-3 flex items-center justify-between shadow-lg">
               <div className="flex items-center gap-2">
                 <Lock className="size-4 text-emerald-400" />
                 <div className="w-20 h-2 rounded bg-white/10" />
               </div>
               <div className="w-8 h-4 rounded-full bg-emerald-500 relative">
                 <div className="absolute right-0.5 top-0.5 size-3 rounded-full bg-white" />
               </div>
            </div>
          </div>
        </div>

        {/* Bento Box 4: No Learning Curve */}
        <div className="md:col-span-2 group relative overflow-hidden rounded-3xl border border-white/10 bg-[#090a16] p-8 flex flex-col md:flex-row-reverse gap-8 items-center transition-colors hover:bg-[#0c0d1d]">
          <div className="absolute inset-0 bg-gradient-to-tl from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="flex-1 relative z-10 space-y-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
              <Sparkles className="size-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Zero Learning Curve</h3>
            <p className="text-muted-foreground leading-relaxed">
              Unlike Tableau or PowerBI, you don't need a data science degree. If you can read a sentence, you can use KPim. The UI is intentionally minimal and intuitive.
            </p>
          </div>
          <div className="flex-1 w-full relative z-10 h-full min-h-[200px] rounded-2xl border border-white/5 bg-[#050610] p-6 flex flex-col gap-4 overflow-hidden">
             <div className="h-6 w-1/3 rounded-md bg-white/10 mb-4" />
             <div className="flex gap-4">
               <div className="w-16 h-16 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                 <div className="w-8 h-8 rounded-full bg-indigo-500" />
               </div>
               <div className="w-16 h-16 rounded-lg bg-pink-500/20 border border-pink-500/30 flex items-center justify-center group-hover:scale-105 transition-transform delay-75">
                 <div className="w-8 h-8 rounded bg-pink-500" />
               </div>
               <div className="w-16 h-16 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center group-hover:scale-105 transition-transform delay-150">
                 <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[28px] border-emerald-500" />
               </div>
             </div>
          </div>
        </div>

      </div>
    </section>
  );
}
