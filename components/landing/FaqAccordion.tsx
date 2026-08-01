"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    question: "What data formats do you support?",
    answer: "You can upload standard .csv files or Excel (.xlsx) files. We handle parsing, cleaning, and date detection automatically.",
  },
  {
    question: "Is my data secure?",
    answer: "Absolutely. We only use your data to generate your live dashboard and provide AI insights specifically for you. We do not use your proprietary data to train any global AI models.",
  },
  {
    question: "How does the AI summary work?",
    answer: "Our system detects trends, outliers, and key drivers in your data. It then uses an advanced language model to write a short, executive-style plain-English summary, so you don't even have to look at the charts if you're in a rush.",
  },
  {
    question: "What happens when my free trial ends?",
    answer: "After 14 days, you can choose to upgrade to PRO to keep your live dashboards and AI insights active. If you choose not to upgrade, your dashboards will be paused, but no data is lost.",
  }
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div 
            key={index} 
            className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm overflow-hidden transition-all duration-200"
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-white/[0.02]"
            >
              <span className="font-medium text-white">{faq.question}</span>
              <ChevronDown 
                className={cn(
                  "size-5 text-muted-foreground transition-transform duration-200", 
                  isOpen && "rotate-180 text-indigo-400"
                )} 
              />
            </button>
            
            <div 
              className={cn(
                "grid transition-all duration-200 ease-in-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
