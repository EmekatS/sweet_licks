"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRightIcon } from "@/components/ui/icons";
import { OFFERINGS } from "@/data/offerings";

export function Offerings() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-12 flex flex-col items-center gap-2 text-center">
        <span className="text-label-sm uppercase tracking-wider text-deep-pink">
          Handcrafted Menu
        </span>
        <h2 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
          What We Offer
        </h2>
        <p className="mx-auto max-w-xl text-pretty text-body-md text-on-surface-muted">
          Handcrafted daily from real butter, seasonal fruit, and loose-leaf tea.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
        {OFFERINGS.map((offering, index) => (
          <motion.div
            key={offering.name}
            className="h-full"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion ? 0 : index * 0.08,
              ease: "easeOut",
            }}
            whileHover={reduceMotion ? undefined : { y: -6 }}
          >
            <Link
              href={offering.href}
              className="group flex h-full flex-col gap-4 rounded-xl border border-outline/50 bg-surface-card p-5 text-on-surface shadow-sm transition-shadow duration-200 hover:shadow-xl"
            >
              <div className="h-44 w-full overflow-hidden rounded-lg bg-surface-tinted">
                <Image
                  src={offering.image}
                  alt={offering.alt}
                  width={600}
                  height={360}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <h3 className="text-headline-sm text-on-surface">
                  {offering.name}
                </h3>
                <p className="text-pretty text-body-sm text-on-surface-muted">
                  {offering.description}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 border-t border-outline/30 pt-2 text-label-lg text-deep-pink">
                <span>Explore</span>
                <ArrowRightIcon className="h-[18px] w-[18px]" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
