"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { MenuProduct } from "@/types";

const CATEGORY_IMAGES: Record<MenuProduct["category"], string> = {
  CAKE: "/images/home/cakes.png",
  CUPCAKE: "/images/home/cupcakes.png",
  SWEET_TEA: "/images/home/sweet-tea.png",
  DONUT: "/images/home/donuts.png",
};

const CATEGORY_LABELS: Record<MenuProduct["category"], string> = {
  CAKE: "Cakes",
  CUPCAKE: "Cupcakes",
  SWEET_TEA: "Sweet Tea",
  DONUT: "Donuts",
};

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

type ProductCardProps = {
  product: MenuProduct;
  onAdd: (product: MenuProduct, quantity: number) => void;
};

export function ProductCard({ product, onAdd }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [imagePath, setImagePath] = useState(
    product.imagePath?.startsWith("/") ? product.imagePath : CATEGORY_IMAGES[product.category],
  );

  return (
    <article className="group flex h-full flex-col gap-3.5 rounded-xl border border-outline/50 bg-surface-card p-4 text-on-surface shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-44 w-full overflow-hidden rounded-lg bg-surface-tinted">
        <Image
          src={imagePath}
          alt={product.name}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => setImagePath(CATEGORY_IMAGES[product.category])}
        />
        <span className="absolute left-2.5 top-2.5 rounded-md border border-outline/40 bg-surface-card/95 px-2.5 py-1 text-label-sm text-on-surface shadow-sm">
          {CATEGORY_LABELS[product.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <h2 className="text-title-md text-on-surface">{product.name}</h2>
        <span className="text-label-lg tabular-nums text-deep-pink">
          {naira.format(product.priceKobo / 100)}
        </span>
        {product.description ? (
          <p className="mt-1 text-pretty text-body-sm text-on-surface-muted">
            {product.description}
          </p>
        ) : null}
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 border-t border-outline/30 pt-3">
        <div className="inline-flex h-10 items-center gap-1 rounded-lg border border-outline/60 bg-surface px-1.5">
          <button
            type="button"
            aria-label={`Decrease ${product.name} quantity`}
            disabled={quantity <= 1}
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-lg text-on-surface transition-colors hover:bg-soft-pink hover:text-deep-pink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span aria-hidden="true">−</span>
          </button>
          <span className="w-5 text-center text-label-sm tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase ${product.name} quantity`}
            onClick={() => setQuantity((current) => current + 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-lg text-on-surface transition-colors hover:bg-soft-pink hover:text-deep-pink"
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>
        <Button
          className="h-10 flex-1 px-3 py-2 text-label-sm"
          onClick={() => {
            onAdd(product, quantity);
            setQuantity(1);
          }}
        >
          Add to Cart
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      </footer>
    </article>
  );
}
