"use client";

import { useEffect, useState } from "react";
import type { MenuProduct } from "@/types";

let cachedProducts: MenuProduct[] | null = null;
let pendingRequest: Promise<MenuProduct[]> | null = null;

/** Keep the cart drawer from refetching a menu it already has. */
export function primeProducts(products: MenuProduct[]): void {
  cachedProducts = products;
}

async function loadProducts(): Promise<MenuProduct[]> {
  if (cachedProducts) {
    return cachedProducts;
  }

  if (!pendingRequest) {
    pendingRequest = fetch("/api/products", {
      headers: { Accept: "application/json" },
    })
      .then((response) =>
        response.ok ? (response.json() as Promise<MenuProduct[]>) : [],
      )
      .then((products) => {
        cachedProducts = products;
        return products;
      })
      .catch(() => [])
      .finally(() => {
        pendingRequest = null;
      });
  }

  return pendingRequest;
}

/**
 * Read the menu on the client. Fetches once per page load and only when the
 * caller actually needs it, so the cart drawer stays quiet until it opens.
 */
export function useProducts(enabled = true): MenuProduct[] {
  const [products, setProducts] = useState<MenuProduct[]>(
    cachedProducts ?? [],
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    void loadProducts().then((loaded) => {
      if (active) {
        setProducts(loaded);
      }
    });

    return () => {
      active = false;
    };
  }, [enabled]);

  return products;
}
