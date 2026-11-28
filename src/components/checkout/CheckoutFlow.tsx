"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowRightIcon, BagIcon } from "@/components/ui/icons";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PAYPAL_INFO } from "@/data/payment-info";
import { getErrorMessage } from "@/lib/http";
import { useCartStore } from "@/store/cart";
import type {
  Category,
  CreatedOrder,
  DeliveryDetails,
  MenuProduct,
} from "@/types";

type CheckoutFlowProps = {
  customer: Pick<DeliveryDetails, "name" | "phone">;
};

type OrderPayload = {
  order: CreatedOrder;
};

const CATEGORY_IMAGES: Record<Category, string> = {
  CAKE: "/images/home/cakes.png",
  CUPCAKE: "/images/home/cupcakes.png",
  SWEET_TEA: "/images/home/sweet-tea.png",
  DONUT: "/images/home/donuts.png",
};

const STEPS = ["Summary", "Delivery", "PayPal"];

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

function isMenuProduct(value: unknown): value is MenuProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;

  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    (typeof product.description === "string" || product.description === null) &&
    (product.category === "CAKE" ||
      product.category === "CUPCAKE" ||
      product.category === "SWEET_TEA" ||
      product.category === "DONUT") &&
    typeof product.priceKobo === "number" &&
    (typeof product.imagePath === "string" || product.imagePath === null)
  );
}

function isCreatedOrder(value: unknown): value is OrderPayload {
  if (typeof value !== "object" || value === null || !("order" in value)) {
    return false;
  }

  const order = value.order;

  if (typeof order !== "object" || order === null) {
    return false;
  }

  const record = order as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.referenceCode === "string" &&
    typeof record.totalKobo === "number" &&
    record.status === "PENDING"
  );
}

function getImagePath(product: MenuProduct): string {
  return product.imagePath?.startsWith("/")
    ? product.imagePath
    : CATEGORY_IMAGES[product.category];
}

