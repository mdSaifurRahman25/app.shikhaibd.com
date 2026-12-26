"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export type MotionVariant =
  | "fade-up"
  | "fade-down"
  | "slide-left"
  | "slide-right"
  | "scale-in"
  | "fade";

interface MotionRevealProps {
  children: ReactNode;
  variant?: MotionVariant;
  /** Stagger delay in milliseconds */
  delay?: number;
  /** Transition duration in milliseconds (default 620ms) */
  duration?: number;
  /** Use CSS entrance immediately on mount (ideal for above-the-fold Hero items) */
  immediate?: boolean;
  className?: string;
}

/**
 * Ultra-lightweight, zero-dependency, GPU-accelerated scroll reveal wrapper.
 * - SEO & SSR safe: renders visible in initial HTML; only elements below the fold
 *   animate in on scroll via IntersectionObserver (once).
 * - Zero extra React re-renders: toggles data-motion-state directly on the DOM ref.
 * - Respects prefers-reduced-motion automatically via CSS.
 */
export function MotionReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 620,
  immediate = false,
  className = "",
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.motionState = "visible";
      return;
    }

    // If element is already mostly in the viewport on mount, reveal immediately with subtle motion
    const rect = el.getBoundingClientRect();
    const isBelowFold = rect.top > window.innerHeight * 0.92;

    if (!isBelowFold) {
      el.dataset.motionState = "visible";
      return;
    }

    el.dataset.motionState = "hidden";

    if (typeof IntersectionObserver === "undefined") {
      el.dataset.motionState = "visible";
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.motionState = "visible";
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(el);

    // Safety fallback: never leave content hidden if browser observer misses
    const safetyTimer = window.setTimeout(() => {
      if (el.dataset.motionState === "hidden") {
        const currentRect = el.getBoundingClientRect();
        if (currentRect.top < window.innerHeight) {
          el.dataset.motionState = "visible";
          observer.unobserve(el);
        }
      }
    }, 1500);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [immediate]);

  if (immediate) {
    return (
      <div
        className={`motion-hero-enter ${className}`}
        style={{
          animationDelay: delay ? `${delay}ms` : undefined,
          animationDuration: `${duration}ms`,
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-motion-variant={variant}
      data-motion-state="visible"
      className={`motion-reveal ${className}`}
      style={{
        transitionDelay: delay ? `${delay}ms` : undefined,
        transitionDuration: `${duration}ms`,
      }}
    >
      {children}
    </div>
  );
}

export interface SmoothFaqItem {
  q: string;
  a: string;
}

interface SmoothFaqAccordionProps {
  items: SmoothFaqItem[];
  cardBg: string;
  cardBorder: string;
  textMuted: string;
}

/**
 * Smooth CSS-grid accordion (0fr -> 1fr over 340ms) so FAQ cards expand and collapse
 * gracefully instead of snapping open abruptly.
 */
export function SmoothFaqAccordion({
  items,
  cardBg,
  cardBorder,
  textMuted,
}: SmoothFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <MotionReveal key={`${item.q}-${i}`} delay={Math.min(i * 65, 260)}>
            <div
              className={`rounded-2xl border transition-shadow duration-300 ${cardBg} ${cardBorder} ${
                isOpen ? "shadow-sm" : "hover:shadow-xs"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 p-5 text-left text-base font-bold"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-out ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>
              <div
                className={`smooth-accordion-grid ${isOpen ? "is-open" : ""}`}
              >
                <div className="overflow-hidden">
                  <p
                    className={`px-5 pb-5 text-sm leading-relaxed ${textMuted}`}
                  >
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          </MotionReveal>
        );
      })}
    </div>
  );
}
