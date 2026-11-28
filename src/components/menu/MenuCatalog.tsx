"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BagIcon, SearchIcon } from "@/components/ui/icons";
import { getErrorMessage } from "@/lib/http";
import {
  selectItemCount,
  useCartStore,
} from "@/store/cart";
import type { Category, MenuProduct } from "@/types";
import { ProductCard } from "./ProductCard";

const CATEGORY_FILTERS: {
  label: string;
  value: Category | null;
}[] = [
  { label: "All Treats", value: null },
  { label: "Cakes", value: "CAKE" },
  { label: "Cupcakes", value: "CUPCAKE" },
  { label: "Sweet Tea", value: "SWEET_TEA" },
  { label: "Donuts", value: "DONUT" },
];

const categoryLabels: Record<Category, string> = {
  CAKE: "cakes",
  CUPCAKE: "cupcakes",
  SWEET_TEA: "sweet tea",
  DONUT: "donuts",
};

function isMenuProduct(value: unknown): value is MenuProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;

  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    (typeof product.description === "string" || product.description === null) &&
    CATEGORY_FILTERS.some((filter) => filter.value === product.category) &&
    typeof product.priceKobo === "number" &&
    (typeof product.imagePath === "string" || product.imagePath === null)
  );
}

type MenuCatalogProps = {
  initialCategory: Category | null;
};

export function MenuCatalog({ initialCategory }: MenuCatalogProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemCount = useCartStore(selectItemCount);
  const addItem = useCartStore((state) => state.addItem);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const payload: unknown = await response.json();

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "We could not load the bakery menu."),
          );
        }

        if (!Array.isArray(payload) || !payload.every(isMenuProduct)) {
          throw new Error("The bakery menu response was not in the expected format.");
        }

        if (active) {
          setProducts(payload);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We could not load the bakery menu. Please try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return products.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesSearch =
        !query ||
        product.name.toLocaleLowerCase().includes(query) ||
        product.description?.toLocaleLowerCase().includes(query) ||
        categoryLabels[product.category].includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [category, products, search]);

  const handleCategoryChange = useCallback(
    (nextCategory: Category | null) => {
      setCategory(nextCategory);
      const query = nextCategory ? `?category=${nextCategory}` : "";
      router.replace(`/menu${query}`, { scroll: false });
    },
    [router],
  );

  function handleAdd(product: MenuProduct, quantity: number) {
    addItem(product.id, quantity);
  }

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-6 pb-28 pt-12">
        <header className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-3 text-center">
          <span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
            Freshly Baked Daily · Doorstep Delivery
          </span>
          <h1 className="text-balance text-headline-lg-mobile text-on-surface md:text-display-lg">
            Our Bakery Menu
          </h1>
          <p className="text-pretty text-body-lg text-on-surface-muted">
            Small-batch layer cakes, swirled cupcakes, brioche donuts, and
            chilled sweet tea—crafted every morning.
          </p>
        </header>

        <div className="mb-10 flex flex-col items-stretch justify-between gap-3 rounded-xl border border-outline/50 bg-surface-card p-3 shadow-sm lg:flex-row lg:items-center">
          <div
            role="group"
            aria-label="Filter menu by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_FILTERS.map((filter) => {
              const isSelected = category === filter.value;

              return (
                <button
                  key={filter.label}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleCategoryChange(filter.value)}
                  className={`min-h-10 rounded-lg px-4 py-2 text-label-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink ${
                    isSelected
                      ? "bg-primary text-on-primary"
                      : "bg-surface text-on-surface hover:bg-soft-pink hover:text-deep-pink"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center lg:w-72">
            <span className="sr-only">Search menu items</span>
            <SearchIcon className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-on-surface-muted" />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Search pastries or tea..."
              className="w-full rounded-lg border border-outline/60 bg-surface py-2 pl-10 pr-4 text-body-sm text-on-surface placeholder:text-on-surface-muted/70 transition-colors focus:border-brand-pink focus:outline-none focus:ring-2 focus:ring-soft-pink"
            />
          </label>
        </div>

        {loading ? (
          <p role="status" className="py-16 text-center text-body-md text-on-surface-muted">
            Bringing the fresh menu out of the oven…
          </p>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-error/30 bg-surface-card p-8 text-center"
          >
            <h2 className="text-headline-sm text-on-surface">
              The menu could not load
            </h2>
            <p className="mt-2 text-body-sm text-on-surface-muted">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-11 rounded-lg bg-primary px-5 text-label-lg text-on-primary transition-colors hover:bg-brand-pink"
            >
              Reload the menu
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0.15 : 0.24 }}
                  className="h-full"
                >
                  <ProductCard product={product} onAdd={handleAdd} />
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredProducts.length === 0 ? (
              <div className="col-span-full rounded-xl border border-outline/40 bg-surface-card p-10 text-center">
                <h2 className="text-headline-sm text-on-surface">
                  {products.length === 0
                    ? "The menu is being prepared"
                    : search.trim()
                      ? `No treats match “${search.trim()}”`
                      : `No ${category ? categoryLabels[category] : "treats"} are available yet`}
                </h2>
                <p className="mt-2 text-body-sm text-on-surface-muted">
                  {products.length === 0
                    ? "Please check back soon for the bakery’s fresh picks."
                    : search.trim()
                      ? "Try another search or choose a different category."
                      : "Choose another category to see more freshly baked picks."}
                </p>
                {search ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      searchInputRef.current?.focus();
                    }}
                    className="mt-4 min-h-11 rounded-lg px-4 text-label-lg text-deep-pink underline-offset-4 hover:underline"
                  >
                    Clear the search
                  </button>
                ) : null}
              </div>
            ) : null}
            {filteredProducts.length === 0 && category ? (
              <button
                type="button"
                onClick={() => handleCategoryChange(null)}
                className="col-span-full min-h-11 text-label-lg text-deep-pink underline-offset-4 hover:underline"
              >
                Browse all treats
              </button>
            ) : null}
          </motion.div>
        )}
      </div>

      <Link
        href="/checkout"
        aria-label={`Go to checkout with ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        className="fixed bottom-6 right-6 z-30 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-5 py-3.5 text-on-primary shadow-xl transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-brand-pink active:scale-95"
      >
        <BagIcon className="h-[22px] w-[22px]" />
        <span className="text-label-lg">Cart</span>
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface-card px-2 text-label-sm tabular-nums text-deep-pink">
          {itemCount}
        </span>
      </Link>
    </>
  );
}
