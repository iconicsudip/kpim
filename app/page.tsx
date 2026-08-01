import Link from "next/link";
import { ArrowRight, Sparkles, LineChart, Share2, Upload, Database, ChevronRight, BarChart3, Bot, LayoutDashboard, Shield, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FaqAccordion } from "@/components/landing/FaqAccordion";

const FEATURES = [
  {
    icon: Upload,
    title: "Upload a CSV",
    description: "Drop in a spreadsheet export - we auto-detect dates, categories, and numbers effortlessly.",
    gradient: "from-blue-500/20 to-indigo-500/20",
    iconColor: "text-blue-400"
  },
  {
    icon: LineChart,
    title: "Live interactive dashboard",
    description: "Trend lines, top categories, and totals generated automatically, and fully customizable.",
    gradient: "from-indigo-500/20 to-purple-500/20",
    iconColor: "text-indigo-400"
  },
  {
    icon: Sparkles,
    title: "AI plain-English summary",
    description: "A short, specific summary of what's actually happening in your numbers - no chart-reading required.",
    gradient: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400"
  },
  {
    icon: Share2,
    title: "Share with anyone",
    description: "Generate a read-only link for your team or clients. No login required to view it securely.",
    gradient: "from-pink-500/20 to-rose-500/20",
    iconColor: "text-pink-400"
  },
];

const STEPS = [
  {
    title: "Connect Data",
    description: "Upload any CSV or Excel file. Our AI instantly understands your schema.",
    icon: Database,
  },
  {
    title: "Generate Dashboard",
    description: "Watch your data transform into beautiful, interactive visualizations instantly.",
    icon: LayoutDashboard,
  },
  {
    title: "Extract Insights",
    description: "Read plain-English summaries of your key metrics powered by advanced AI.",
    icon: Bot,
  }
];

const TESTIMONIALS = [
  {
    name: "Sarah Jenkins",
    role: "Marketing Director",
    content: "This tool is magic. I dropped in our messy ad spend CSV and instantly got a dashboard showing exactly where we were losing money. The AI summary is spot on every time.",
    initials: "SJ",
    color: "bg-blue-500"
  },
  {
    name: "David Chen",
    role: "Startup Founder",
    content: "We don't have time to build complex BI dashboards. KPim gave us everything we needed in 30 seconds. The ability to share a read-only link with investors is a game-changer.",
    initials: "DC",
    color: "bg-purple-500"
  },
  {
    name: "Elena Rodriguez",
    role: "Operations Manager",
    content: "I used to spend 4 hours every Monday compiling weekly metrics. Now I just upload the raw export and the AI tells me the 3 things I actually need to worry about. Incredible.",
    initials: "ER",
    color: "bg-pink-500"
  }
];

