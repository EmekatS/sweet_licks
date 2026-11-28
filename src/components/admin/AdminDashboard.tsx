"use client";

import { useState } from "react";
import type { AdminOrder, ContactSubmission } from "@/types";

const TOPIC_LABELS: Record<string, string> = {
  GENERAL: "General Inquiry",
  ORDER_ISSUE: "Order Issue",
  DELIVERY_PROBLEM: "Delivery Problem",
  FEEDBACK: "Feedback & Compliments",
  WHOLESALE: "Wholesale/Bulk Orders",
  OTHER: "Other",
};

const STATUS_STYLES: Record<AdminOrder["status"], string> = {
  PENDING: "bg-status-pending-bg text-status-pending-text",
  ACCEPTED: "bg-status-accepted-bg text-status-accepted-text",
  DISPATCHED: "bg-status-dispatched-bg text-status-dispatched-text",
  CANCELLED: "bg-status-cancelled-bg text-status-cancelled-text",
};

const STATUS_LABELS: Record<AdminOrder["status"], string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DISPATCHED: "Dispatched",
  CANCELLED: "Cancelled",
};

export function AdminDashboard({
  initialOrders,
  initialMessages,
}: {
  initialOrders: AdminOrder[];
  initialMessages: ContactSubmission[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [messages] = useState(initialMessages);
  const [activeTab, setActiveTab] = useState<"orders" | "messages">("orders");
  const [filter, setFilter] = useState<"All" | "PENDING" | "ACCEPTED" | "DISPATCHED" | "CANCELLED">("All");
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const filteredOrders = filter === "All" ? orders : orders.filter((order) => order.status === filter);
  const counts = {
    PENDING: orders.filter((order) => order.status === "PENDING").length,
    ACCEPTED: orders.filter((order) => order.status === "ACCEPTED").length,
    DISPATCHED: orders.filter((order) => order.status === "DISPATCHED").length,
  };

  async function updateStatus(orderId: string, status: "ACCEPTED" | "DISPATCHED" | "CANCELLED") {
    setError("");
    setUpdating(orderId);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "We could not update the order.";
        throw new Error(message);
      }

      if (typeof payload === "object" && payload !== null && "order" in payload && typeof payload.order === "object" && payload.order !== null) {
        const updated = payload.order as AdminOrder;
        setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
      } else {
        setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)));
      }
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "We could not update the order.");
    } finally {
      setUpdating("");
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Pending", counts.PENDING, "text-status-pending-text"],
          ["Accepted", counts.ACCEPTED, "text-status-accepted-text"],
          ["Dispatched", counts.DISPATCHED, "text-status-dispatched-text"],
          ["Total Orders", orders.length, "text-on-surface"],
        ].map(([label, count, color]) => (
          <article key={String(label)} className="flex items-center justify-between rounded-xl border border-outline/50 bg-surface-card px-4 py-3.5 shadow-sm">
            <span className="text-label-sm text-on-surface-muted">{String(label)}</span>
            <span className={`text-headline-sm tabular-nums ${String(color)}`}>{String(count)}</span>
          </article>
        ))}
      </div>

      <div role="tablist" aria-label="Admin dashboard sections" className="flex flex-wrap items-center gap-2 border-b border-outline/40 pb-4">
        {(["orders", "messages"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`min-h-11 rounded-lg px-4 py-2 text-label-lg ${activeTab === tab ? "bg-deep-pink text-on-primary" : "text-on-surface-muted hover:bg-soft-pink hover:text-deep-pink"}`}
          >
            {tab === "orders" ? "Orders" : `Messages (${messages.length})`}
          </button>
        ))}
      </div>

      {error ? <p role="alert" className="rounded-lg bg-error-soft px-4 py-3 text-body-sm text-error">{error}</p> : null}

      {activeTab === "orders" ? (
        <>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-headline-md text-on-surface">Order Queue</h1>
              <p className="text-body-sm text-on-surface-muted">Newest orders first. Verify PayPal reference codes before accepting.</p>
            </div>
            <div role="tablist" aria-label="Filter orders by status" className="flex flex-wrap gap-1.5 rounded-lg border border-outline/50 bg-surface-card p-1">
              {(["All", "PENDING", "ACCEPTED", "DISPATCHED", "CANCELLED"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={filter === status}
                  onClick={() => setFilter(status)}
                  className={`min-h-10 rounded-md px-3 py-1.5 text-label-sm ${filter === status ? "bg-deep-pink text-on-primary" : "text-on-surface-muted hover:text-on-surface"}`}
                >
                  {status === "All" ? "All" : STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto rounded-xl border border-outline/50 bg-surface-card shadow-sm">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline/50 bg-surface-tinted">
                  <th className="px-4 py-3 text-label-sm text-on-surface-muted">Customer</th>
                  <th className="px-4 py-3 text-label-sm text-on-surface-muted">Ref Code</th>
                  <th className="px-4 py-3 text-label-sm text-on-surface-muted">Total</th>
                  <th className="px-4 py-3 text-label-sm text-on-surface-muted">Status</th>
                  <th className="px-4 py-3 text-right text-label-sm text-on-surface-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/30">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-surface-tinted/50">
                    <td className="px-4 py-3 text-body-md">{order.customerName}</td>
                    <td className="px-4 py-3 font-mono text-body-sm text-deep-pink">{order.referenceCode}</td>
                    <td className="px-4 py-3 text-body-md tabular-nums">{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(order.totalKobo / 100)}</td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-lg px-2.5 py-1 text-label-sm ${STATUS_STYLES[order.status]}`}>{STATUS_LABELS[order.status]}</span></td>
                    <td className="px-4 py-3 text-right">
                      {order.status === "PENDING" ? (
                        <div className="inline-flex gap-2">
                          <button type="button" disabled={updating === order.id} onClick={() => updateStatus(order.id, "ACCEPTED")} className="min-h-9 rounded-md bg-primary px-3 py-1 text-label-sm text-on-primary hover:bg-brand-pink disabled:opacity-60">Accept</button>
                          <button type="button" disabled={updating === order.id} onClick={() => updateStatus(order.id, "CANCELLED")} className="min-h-9 rounded-md border border-outline/60 bg-surface px-3 py-1 text-label-sm text-on-surface-muted hover:text-error disabled:opacity-60">Cancel</button>
                        </div>
                      ) : order.status === "ACCEPTED" ? (
                        <button type="button" disabled={updating === order.id} onClick={() => updateStatus(order.id, "DISPATCHED")} className="min-h-9 rounded-md bg-deep-pink px-3 py-1 text-label-sm text-on-primary hover:bg-brand-pink disabled:opacity-60">Dispatch</button>
                      ) : <span className="text-body-sm text-on-surface-muted">No actions</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredOrders.length === 0 ? <p className="py-10 text-center text-body-md text-on-surface-muted">No orders match this status.</p> : null}
          </div>
        </>
      ) : (
        <section className="flex flex-col gap-4">
          <div><h1 className="text-headline-md text-on-surface">Contact Messages</h1><p className="text-body-sm text-on-surface-muted">Newest submissions first.</p></div>
          {messages.length === 0 ? <p className="rounded-xl border border-outline/50 bg-surface-card p-8 text-center text-body-md text-on-surface-muted">No messages yet.</p> : messages.map((message) => (
            <article key={message.id} className="rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm">
              <header className="flex flex-col justify-between gap-3 border-b border-outline/30 pb-4 sm:flex-row sm:items-start"><div><h2 className="text-title-md text-on-surface">{message.name}</h2><a href={`mailto:${message.email}`} className="text-body-sm text-deep-pink hover:underline">{message.email}</a></div><span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm text-on-soft-pink">{TOPIC_LABELS[message.topic] ?? message.topic}</span></header>
              {message.orderCode ? <p className="mt-4 text-body-sm text-on-surface-muted">Order code: <strong className="font-mono text-deep-pink">{message.orderCode}</strong></p> : null}
              <p className="mt-4 whitespace-pre-wrap text-body-md text-on-surface">{message.message}</p>
              <p className="mt-4 text-body-sm text-on-surface-muted">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(message.createdAt)}</p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
