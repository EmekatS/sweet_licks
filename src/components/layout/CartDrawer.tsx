"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import { BagIcon } from "@/components/ui/icons";
import { buttonClassName } from "@/components/ui/Button";
import { formatUsd } from "@/lib/currency";
import { getProductImagePath } from "@/lib/product-images";
import { useProducts } from "@/lib/use-products";
import { useCartDrawerStore } from "@/store/cart-drawer";
import { useCartStore } from "@/store/cart";

type CartDrawerProps = {
  isAuthenticated: boolean | null;
};

export function CartDrawer({ isAuthenticated }: CartDrawerProps) {
  const isOpen = useCartDrawerStore((state) => state.isOpen);
  const close = useCartDrawerStore((state) => state.close);
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const products = useProducts(isOpen && items.length > 0);
  const reduceMotion = useReducedMotion() ?? false;
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const lines = useMemo(
    () =>
      items.flatMap((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return product ? [{ ...item, product }] : [];
      }),
    [items, products],
  );
  const subtotalCents = lines.reduce(
    (total, line) => total + line.product.priceCents * line.quantity,
    0,
  );
  const isLoading = items.length > 0 && products.length === 0;
  const signedOut = isAuthenticated === false;
  const checkoutHref = signedOut ? "/sign-in?next=%2Fcheckout" : "/checkout";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      previousFocusRef.current?.focus();
    };
  }, [close, isOpen]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            key="cart-backdrop"
            type="button"
            tabIndex={-1}
            aria-label="Close cart drawer"
            onClick={close}
            className="fixed inset-0 z-40 bg-on-surface/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.2 }}
          />

          <motion.aside
            key="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-surface-card shadow-2xl"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduceMotion ? 0.15 : 0.3, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-outline/40 px-6 py-5">
              <h2
                id="cart-drawer-title"
                className="text-headline-md text-on-surface"
              >
                Your Cart
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close cart drawer"
                onClick={close}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline/60 bg-surface text-on-surface transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink"
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  {"\u2715"}
                </span>
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6 pb-24">
              {items.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-12 text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-soft-pink text-deep-pink">
                    <BagIcon className="h-6 w-6" />
                  </span>
                  <p className="text-body-md text-on-surface-muted">
                    Your cart is empty. Add a treat to get started.
                  </p>
                  <Link
                    href="/menu"
                    onClick={close}
                    className="text-label-lg text-deep-pink underline-offset-4 hover:underline"
                  >
                    Browse the menu
                  </Link>
                </div>
              ) : isLoading ? (
                <p
                  role="status"
                  className="py-12 text-center text-body-md text-on-surface-muted"
                >
                  Loading your cart{"\u2026"}
                </p>
              ) : (
                <>
                  {lines.map((line) => (
                    <div
                      key={line.productId}
                      className="flex items-center gap-4 rounded-xl border border-outline/40 bg-surface p-3"
                    >
                      <Image
                        src={getProductImagePath(line.product)}
                        alt=""
                        width={64}
                        height={64}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-title-md text-on-surface">
                          {line.product.name}
                        </h3>
                        <p className="text-body-sm tabular-nums text-deep-pink">
                          {formatUsd(line.product.priceCents * line.quantity)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-lg border border-outline/60 bg-surface-card px-1.5 py-1">
                        <button
                          type="button"
                          aria-label={`Decrease ${line.product.name} quantity`}
                          onClick={() =>
                            setQuantity(line.productId, line.quantity - 1)
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-on-surface transition-colors hover:bg-soft-pink hover:text-deep-pink"
                        >
                          <span aria-hidden="true" className="text-base">
                            {"\u2212"}
                          </span>
                        </button>
                        <span
                          aria-live="polite"
                          className="w-5 text-center text-label-sm tabular-nums"
                        >
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${line.product.name} quantity`}
                          onClick={() =>
                            setQuantity(line.productId, line.quantity + 1)
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-on-surface transition-colors hover:bg-soft-pink hover:text-deep-pink"
                        >
                          <span aria-hidden="true" className="text-base">
                            +
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {items.length > lines.length ? (
                    <p className="text-body-sm text-on-surface-muted">
                      Some items are no longer available and have been left out
                      of your total.
                    </p>
                  ) : null}
                </>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-outline/40 bg-surface-tinted p-6">
              <div className="flex items-center justify-between">
                <span className="text-body-md text-on-surface-muted">
                  Subtotal
                </span>
                <span className="text-headline-sm tabular-nums text-on-surface">
                  {formatUsd(subtotalCents)}
                </span>
              </div>

              {items.length === 0 ? (
                <Link
                  href="/menu"
                  onClick={close}
                  className={buttonClassName("primary", "w-full")}
                >
                  Browse the menu
                </Link>
              ) : (
                <Link
                  href={checkoutHref}
                  onClick={close}
                  className={buttonClassName("primary", "w-full")}
                >
                  {signedOut ? "Sign in to check out" : "Checkout"}
                </Link>
              )}

              {signedOut && items.length > 0 ? (
                <p className="text-center text-body-sm text-on-surface-muted">
                  Your cart stays saved while you sign in.
                </p>
              ) : null}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
