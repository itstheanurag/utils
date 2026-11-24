"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { landingFaqs } from "@/lib/site/landing-faqs";
import { cn } from "@/lib/utils";

export function LandingFaq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section
      id="faq"
      aria-labelledby="landing-faq-heading"
      className="scroll-mt-16 border-b border-dashed border-ink/20 px-5 py-10 sm:px-8 lg:scroll-mt-4 lg:px-10"
    >
      <div className="grid gap-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <p className="mono-label text-brand">Questions</p>
          <h2
            id="landing-faq-heading"
            className="serif mt-2 text-balance text-3xl leading-none tracking-[-0.03em] sm:text-4xl"
          >
            The short answers
          </h2>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted sm:text-[12.5px]">
            The important things about pricing, privacy and where the work
            happens. The full FAQ covers formats, browsers and limits.
          </p>
          <Link
            href="/faq"
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-brand sm:mt-5 sm:min-h-0 sm:text-[12px]"
          >
            Read the full FAQ
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div>
          {landingFaqs.map((faq, index) => {
            const isOpen = open === index;
            return (
              <div
                key={faq.question}
                className="border-b border-line last:border-b-0"
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`landing-faq-panel-${index}`}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-brand active:opacity-75 sm:gap-5"
                  >
                    <span className="text-[14px] font-medium leading-relaxed sm:text-[13.5px]">
                      {faq.question}
                    </span>
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 sm:h-7 sm:w-7",
                        isOpen
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-white text-muted",
                      )}
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`landing-faq-panel-${index}`}
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={
                        reduce ? undefined : { height: "auto", opacity: 1 }
                      }
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.22,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 pr-2 text-[13.5px] leading-relaxed text-muted sm:pr-12 sm:text-[13px]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
