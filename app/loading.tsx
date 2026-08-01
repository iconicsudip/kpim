import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#03040a]">
      <div className="relative flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500">
        <div className="absolute inset-0 -z-10 rounded-full bg-indigo-500/20 blur-[50px]" />
        <div className="flex size-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-2xl backdrop-blur-md">
          <Loader2 className="size-8 text-indigo-500 animate-spin" />
        </div>
        <p className="text-sm font-medium text-indigo-300/80 animate-pulse">Loading KPim...</p>
      </div>
    </div>
  );
}
