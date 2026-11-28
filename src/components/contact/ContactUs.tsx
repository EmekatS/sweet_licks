"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/icons";

const SUPPORT_EMAIL = "care@sweetlicks.com";

export function ContactUs({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    const form = event.currentTarget;
    if (!form.reportValidity()) {
      setError("Please complete your name, email and message.");
      return;
    }

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      topic: String(formData.get("topic") ?? ""),
      orderCode: String(formData.get("orderCode") ?? "").trim() || null,
      message: String(formData.get("message") ?? "").trim(),
      website: String(formData.get("website") ?? "").trim(),
    };

    setPending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "We could not send your message. Please try again.";
        setError(message);
        return;
      }

      setSuccess(true);
      form.reset();
    } catch {
      setError("We could not reach the bakery. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10 sm:py-12">
      <header className="flex flex-col gap-2 border-b border-outline/40 pb-8">
        <span className="w-fit rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
          Customer Care
        </span>
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">How can we help?</h1>
        <p className="max-w-2xl text-pretty text-body-md text-on-surface-muted">
          Have a question about an active delivery, allergen details or a custom celebration cake? Send the Sweet Licks team a note.
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm sm:p-8 lg:col-span-7"
        >
          <div>
            <h2 className="mb-1 text-headline-md text-on-surface">Send us a message</h2>
            <p className="text-body-sm text-on-surface-muted">Include your order code for questions about a recent delivery.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Your Name</span>
              <input name="name" autoComplete="name" required maxLength={100} defaultValue={defaultName} placeholder="Maya Lin" className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none placeholder:text-on-surface-muted/60 focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Email Address</span>
              <span className="relative flex items-center">
                <span className="pointer-events-none absolute left-3.5 text-on-surface-muted"><MailIcon className="h-[18px] w-[18px]" /></span>
                <input name="email" type="email" inputMode="email" autoComplete="email" required maxLength={255} defaultValue={defaultEmail} placeholder="maya@sweetlicks.com" className="w-full rounded-lg border border-outline bg-surface-card py-3 pl-10 pr-4 text-body-md text-on-surface outline-none placeholder:text-on-surface-muted/60 focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Topic</span>
              <select name="topic" required defaultValue="GENERAL" className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none focus:border-brand-pink focus:ring-2 focus:ring-soft-pink">
                <option value="GENERAL">General Inquiry</option>
                <option value="ORDER_ISSUE">Order Issue</option>
                <option value="DELIVERY_PROBLEM">Delivery Problem</option>
                <option value="FEEDBACK">Feedback &amp; Compliments</option>
                <option value="WHOLESALE">Wholesale/Bulk Orders</option>
                <option value="OTHER">Other</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Order Code (optional)</span>
              <input name="orderCode" placeholder="SL-4829" maxLength={20} className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none placeholder:text-on-surface-muted/60 focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-on-surface">How can we help?</span>
            <textarea name="message" rows={4} required maxLength={2000} placeholder="Tell us what happened or what you’re planning for your order..." className="w-full resize-y rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none placeholder:text-on-surface-muted/60 focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
          </label>

          <label className="sr-only" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>

          {error ? <p role="alert" className="rounded-lg bg-error-soft px-4 py-2.5 text-body-sm text-error">{error}</p> : null}
          {success ? <p role="status" className="rounded-lg bg-soft-pink px-4 py-3 text-label-sm text-deep-pink">Message received. The bakery team can read it in the admin dashboard.</p> : null}

          <div className="pt-1">
            <button type="submit" disabled={pending} className={buttonClassName("primary", "w-full sm:w-auto")}>
              {pending ? "Sending…" : "Send Message"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <article className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm">
            <h2 className="text-headline-sm text-on-surface">Bakery Support Desk</h2>
            <div className="flex flex-col gap-4">
              <div><span className="block text-label-sm text-on-surface">Support Hours</span><span className="text-body-sm text-on-surface-muted">Daily, 7:00 AM – 7:00 PM</span></div>
              <div><span className="block text-label-sm text-on-surface">Phone Line</span><a href="tel:+15125550148" className="text-body-sm text-on-surface-muted tabular-nums hover:text-deep-pink">(512) 555-0148</a></div>
              <div><span className="block text-label-sm text-on-surface">Email</span><a href={`mailto:${SUPPORT_EMAIL}`} className="text-body-sm text-on-surface-muted hover:text-deep-pink">{SUPPORT_EMAIL}</a></div>
              <div><span className="block text-label-sm text-on-surface">Austin Kitchen</span><span className="text-body-sm text-on-surface-muted">814 Peach Blossom Way, Austin, TX</span></div>
            </div>
          </article>

          <article className="flex flex-col gap-4 rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm">
            <h2 className="text-title-md text-on-surface">Quick Answers</h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1 rounded-lg bg-surface-tinted p-3.5"><span className="text-label-sm text-on-surface">Can I update my delivery address?</span><p className="text-body-sm text-on-surface-muted">While your order is Pending, include the order code and new delivery details when you contact us.</p></div>
              <div className="flex flex-col gap-1 rounded-lg bg-surface-tinted p-3.5"><span className="text-label-sm text-on-surface">Allergen and nut-free notes</span><p className="text-body-sm text-on-surface-muted">Our kitchen handles dairy, eggs, wheat and tree nuts. Ask for ingredient details before ordering.</p></div>
            </div>
            <Link href="/orders" className="text-label-sm text-deep-pink hover:underline">Check your order status →</Link>
          </article>
        </aside>
      </div>
    </main>
  );
}