const PRICING_PLANS = [
  {
    name: "Starter",
    price: "$29",
    description: "Perfect for individuals and small teams getting started.",
    features: [
      "Up to 5 active dashboards",
      "Basic AI insights",
      "Standard support",
      "Export to PDF/PNG",
      "Share read-only links"
    ],
    popular: false,
    plan: "starter"
  },
  {
    name: "PRO",
    price: "$49",
    description: "For data-driven teams that need unlimited power.",
    features: [
      "Unlimited dashboards",
      "Advanced AI plain-English summaries",
      "Priority 24/7 support",
      "Custom branding on shared links",
      "Team collaboration (coming soon)"
    ],
    popular: true,
    plan: "pro"
  }
];

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-[#03040a] text-white selection:bg-indigo-500/30 overflow-hidden">
      {/* Background glow effects */}
      <div className="pointer-events-none fixed inset-0 flex justify-center z-0">
        <div className="absolute -top-[20%] w-[1000px] h-[600px] rounded-[100%] bg-indigo-600/15 blur-[120px]" />
        <div className="absolute top-[30%] -left-[10%] w-[500px] h-[500px] rounded-[100%] bg-purple-600/10 blur-[100px]" />
        <div className="absolute top-[40%] -right-[10%] w-[600px] h-[600px] rounded-[100%] bg-blue-600/10 blur-[120px]" />
      </div>

      <header className="border-b border-white/5 relative z-10 bg-[#03040a]/50 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
              <BarChart3 className="size-4.5 text-white" />
            </div>
            KPim
          </div>
          <nav className="flex items-center gap-3">
            <Button variant="ghost" className="text-muted-foreground hover:text-white" nativeButton={false} render={<Link href="/auth/sign-in">Log in</Link>} />
            <Button className="bg-white text-black hover:bg-white/90 font-medium" nativeButton={false} render={<Link href="/auth/sign-up">Try it free</Link>} />
          </nav>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-5xl px-6 pt-32 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-indigo-300 mb-8 backdrop-blur-sm shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="size-4" />
            <span>AI-Powered KPI Dashboards</span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl mb-6 bg-gradient-to-br from-white via-white to-white/50 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150 fill-mode-both">
            Connect your data once.<br />Get a dashboard that explains itself.
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300 fill-mode-both">
            Upload a CSV and get a live, auto-updating KPI dashboard — plus an AI summary that tells you exactly what's
            happening in your business, without reading a single chart.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500 fill-mode-both">
            <Button
              size="lg"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold h-12 px-8 rounded-full shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)] transition-all hover:scale-105 w-full sm:w-auto"
              nativeButton={false}
              render={
                <Link href="/auth/sign-up">
                  Start your 14-day free trial
                  <ArrowRight className="size-4 ml-2" />
                </Link>
              }
            />
          </div>

          {/* Dashboard Visual Mockup */}
          <div className="mt-20 relative mx-auto w-full max-w-5xl rounded-xl border border-white/10 bg-[#090a16]/80 p-2 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-700 fill-mode-both">
            <div className="absolute -inset-0.5 bg-gradient-to-b from-indigo-500/20 to-transparent rounded-xl blur opacity-50 pointer-events-none" />
            <div className="relative rounded-lg border border-white/5 bg-[#050610] overflow-hidden">
              <div className="flex items-center gap-2 border-b border-white/5 bg-white/[0.02] px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="size-2.5 rounded-full bg-white/20" />
                  <div className="size-2.5 rounded-full bg-white/20" />
                  <div className="size-2.5 rounded-full bg-white/20" />
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 space-y-4">
                  <div className="h-32 rounded-lg border border-white/5 bg-gradient-to-br from-indigo-500/10 to-transparent p-4 flex flex-col justify-center">
                    <div className="text-3xl font-bold text-white mb-1">24.5k</div>
                    <div className="text-sm text-indigo-300">Total Users</div>
                  </div>
                  <div className="h-48 rounded-lg border border-white/5 bg-white/[0.02] p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="size-4 text-purple-400" />
                      <div className="text-sm font-semibold text-white">AI Summary</div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 w-full rounded bg-white/10" />
                      <div className="h-2 w-5/6 rounded bg-white/10" />
                      <div className="h-2 w-4/6 rounded bg-white/10" />
                    </div>
                  </div>
                </div>
                <div className="md:col-span-2 h-[344px] rounded-lg border border-white/5 bg-white/[0.02] p-4 relative overflow-hidden">
                  <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-indigo-500/20 to-transparent" />
                  <svg className="absolute bottom-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M0,100 L0,60 Q20,30 40,50 T80,40 T100,20 L100,100 Z" fill="rgba(99, 102, 241, 0.1)" stroke="rgba(99, 102, 241, 0.5)" strokeWidth="0.5" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-t border-white/5 bg-white/[0.01] py-24">
          <div className="mx-auto max-w-5xl px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-white mb-4">How it works</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">From raw spreadsheet to beautiful insights in seconds.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative group">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative p-6">
                    <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white shadow-lg">
                      <step.icon className="size-5" />
                    </div>
                    <div className="text-xl font-semibold text-white mb-2">{step.title}</div>
                    <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="hidden md:block absolute top-12 left-[calc(100%-2rem)] w-[4rem] border-t border-dashed border-white/20" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="mx-auto max-w-5xl px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Everything you need</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Powerful features wrapped in an incredibly simple interface.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-all hover:bg-white/[0.04]">
                <div className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                <div className={`mb-6 flex size-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 ${f.iconColor}`}>
                  <f.icon className="size-6" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-white">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="border-t border-white/5 bg-white/[0.01] py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="mx-auto max-w-6xl px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Loved by data-driven teams</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Don't just take our word for it. See what our customers have to say.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-[#090a16]/80 p-8 shadow-xl backdrop-blur-xl transition-transform hover:-translate-y-1">
                  <div className="flex items-center gap-1 mb-6">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="size-4 fill-indigo-500 text-indigo-500" />
                    ))}
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-6">"{t.content}"</p>
                  <div className="flex items-center gap-3">
                    <div className={`flex size-10 items-center justify-center rounded-full text-white font-bold ${t.color}`}>
                      {t.initials}
                    </div>
                    <div>
                      <div className="text-white font-semibold text-sm">{t.name}</div>
                      <div className="text-indigo-300 text-xs">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className="py-24 relative overflow-hidden">
          <div className="mx-auto max-w-5xl px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Simple, transparent pricing</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Start for free, then upgrade when you need more power.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {PRICING_PLANS.map((plan) => (
                <div key={plan.name} className={`relative flex flex-col rounded-3xl border ${plan.popular ? 'border-indigo-500 shadow-2xl shadow-indigo-500/20 bg-indigo-950/20' : 'border-white/10 bg-white/[0.02]'} p-8 backdrop-blur-xl`}>
                  {plan.popular && (
                    <div className="absolute -top-4 left-0 right-0 mx-auto w-32 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1 text-center text-xs font-semibold text-white shadow-lg">
                      Recommended
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm h-10">{plan.description}</p>
                  </div>
                  <div className="mb-6 flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-white">{plan.price}</span>
                    <span className="text-muted-foreground">/mo</span>
                  </div>
                  <ul className="mb-8 flex-1 space-y-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="size-5 text-indigo-400 shrink-0" />
                        <span className="text-muted-foreground text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full h-12 rounded-full font-bold ${plan.popular ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                    nativeButton={false}
                    render={<Link href="/auth/sign-up">Get started with {plan.name}</Link>}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQS */}
        <section className="border-t border-white/5 bg-white/[0.01] py-24">
          <div className="mx-auto max-w-5xl px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-white mb-4">Frequently asked questions</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to know about the product and billing.</p>
            </div>
            <FaqAccordion />
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-indigo-950/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />
          <div className="relative mx-auto max-w-4xl px-6 text-center">
            <h2 className="text-4xl font-bold tracking-tight text-white mb-6">Ready to understand your data?</h2>
            <p className="text-xl text-indigo-200/80 mb-10 max-w-2xl mx-auto">
              Join today and turn your spreadsheets into live, AI-explained dashboards in seconds.
            </p>
            <Button
              size="lg"
              className="bg-white text-indigo-950 hover:bg-white/90 font-bold h-14 px-10 rounded-full text-lg shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all hover:scale-105"
              nativeButton={false}
              render={
                <Link href="/auth/sign-up">
                  Start your free trial
                </Link>
              }
            />
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-indigo-200/60">
              <Shield className="size-4" />
              <span>No credit card required. 14-day free trial.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#020308] px-6 py-12">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <div className="flex size-6 items-center justify-center rounded bg-indigo-600">
              <BarChart3 className="size-3.5 text-white" />
            </div>
            KPim
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} KPim. Powered by{" "}
            <a href="https://madmarketer.net" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              madmarketer.net
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
