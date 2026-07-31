import Link from "next/link";
import { ArrowRight, Sparkles, LineChart, Share2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    icon: Upload,
    title: "Upload a CSV",
    description: "Drop in a spreadsheet export - we auto-detect dates, categories, and numbers.",
  },
  {
    icon: LineChart,
    title: "Live dashboard",
    description: "Trend lines, top categories, and totals generated automatically, and fully customizable.",
  },
  {
    icon: Sparkles,
    title: "AI plain-English summary",
    description: "A short, specific summary of what's actually happening in your numbers - no chart-reading required.",
  },
  {
    icon: Share2,
    title: "Share with anyone",
    description: "Generate a read-only link for your team or clients. No login required to view it.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm">
              K
            </span>
            KPI Dashboard
          </div>
          <nav className="flex items-center gap-2">
            <Button variant="ghost" nativeButton={false} render={<Link href="/auth/sign-in">Log in</Link>} />
            <Button nativeButton={false} render={<Link href="/auth/sign-up">Try it free</Link>} />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Connect your data once. Get a dashboard that explains itself.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Upload a CSV and get a live, auto-updating KPI dashboard - plus an AI summary that tells you what&apos;s
            actually happening in your business, without reading a single chart.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={
                <Link href="/auth/sign-up">
                  Try it free
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">14-day free trial. No credit card required.</p>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-24">
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Card key={f.title}>
                <CardContent className="flex gap-4 pt-6">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{f.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{f.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} KPI Dashboard
      </footer>
    </div>
  );
}
