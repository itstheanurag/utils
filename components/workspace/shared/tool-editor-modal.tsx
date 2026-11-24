"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ToolEditorModal({
  open,
  onClose,
  title,
  titleId,
  subtitle,
  icon,
  onReplace,
  replaceLabel = "Replace",
  headerExtra,
  fitContent = false,
  maxWidthClass = "sm:w-[min(92vw,1360px)]",
  bodyClassName,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  titleId: string;
  subtitle?: string;
  icon: React.ReactNode;
  onReplace?: () => void;
  replaceLabel?: string;
  headerExtra?: React.ReactNode;
  /** When true, modal shrinks to content height up to max-h instead of fixed h. */
  fitContent?: boolean;
  maxWidthClass?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key={titleId}
          className="fixed inset-0 z-[95] flex items-center justify-center p-0 sm:p-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.16, ease: [0.23, 1, 0.32, 1] }}
        >
          <motion.button
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduce ? false : { opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reduce
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.985,
                    y: 4,
                    transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] },
                  }
            }
            transition={
              reduce
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 380,
                    damping: 36,
                    mass: 0.8,
                  }
            }
            className={cn(
              "tool-dialog relative flex w-full min-w-0 flex-col overflow-hidden bg-paper pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-[0_40px_120px_-30px_rgba(20,21,15,0.6)] sm:rounded-2xl sm:border sm:border-ink/15 sm:pt-0 sm:pb-0",
              fitContent
                ? "h-[100dvh] sm:h-auto sm:max-h-[min(88dvh,920px)]"
                : "h-[100dvh] sm:h-[min(88dvh,940px)]",
              maxWidthClass,
            )}
          >
            <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-ink/15 bg-card/90 px-3 py-2.5 sm:gap-3 sm:px-5">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-lime">
                  {icon}
                </span>
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="truncate text-[13.5px] font-medium sm:text-[13px]"
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="truncate font-mono text-[10.5px] tabular-nums text-muted sm:text-[10px]">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {headerExtra}
                {onReplace && (
                  <button
                    type="button"
                    onClick={onReplace}
                    aria-label={replaceLabel}
                    className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-line bg-card px-2.5 text-[11px] font-medium text-muted transition-[border-color,color,transform] duration-150 hover:border-ink/30 hover:text-ink active:scale-[0.95] sm:h-9 sm:min-w-9 sm:px-3 sm:text-[10.5px]"
                  >
                    <RefreshCw className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />
                    <span className="hidden sm:inline">{replaceLabel}</span>
                  </button>
                )}
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.95] sm:h-9 sm:w-9"
                  aria-label={`Close ${title}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              className={cn(
                "hide-scrollbar min-h-0 flex-1 overscroll-contain",
                bodyClassName,
              )}
            >
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
