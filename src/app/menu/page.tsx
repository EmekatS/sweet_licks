import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MenuCatalog } from "@/components/menu/MenuCatalog";
import { getAvailableProducts } from "@/lib/products";
import type { Category } from "@/types";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse freshly baked cakes, cupcakes, sweet tea and donuts from Sweet Licks.",
};

const CATEGORIES = new Set<Category>([
  "CAKE",
  "CUPCAKE",
  "SWEET_TEA",
  "DONUT",
]);

function isCategory(value: string): value is Category {
  return CATEGORIES.has(value as Category);
}

function getCategory(value: string | string[] | undefined): Category | null {
  if (!value || Array.isArray(value)) {
    return null;
  }

  const normalized = value.replaceAll("-", "_").toUpperCase();
  return isCategory(normalized) ? normalized : null;
}

async function MenuContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  const products = await getAvailableProducts();

  return (
    <MenuCatalog
      initialCategory={getCategory(category)}
      initialProducts={products}
    />
  );
}

function MenuFallback() {
  return (
    <p
      role="status"
      className="mx-auto w-full max-w-6xl px-6 py-16 text-center text-body-md text-on-surface-muted"
    >
      Bringing the fresh menu out of the oven{"\u2026"}
    </p>
  );
}

export default function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<MenuFallback />}>
          <MenuContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
