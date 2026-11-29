"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClassName } from "@/components/ui/Button";
import {
  BagIcon,
  LogoutIcon,
  ReceiptIcon,
} from "@/components/ui/icons";
import type { AuthUser } from "@/types";

type AccountProfileProps = {
  user: AuthUser;
  memberSince: string;
  orderCount: number;
};

async function responseError(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();

    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AccountProfile({
  user,
  memberSince,
  orderCount,
}: AccountProfileProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });

      if (!response.ok) {
        setError(
          await responseError(
            response,
            "We could not save your profile. Please try again.",
          ),
        );
        return;
      }

      setSaved(true);
    } catch {
      setError("We could not reach the bakery. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setError("");
    setSigningOut(true);

    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST" });

      if (!response.ok) {
        throw new Error("Sign out failed.");
      }
      router.replace("/sign-in");
      router.replace("/sign-in");
    } catch {
      setError("We could not sign you out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10 sm:py-12">
      <section className="flex flex-col justify-between gap-6 border-b border-outline/40 pb-8 md:flex-row md:items-end">
        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
            Sweet Licks Member
          </span>
          <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">
            Account &amp; Profile
          </h1>
          <p className="max-w-xl text-body-md text-on-surface-muted">
            Keep your contact details up to date and find your latest bakery orders.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className={buttonClassName("secondary", "shrink-0")}
        >
          <LogoutIcon className="h-5 w-5" />
          {signingOut ? "Signing out…" : "Sign Out"}
        </button>
      </section>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-error/30 bg-error-soft px-4 py-3 text-body-sm text-error"
        >
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <aside className="flex flex-col gap-6 lg:col-span-4">
          <article className="flex flex-col gap-5 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface-card shadow-sm">
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-outline/40 bg-soft-pink text-headline-md text-deep-pink"
              >
                {getInitials(name)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-headline-sm text-on-surface">
                  {name}
                </h2>
                <p className="break-all text-body-sm text-on-surface-muted">
                  {user.email}
                </p>
              </div>
            </div>

            <dl className="flex flex-col gap-3 border-t border-outline/30 pt-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-body-sm text-on-surface-muted">Member since</dt>
                <dd className="text-right text-label-sm text-on-surface">
                  {memberSince}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-body-sm text-on-surface-muted">Past orders</dt>
                <dd className="text-label-sm text-deep-pink">
                  {orderCount} {orderCount === 1 ? "order" : "orders"}
                </dd>
              </div>
            </dl>
          </article>

          <article className="flex flex-col gap-3 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface-card shadow-sm">
            <h2 className="mb-1 text-title-md text-on-surface">
              Quick Shortcuts
            </h2>
            <Link
              href="/orders"
              className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-surface-tinted p-3 transition-colors hover:bg-soft-pink/60"
            >
              <span className="flex items-center gap-3 text-label-lg text-on-surface">
                <ReceiptIcon className="h-5 w-5 text-deep-pink" />
                Order History
              </span>
              <span aria-hidden="true" className="text-on-surface-muted">
                →
              </span>
            </Link>
            <Link
              href="/menu"
              className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-surface-tinted p-3 transition-colors hover:bg-soft-pink/60"
            >
              <span className="flex items-center gap-3 text-label-lg text-on-surface">
                <BagIcon className="h-5 w-5 text-deep-pink" />
                Browse the Menu
              </span>
              <span aria-hidden="true" className="text-on-surface-muted">
                →
              </span>
            </Link>
          </article>
        </aside>

        <form
          onSubmit={handleSave}
          className="flex flex-col gap-6 rounded-xl border border-outline/50 bg-surface-card p-6 text-on-surface-card shadow-sm sm:p-8 lg:col-span-8"
        >
          <div className="border-b border-outline/30 pb-4">
            <h2 className="text-headline-md text-on-surface">
              Personal Details
            </h2>
            <p className="mt-1 text-body-sm text-on-surface-muted">
              Update the name and phone number used for your orders.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Full Name</span>
              <input
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none transition focus:border-brand-pink focus:ring-2 focus:ring-soft-pink"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface">Phone Number</span>
              <input
                autoComplete="tel"
                type="tel"
                inputMode="tel"
                required
                minLength={7}
                maxLength={20}
                pattern="[0-9+ -]{7,20}"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none transition focus:border-brand-pink focus:ring-2 focus:ring-soft-pink"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-sm text-on-surface">Email Address</span>
            <input
              type="email"
              value={user.email}
              readOnly
              aria-describedby="email-note"
              className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-tinted px-4 py-3 text-body-md text-on-surface"
            />
            <span id="email-note" className="text-body-sm text-on-surface-muted">
              Your email is used to sign in and cannot be changed here.
            </span>
          </label>

          {saved ? (
            <p
              role="status"
              className="rounded-lg bg-soft-pink px-4 py-3 text-label-sm text-deep-pink"
            >
              Personal details saved.
            </p>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className={buttonClassName("primary")}
            >
              {saving ? "Saving…" : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