export function CheckoutFlow({ customer }: CheckoutFlowProps) {
  const reduceMotion = useReducedMotion();
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clear);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    name: customer.name,
    phone: customer.phone,
    addressLine1: "",
    city: "",
    state: "",
    notes: "",
  });
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [paymentSent, setPaymentSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const deliveryFormRef = useRef<HTMLFormElement>(null);
  const placedOrderRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const payload: unknown = await response.json();

        if (!response.ok) {
          throw new Error(
            getErrorMessage(payload, "We could not load your cart items."),
          );
        }

        if (!Array.isArray(payload) || !payload.every(isMenuProduct)) {
          throw new Error("The menu response was not in the expected format.");
        }

        if (active) {
          setProducts(payload);
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "We could not load your cart items.",
          );
        }
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (placedOrderRef.current && confirmed) {
      clearCart();
    }
  }, [clearCart, confirmed]);

  const orderItems = useMemo(
    () =>
      items.flatMap((item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return product ? [{ ...item, product }] : [];
      }),
    [items, products],
  );
  const unavailableCount = items.length - orderItems.length;
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const totalKobo = orderItems.reduce(
    (total, item) => total + item.product.priceKobo * item.quantity,
    0,
  );
  const paypalNeedsSetup =
    PAYPAL_INFO.handle.includes("yourhandle") ||
    PAYPAL_INFO.name === "Account Holder Name";

  function updateDelivery(field: keyof DeliveryDetails, value: string) {
    setDelivery((current) => ({ ...current, [field]: value }));
  }

  function continueToDelivery() {
    if (items.length > 0 && orderItems.length === items.length) {
      setStep(2);
    }
  }

  async function createPendingOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending || order || !deliveryFormRef.current?.reportValidity()) {
      return;
    }

    setPending(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          delivery,
        }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(payload, "We could not create your order."),
        );
      }

      if (!isCreatedOrder(payload)) {
        throw new Error("The order response was not in the expected format.");
      }

      setOrder(payload.order);
      setStep(3);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not create your order. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  function finishCheckout() {
    if (!order || !paymentSent) {
      return;
    }

    placedOrderRef.current = true;
    setConfirmed(true);
  }

  if (confirmed && order) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 py-10">
        <motion.section
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.32 }}
          aria-labelledby="order-confirmation-title"
          className="relative flex flex-col items-center gap-6 overflow-hidden rounded-xl border border-outline/40 bg-surface-card p-8 text-center shadow-sm md:p-12"
        >
          <div
            aria-hidden="true"
            className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-soft-pink text-4xl text-deep-pink"
          >
            ✓
          </div>
          <h1
            id="order-confirmation-title"
            className="text-headline-lg-mobile text-on-surface md:text-headline-lg"
          >
            Order Placed
          </h1>
          <p className="max-w-md text-pretty text-body-lg text-on-surface-muted">
            Thanks, {delivery.name}. Your order is pending while the bakery
            confirms your PayPal transfer.
          </p>
          <div className="rounded-xl border border-outline/40 bg-surface-tinted px-6 py-4">
            <span className="mb-1 block text-label-sm text-on-surface-muted">
              Your order reference code
            </span>
            <span className="font-mono text-headline-md text-deep-pink">
              {order.referenceCode}
            </span>
          </div>
          <p className="text-body-sm text-on-surface-muted">
            Keep this code handy. It helps us match your payment to your order.
          </p>
          <div className="flex w-full flex-col justify-center gap-3 pt-2 sm:w-auto sm:flex-row">
            <Link
              href="/orders"
              className={buttonClassName("primary", "w-full sm:w-auto")}
            >
              View Order History
            </Link>
            <Link
              href="/menu"
              className={buttonClassName("outline", "w-full sm:w-auto")}
            >
              Browse the Menu
            </Link>
            <Link href="/" className={buttonClassName("outline", "w-full sm:w-auto")}>
              Return Home
            </Link>
          </div>
        </motion.section>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col items-start gap-2">
        <span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
          Secure Checkout
        </span>
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
          Complete Your Order
        </h1>
        <p className="text-body-md text-on-surface-muted">
          Review your treats, confirm delivery, then pay using your order code.
        </p>
      </header>

      <nav
        aria-label="Checkout steps"
        className="grid grid-cols-3 gap-2 rounded-xl border border-outline/50 bg-surface-card p-3 shadow-sm"
      >
        {STEPS.map((label, index) => {
          const number = index + 1;
          const active = step === number;
          const completed = step > number;
          const canNavigate = !order && number < step;

          return (
            <button
              key={label}
              type="button"
              aria-current={active ? "step" : undefined}
              disabled={!canNavigate && !active}
              onClick={() => canNavigate && setStep(number)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 py-2 text-label-sm transition-colors duration-200 disabled:cursor-default ${
                active
                  ? "bg-primary text-on-primary"
                  : completed
                    ? "bg-soft-pink text-deep-pink"
                    : "bg-surface-tinted text-on-surface-muted"
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full tabular-nums ${
                  active || completed
                    ? "bg-surface-card text-deep-pink"
                    : "border border-outline/50 bg-surface-card"
                }`}
              >
                {number}
              </span>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        {step === 1 ? (
          <motion.section
            key="summary"
            aria-labelledby="summary-title"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.26 }}
            className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between gap-3 border-b border-outline/30 pb-3">
              <h2 id="summary-title" className="text-headline-sm text-on-surface">
                1. Order Summary
              </h2>
              <span className="text-label-sm tabular-nums text-on-surface-muted">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>

            {loadingProducts ? (
              <p role="status" className="py-8 text-center text-body-md text-on-surface-muted">
                Fetching today’s treats…
              </p>
            ) : loadError ? (
              <div role="alert" className="rounded-lg bg-error-soft p-4 text-body-sm text-error">
                {loadError}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <BagIcon className="h-9 w-9 text-deep-pink" />
                <p className="text-body-md text-on-surface-muted">
                  Your cart is empty. Add a treat to start an order.
                </p>
                <Link href="/menu" className={buttonClassName("primary")}>
                  Browse the Menu
                </Link>
              </div>
            ) : (
              <>
                {unavailableCount > 0 ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-error/30 bg-error-soft p-4 text-body-sm text-error"
                  >
                    {unavailableCount} cart item
                    {unavailableCount === 1 ? " is" : "s are"} no longer
                    available. Remove unavailable items before continuing.
                    <button
                      type="button"
                      onClick={() =>
                        items
                          .filter(
                            (item) =>
                              !products.some(
                                (product) => product.id === item.productId,
                              ),
                          )
                          .forEach((item) => removeItem(item.productId))
                      }
                      className="ml-1 min-h-11 font-semibold underline underline-offset-2"
                    >
                      Remove them
                    </button>
                  </div>
                ) : null}

                <ul className="divide-y divide-outline/30">
                  {orderItems.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center gap-3 py-3"
                    >
                      <Image
                        src={getImagePath(item.product)}
                        alt={item.product.name}
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-title-md text-on-surface">
                          {item.product.name}
                        </p>
                        <p className="text-body-sm tabular-nums text-on-surface-muted">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 text-label-lg tabular-nums text-on-surface">
                        {naira.format(
                          (item.product.priceKobo * item.quantity) / 100,
                        )}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.product.name} quantity`}
                          onClick={() =>
                            setQuantity(item.productId, item.quantity - 1)
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-outline/60 text-lg transition-colors hover:bg-soft-pink hover:text-deep-pink"
                        >
                          <span aria-hidden="true">−</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Increase ${item.product.name} quantity`}
                          onClick={() =>
                            setQuantity(item.productId, item.quantity + 1)
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-outline/60 text-lg transition-colors hover:bg-soft-pink hover:text-deep-pink"
                        >
                          <span aria-hidden="true">+</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${item.product.name}`}
                          onClick={() => removeItem(item.productId)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-lg text-on-surface-muted transition-colors hover:bg-soft-pink hover:text-deep-pink"
                        >
                          <span aria-hidden="true">×</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-2 border-t border-outline/40 pt-4">
                  <div className="flex items-center justify-between text-body-md text-on-surface-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {naira.format(totalKobo / 100)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-outline/30 pt-2">
                    <span className="text-headline-sm text-on-surface">Total</span>
                    <span className="text-headline-md tabular-nums text-deep-pink">
                      {naira.format(totalKobo / 100)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    className="w-full sm:w-auto"
                    disabled={
                      loadingProducts ||
                      Boolean(loadError) ||
                      items.length === 0 ||
                      unavailableCount > 0
                    }
                    onClick={continueToDelivery}
                  >
                    Continue to Delivery
                    <ArrowRightIcon className="h-[18px] w-[18px]" />
                  </Button>
                </div>
              </>
            )}
          </motion.section>
        ) : null}

        {step === 2 ? (
          <motion.section
            key="delivery"
            aria-labelledby="delivery-title"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.26 }}
            className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between gap-3 border-b border-outline/30 pb-3">
              <h2 id="delivery-title" className="text-headline-sm text-on-surface">
                2. Delivery Details
              </h2>
              <span className="text-body-sm text-on-surface-muted">
                {customer.name ? "Name and phone pre-filled" : "For this order"}
              </span>
            </div>

            <form
              ref={deliveryFormRef}
              id="delivery-form"
              onSubmit={createPendingOrder}
              className="flex flex-col gap-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="delivery-name"
                  name="name"
                  label="Recipient Name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={delivery.name}
                  onChange={(event) =>
                    updateDelivery("name", event.currentTarget.value)
                  }
                />
                <Input
                  id="delivery-phone"
                  name="phone"
                  label="Phone Number"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  pattern="[0-9+\\-\\s]{7,20}"
                  required
                  minLength={7}
                  maxLength={20}
                  value={delivery.phone}
                  onChange={(event) =>
                    updateDelivery("phone", event.currentTarget.value)
                  }
                />
              </div>

              <Input
                id="delivery-address"
                name="addressLine1"
                label="Street Address"
                autoComplete="street-address"
                required
                maxLength={255}
                value={delivery.addressLine1}
                onChange={(event) =>
                  updateDelivery("addressLine1", event.currentTarget.value)
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="delivery-state"
                  name="state"
                  label="State"
                  autoComplete="address-level1"
                  required
                  maxLength={100}
                  value={delivery.state}
                  onChange={(event) =>
                    updateDelivery("state", event.currentTarget.value)
                  }
                />
                <Input
                  id="delivery-city"
                  name="city"
                  label="City"
                  autoComplete="address-level2"
                  required
                  maxLength={100}
                  value={delivery.city}
                  onChange={(event) =>
                    updateDelivery("city", event.currentTarget.value)
                  }
                />
              </div>

              <label
                htmlFor="delivery-notes"
                className="flex flex-col gap-1.5"
              >
                <span className="text-label-sm text-on-surface">
                  Delivery Notes <span className="text-on-surface-muted">(Optional)</span>
                </span>
                <textarea
                  id="delivery-notes"
                  name="notes"
                  rows={3}
                  maxLength={1000}
                  value={delivery.notes}
                  onChange={(event) =>
                    updateDelivery("notes", event.currentTarget.value)
                  }
                  placeholder="Landmark or directions for the driver"
                  className="w-full resize-y rounded-lg border border-outline bg-surface-card px-4 py-2.5 text-base text-on-surface placeholder:text-on-surface-muted/60 transition-colors focus:border-brand-pink focus:outline-none focus:ring-2 focus:ring-soft-pink"
                />
              </label>

              <div
                aria-live="polite"
                className="min-h-5 text-body-sm text-error"
              >
                {submitError}
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={pending}
                  onClick={() => setStep(1)}
                >
                  <span aria-hidden="true">←</span>
                  Back
                </Button>
                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={pending || orderItems.length !== items.length}
                >
                  {pending ? "Preparing order..." : "Continue to PayPal"}
                  <ArrowRightIcon className="h-[18px] w-[18px]" />
                </Button>
              </div>
            </form>
          </motion.section>
        ) : null}

        {step === 3 && order ? (
          <motion.section
            key="payment"
            aria-labelledby="payment-title"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.26 }}
            className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between gap-3 border-b border-outline/30 pb-3">
              <h2 id="payment-title" className="text-headline-sm text-on-surface">
                3. PayPal Account
              </h2>
              <span className="text-title-md tabular-nums text-deep-pink">
                {naira.format(order.totalKobo / 100)}
              </span>
            </div>

            {paypalNeedsSetup ? (
              <div
                role="status"
                className="rounded-lg border border-outline/50 bg-soft-pink/50 p-4 text-body-sm text-on-surface"
              >
                The bakery’s PayPal details are still being set up. Please
                confirm the account with Sweet Licks before sending payment.
              </div>
            ) : null}

            <p className="text-pretty text-body-md text-on-surface">
              Send your order total of{" "}
              <strong className="tabular-nums text-deep-pink">
                {naira.format(order.totalKobo / 100)}
              </strong>{" "}
              via PayPal to the account below. Include your order reference in
              the payment note so the bakery can match your transfer.
            </p>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-outline/40 bg-surface-tinted p-4 sm:grid-cols-2">
              <div>
                <span className="mb-1 block text-label-sm text-on-surface-muted">
                  PayPal Account
                </span>
                <span className="break-all text-title-md text-on-surface">
                  {PAYPAL_INFO.handle}
                </span>
              </div>
              <div>
                <span className="mb-1 block text-label-sm text-on-surface-muted">
                  Account Name
                </span>
                <span className="text-title-md text-on-surface">
                  {PAYPAL_INFO.name}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="mb-1 block text-label-sm text-on-surface-muted">
                  Order Reference Code
                </span>
                <span className="inline-flex rounded-lg bg-soft-pink px-3 py-1 font-mono text-mono-sm text-on-soft-pink">
                  {order.referenceCode}
                </span>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-outline/40 bg-surface-tinted p-3.5">
              <input
                type="checkbox"
                checked={paymentSent}
                onChange={(event) => setPaymentSent(event.currentTarget.checked)}
                className="mt-1 h-5 w-5 rounded border-outline text-primary focus:ring-soft-pink"
              />
              <span className="text-body-sm text-on-surface">
                I have sent{" "}
                <strong className="tabular-nums">
                  {naira.format(order.totalKobo / 100)}
                </strong>{" "}
                to <strong>{PAYPAL_INFO.handle}</strong> with reference code{" "}
                <strong className="font-mono">{order.referenceCode}</strong>.
              </span>
            </label>

            <p role="status" className="text-body-sm text-on-surface-muted">
              Your order stays pending until the bakery confirms your payment.
            </p>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
              <Button
                disabled={!paymentSent}
                className="w-full sm:w-auto"
                onClick={finishCheckout}
              >
                Place Order
                <span aria-hidden="true">✓</span>
              </Button>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
