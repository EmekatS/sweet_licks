"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BagIcon } from "@/components/ui/icons";
import { selectItemCount, useCartStore } from "@/store/cart";
import { useCartDrawerStore } from "@/store/cart-drawer";

export function CartButton() {
  const count = useCartStore(selectItemCount);
  const openCart = useCartDrawerStore((state) => state.open);
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={
        count > 0
          ? `Open cart with ${count} item${count === 1 ? "" : "s"}`
          : "Open cart"
      }
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline/60 bg-surface-card text-on-surface transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink"
    >
      <BagIcon className="h-5 w-5" />
      {count > 0 ? (
        <motion.span
          key={count}
          initial={reduceMotion ? false : { scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-deep-pink px-1.5 text-label-sm tabular-nums text-on-primary"
        >
          {count}
        </motion.span>
      ) : null}
    </button>
  );
}
