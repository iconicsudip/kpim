"use client";

import { Star } from "lucide-react";

// Highly specific, value-driven testimonials
const TESTIMONIALS_ROW_1 = [
  {
    content: "I used to spend 5 hours every Monday wrangling Stripe CSVs in Excel just to calculate our MRR. KPim automates that instantly. It's like having a full-time data analyst for the price of a Netflix subscription.",
    name: "Sarah Jenkins",
    role: "Founder, SaaS Startup",
    initials: "SJ",
    color: "bg-indigo-500",
  },
  {
    content: "We couldn't afford a data science team. The plain English AI insights tell us exactly why our retention fluctuated this month without us having to write a single line of SQL.",
    name: "Marcus Chen",
    role: "VP Operations",
    initials: "MC",
    color: "bg-blue-500",
  },
  {
    content: "Finally, a dashboard I can share securely with my investors. I just generate a read-only link and they can see our live KPI metrics without needing to create an account. Brilliant.",
    name: "Elena Rodriguez",
    role: "CEO, E-Commerce Brand",
    initials: "ER",
    color: "bg-emerald-500",
  },
  {
    content: "The zero learning curve is real. I dropped my messy Shopify export into the app, and within 10 seconds it auto-mapped my categories and built a revenue dashboard.",
    name: "David Kim",
    role: "Marketing Director",
    initials: "DK",
    color: "bg-purple-500",
  },
  {
    content: "We replaced our expensive Tableau instance with KPim. It handles 95% of our use cases with zero complexity. Our whole team actually uses data now because it's so accessible.",
    name: "Amanda Foster",
    role: "Head of Product",
    initials: "AF",
    color: "bg-pink-500",
  },
];

const TESTIMONIALS_ROW_2 = [
  {
    content: "The AI chatting feature feels like magic. I literally typed 'What product category had the highest refund rate?' and it spit out the answer along with a visualization. Saved me an hour of pivot tables.",
    name: "James Wilson",
    role: "Store Owner",
    initials: "JW",
    color: "bg-orange-500",
  },
  {
    content: "I'm not a technical person, so traditional BI tools always scared me. KPim is the first tool where I actually feel in control of my own business data.",
    name: "Chloe Bennett",
    role: "Agency Founder",
    initials: "CB",
    color: "bg-cyan-500",
  },
  {
    content: "The automated anomalies detection is incredible. Last week it flagged a 15% drop in conversion rate in Germany before we even noticed it, saving us thousands in ad spend.",
    name: "Tom Hardy",
    role: "Growth Lead",
    initials: "TH",
    color: "bg-rose-500",
  },
  {
    content: "I love that I can upload almost any CSV and it just works. No painful schema configurations or data typing. It's the ultimate 'it just works' product.",
    name: "Lisa Chang",
    role: "Freelance Consultant",
    initials: "LC",
    color: "bg-amber-500",
  },
  {
    content: "We use the shared links for our weekly team meetings. Everyone looks at the same live dashboard, and the AI summaries ensure we're all on the same page regarding performance.",
    name: "Robert Evans",
    role: "COO",
    initials: "RE",
    color: "bg-teal-500",
  },
];

function TestimonialCard({ t }: { t: any }) {
  return (
    <div className="w-[350px] md:w-[450px] flex-shrink-0 rounded-2xl border border-white/10 bg-[#090a16]/80 p-8 shadow-xl backdrop-blur-xl transition-colors hover:bg-[#0c0d1d] hover:border-white/20">
      <div className="flex items-center gap-1 mb-6">
        {[...Array(5)].map((_, j) => (
          <Star key={j} className="size-4 fill-indigo-500 text-indigo-500" />
        ))}
      </div>
      <p className="text-white/80 leading-relaxed mb-8 text-sm md:text-base">"{t.content}"</p>
      <div className="flex items-center gap-3 mt-auto">
        <div className={`flex size-10 items-center justify-center rounded-full text-white font-bold shadow-lg ${t.color}`}>
          {t.initials}
        </div>
        <div>
          <div className="text-white font-semibold text-sm">{t.name}</div>
          <div className="text-indigo-300 text-xs font-medium">{t.role}</div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialMarquee() {
  return (
    <section className="border-t border-white/5 bg-[#03040a] py-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-500/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="mx-auto max-w-6xl px-6 relative z-10 mb-16">
        <div className="text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-6">Loved by data-driven teams</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            See how companies are saving hours a week and ditching complex BI tools.
          </p>
        </div>
      </div>

      <div className="relative flex flex-col gap-6 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        
        {/* Row 1: Left Scrolling */}
        <div className="flex gap-6 w-max hover:[&>div]:[animation-play-state:paused]">
          <div className="flex gap-6 animate-marquee">
            {TESTIMONIALS_ROW_1.map((t, i) => <TestimonialCard key={i} t={t} />)}
          </div>
          {/* Duplicate for infinite effect */}
          <div className="flex gap-6 animate-marquee" aria-hidden="true">
            {TESTIMONIALS_ROW_1.map((t, i) => <TestimonialCard key={i + 'dup'} t={t} />)}
          </div>
        </div>

        {/* Row 2: Right Scrolling */}
        <div className="flex gap-6 w-max hover:[&>div]:[animation-play-state:paused]">
          <div className="flex gap-6 animate-marquee-reverse">
            {TESTIMONIALS_ROW_2.map((t, i) => <TestimonialCard key={i} t={t} />)}
          </div>
          {/* Duplicate for infinite effect */}
          <div className="flex gap-6 animate-marquee-reverse" aria-hidden="true">
            {TESTIMONIALS_ROW_2.map((t, i) => <TestimonialCard key={i + 'dup'} t={t} />)}
          </div>
        </div>

      </div>
    </section>
  );
}
