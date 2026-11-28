"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { PAYPAL_INFO } from "@/data/payment-info";
import type { OrderHistoryEntry } from "@/lib/orders";

type OrderHistoryProps = {
  orders: OrderHistoryEntry[];
};

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

const STATUS_LABELS: Record<OrderHistoryEntry["status"], string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DISPATCHED: "Dispatched",
  CANCELLED: "Cancelled",
};

const STATUS_STYLES: Record<OrderHistoryEntry["status"], string> = {
  PENDING: "bg-status-pending-bg text-status-pending-text",
  ACCEPTED: "bg-status-accepted-bg text-status-accepted-text",
  DISPATCHED: "bg-status-dispatched-bg text-status-dispatched-text",
  CANCELLED: "bg-status-cancelled-bg text-status-cancelled-text",
};

const orderDate = new Intl.DateTimeFormat("en-NG", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function getOrderSummary(order: OrderHistoryEntry) {
  return order.items
    .map((item) => `${item.quantity}x ${item.name}`)
    .join(", ");
}

function OrderDetail({ order }: { order: OrderHistoryEntry }) {
  const isPaymentConfigured =
    !PAYPAL_INFO.handle.includes("yourhandle") &&
    PAYPAL_INFO.name !== "Account Holder Name";

  return (
    <aside
      aria-live="polite"
      aria-labelledby="order-detail-heading"
      className="flex flex-col gap-5 rounded-xl border border-outline/40 bg-surface-card p-6 shadow-sm sm:p-8"
    >
      <header className="flex items-center justify-between gap-4 border-b border-outline/30 pb-4">
        <div className="min-w-0">
          <span className="text-label-sm text-on-surface-muted">Order Detail</span>
          <h2
            id="order-detail-heading"
            className="mt-1 break-all text-headline-md text-on-surface"
          >
            Order #{order.referenceCode}
          </h2>
        </div>
        <span
          className={`inline-flex min-h-8 shrink-0 items-center rounded-lg px-3 py-1 text-label-sm ${STATUS_STYLES[order.status]}`}
        >
          {STATUS_LABELS[order.status]}
        </span>
      </header>

      <section>
        <h3 className="mb-1 text-label-sm text-on-surface-muted">Items Ordered</h3>
        <ul className="divide-y divide-outline/30">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-2.5 text-body-md"
            >
              <span className="min-w-0">
                {item.quantity}x {item.name}
              </span>
              <span className="shrink-0 text-label-lg tabular-nums">
                {naira.format((item.unitPriceKobo * item.quantity) / 100)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-4 border-t border-outline/40 pt-3">
          <span className="text-title-md text-on-surface">Total</span>
          <span className="text-headline-sm tabular-nums text-deep-pink">
            {naira.format(order.totalKobo / 100)}
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-1 border-t border-outline/30 pt-4">
        <h3 className="text-label-sm text-on-surface-muted">Delivery Address</h3>
        <p className="text-body-md text-on-surface">
          {order.deliveryAddressLine1}, {order.deliveryCity},{" "}
          {order.deliveryState}
        </p>
        <p className="text-body-sm text-on-surface-muted">
          {order.deliveryName} · {order.deliveryPhone}
        </p>
        {order.deliveryNotes ? (
          <p className="text-body-sm text-on-surface-muted">
            Note: {order.deliveryNotes}
          </p>
        ) : null}
      </section>

      {order.status === "PENDING" ? (
        <section className="flex flex-col gap-2 rounded-xl border border-outline/40 bg-surface-tinted p-4">
          <h3 className="flex items-center gap-2 text-title-md text-deep-pink">
            <span aria-hidden="true">↗</span>
            Payment Instructions
          </h3>
          {isPaymentConfigured ? (
            <p className="text-body-sm text-on-surface">
              Send{" "}
              <strong className="tabular-nums">
                {naira.format(order.totalKobo / 100)}
              </strong>{" "}
              via PayPal to <strong>{PAYPAL_INFO.handle}</strong>
              {PAYPAL_INFO.name ? (
                <>
                  {" "}({PAYPAL_INFO.name})
                </>
              ) : null}{" "}
              and include reference code{" "}
              <strong className="break-all font-mono text-deep-pink">
                {order.referenceCode}
              </strong>{" "}
              in the payment note.
            </p>
          ) : (
            <p className="text-body-sm text-on-surface">
              This order is awaiting payment confirmation. Contact the bakery to
              confirm payment details and include reference code{" "}
              <strong className="break-all font-mono text-deep-pink">
                {order.referenceCode}
              </strong>{" "}
              with your payment.
            </p>
          )}
        </section>
      ) : null}
    </aside>
  );
}

export function OrderHistory({ orders }: OrderHistoryProps) {
  const [selectedId, setSelectedId] = useState(orders[0]?.id ?? "");
  const selectedOrder = orders.find((order) => order.id === selectedId);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-12">
      <header className="mb-8 flex flex-col items-start gap-2">
        <span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
          Order Tracking
        </span>
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
          Your Orders
        </h1>
        <p className="text-body-md text-on-surface-muted">
          Select an order to review its items, delivery details and payment status.
        </p>
      </header>

      {orders.length === 0 ? (
        <section className="rounded-xl border border-outline/50 bg-surface-card p-8 text-center shadow-sm">
          <h2 className="text-headline-sm text-on-surface">
            Your first order is waiting
          </h2>
          <p className="mt-2 text-body-md text-on-surface-muted">
            Orders you place will appear here with their reference codes and status.
          </p>
          <Link href="/menu" className={buttonClassName("primary", "mt-6")}>
            Browse the Menu
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <section
            aria-label="Order list"
            className="flex flex-col gap-4 lg:col-span-6"
          >
            {orders.map((order) => {
              const isSelected = order.id === selectedId;

              return (
                <button
                  key={order.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(order.id)}
                  className={`flex w-full flex-col gap-2.5 rounded-xl border bg-surface-card p-5 text-left text-on-surface shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink ${
                    isSelected
                      ? "border-brand-pink ring-2 ring-soft-pink"
                      : "border-outline/40"
                  }`}
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono text-body-sm text-deep-pink">
                        #{order.referenceCode}
                      </span>
                      <span className="text-body-sm text-on-surface-muted">
                        {orderDate.format(order.createdAt)}
                      </span>
                    </span>
                    <span
                      className={`inline-flex min-h-7 items-center rounded-lg px-3 py-1 text-label-sm ${STATUS_STYLES[order.status]}`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </span>
                  <span className="text-body-md text-pretty">
                    {getOrderSummary(order)}
                  </span>
                  <span className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-title-md tabular-nums">
                      {naira.format(order.totalKobo / 100)}
                    </span>
                    <span className="text-label-sm text-deep-pink">
                      {isSelected ? "Viewing details" : "View details"}{" "}
                      <span aria-hidden="true">›</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </section>

          {selectedOrder ? (
            <div className="lg:sticky lg:top-28 lg:col-span-6">
              <OrderDetail order={selectedOrder} />
            </div>
          ) : null}
        </div>
      )}
    </main>
  );
}
