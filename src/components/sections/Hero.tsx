"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { buttonClassName } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";

const headlineWords = [
  "Freshly",
  "baked",
  "happiness,",
  "delivered",
  "to",
  "your",
  "door.",
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden px-6 py-16 md:py-24">
      <div className="relative mx-auto max-w-4xl text-center">
        <motion.span
          className="mb-5 inline-block rounded-lg bg-soft-pink px-3.5 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          Freshly Baked Daily &bull; Home Delivery
        </motion.span>

        <motion.h1
          className="mb-6 text-balance text-display-lg-mobile text-on-surface md:text-display-lg"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.06, delayChildren: 0.1 },
            },
          }}
        >
          {headlineWords.map((word, index) => (
            <motion.span
              key={`${word}-${index}`}
              className="inline-block"
              variants={
                reduceMotion
                  ? undefined
                  : {
                      hidden: { opacity: 0, y: 18 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: "easeOut" },
                      },
                    }
              }
            >
              {word}
              {index < headlineWords.length - 1 ? "\u00A0" : ""}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          className="mx-auto mb-10 max-w-2xl text-pretty text-body-lg text-on-surface-muted"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: "easeOut" }}
        >
          Small-batch layer cakes, swirled cupcakes, brioche donuts, and chilled
          sweet tea&mdash;baked every morning and brought straight to your
          doorstep.
        </motion.p>

        <motion.div
          className="flex justify-center"
          variants={fadeUp}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
        >
          <Link href="/menu" className={buttonClassName("primary", "gap-2 px-7")}>
            <span>Order Now</span>
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
