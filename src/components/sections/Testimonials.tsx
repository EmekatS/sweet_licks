"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { TESTIMONIALS } from "@/data/testimonials";

const AUTO_ADVANCE_MS = 5000;

const arrowButtonClassName =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline bg-surface text-on-surface transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink";

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const showQuote = useCallback((nextIndex: number) => {
    setIndex(
      (nextIndex + TESTIMONIALS.length) % TESTIMONIALS.length,
    );
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % TESTIMONIALS.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const handleFocusIn = () => setPaused(true);
    const handleFocusOut = (event: FocusEvent) => {
      if (
        event.relatedTarget instanceof Node &&
        container.contains(event.relatedTarget)
      ) {
        return;
      }

      setPaused(false);
    };

    container.addEventListener("focusin", handleFocusIn);
    container.addEventListener("focusout", handleFocusOut);

    return () => {
      container.removeEventListener("focusin", handleFocusIn);
      container.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const testimonial = TESTIMONIALS[index];

  return (
    <section className="mx-auto w-full max-w-4xl px-6 py-8">
      <div className="mb-10 text-center">
        <h2 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
          Loved by Neighbors
        </h2>
      </div>

      <div
        ref={containerRef}
        className="relative rounded-xl border border-outline/40 bg-surface-card p-8 shadow-sm md:p-10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            aria-label="Previous testimonial"
            className={arrowButtonClassName}
            onClick={() => showQuote(index - 1)}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>

          <div
            className="min-h-[168px] flex-1 px-2 text-center sm:min-h-[140px]"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0.2 : 0.36, ease: "easeOut" }}
              >
                <p className="mb-6 text-pretty text-body-lg text-on-surface">
                  {testimonial.quote}
                </p>
                <div className="inline-flex items-center gap-3">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full border-2 border-soft-pink object-cover"
                  />
                  <span className="whitespace-nowrap text-title-md text-on-surface">
                    {testimonial.author}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            type="button"
            aria-label="Next testimonial"
            className={arrowButtonClassName}
            onClick={() => showQuote(index + 1)}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex justify-center gap-2" aria-label="Testimonial slides">
          {TESTIMONIALS.map((item, dotIndex) => (
            <button
              key={item.author + dotIndex}
              type="button"
              aria-label={`Show testimonial ${dotIndex + 1}`}
              aria-current={dotIndex === index}
              onClick={() => showQuote(dotIndex)}
              className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 ${
                dotIndex === index ? "bg-brand-pink" : "bg-outline"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
