"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function FormError({ message }: { message: string | null }) {
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.p
          key={message}
          role="alert"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="rounded-lg bg-error-container px-4 py-2.5 text-body-sm text-error"
        >
          {message}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
