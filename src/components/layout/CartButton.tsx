"use client";

import Link from "next/link";
import { BagIcon } from "@/components/ui/icons";
import { selectItemCount, useCartStore } from "@/store/cart";

export function CartButton() {
  const count = useCartStore(selectItemCount);

  return (
    <Link
      href="/checkout"
      aria-label={
        count > 0
          ? `Go to checkout with ${count} item${count === 1 ? "" : "s"}`
          : "Go to checkout"
      }
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline/60 bg-surface-card text-on-surface transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink"
    >
      <BagIcon className="h-5 w-5" />
      {count > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-deep-pink px-1.5 text-label-sm tabular-nums text-on-primary">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
