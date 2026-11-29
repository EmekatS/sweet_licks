"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClassName } from "@/components/ui/Button";

export function AdminLoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!event.currentTarget.reportValidity()) {
      setError("Please enter a valid staff email and password.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    setPending(true);

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        setError(
          typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Invalid email or password.",
        );
        return;
      }

      if (typeof payload !== "object" || payload === null || !("user" in payload) || typeof payload.user !== "object" || payload.user === null || !("role" in payload.user) || payload.user.role !== "ADMIN") {
        await fetch("/api/auth/sign-out", { method: "POST" });
        setError("This account does not have staff access.");
        return;
      }
      router.replace("/admin");
      router.replace("/admin");
    } catch {
      setError("We could not reach the bakery. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1.5">
        <span className="w-fit rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">Bakery Staff Only</span>
        <h1 className="mt-1 text-headline-md text-on-surface">Admin Portal Sign In</h1>
        <p className="text-body-sm text-on-surface-muted">Sign in with your Sweet Licks staff credentials to manage incoming pastry orders.</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-label-sm text-on-surface">Email Address</span>
        <input name="email" type="email" required inputMode="email" autoComplete="username" placeholder="admin@sweetlicks.com" className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 text-body-md text-on-surface outline-none focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-label-sm text-on-surface">Password</span>
        <span className="relative flex items-center">
          <input name="password" type={showPassword ? "text" : "password"} required minLength={8} autoComplete="current-password" placeholder="Enter staff password" className="w-full rounded-lg border border-outline bg-surface-card px-4 py-3 pr-12 text-body-md text-on-surface outline-none focus:border-brand-pink focus:ring-2 focus:ring-soft-pink" />
          <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 min-h-8 min-w-8 rounded-md text-on-surface-muted hover:text-deep-pink">{showPassword ? "Hide" : "Show"}</button>
        </span>
      </label>

      <div className="flex items-center justify-between gap-4">
        <label className="inline-flex items-center gap-2"><input type="checkbox" defaultChecked className="rounded border-outline text-primary focus:ring-soft-pink" /><span className="text-body-sm text-on-surface-muted">Keep kitchen terminal signed in</span></label>
        <button type="button" onClick={() => setResetNotice((value) => !value)} className="shrink-0 text-label-sm text-deep-pink hover:underline">Reset access?</button>
      </div>

      {resetNotice ? <p role="status" className="rounded-lg bg-soft-pink/70 px-4 py-2.5 text-body-sm text-on-soft-pink">Contact the bakery manager to reset your staff portal password.</p> : null}
      {error ? <p role="alert" className="rounded-lg bg-error-soft px-4 py-2.5 text-body-sm text-error">{error}</p> : null}

      <button type="submit" disabled={pending} className={buttonClassName("primary", "w-full")}>{pending ? "Signing in…" : "Sign In to Dashboard"}</button>

      <div className="flex items-center justify-between gap-3 border-t border-outline/30 pt-4">
        <Link href="/sign-in" className="text-body-sm text-on-surface-muted hover:text-deep-pink">Customer account? <span className="underline">Sign in here</span></Link>
        <Link href="/contact" className="text-body-sm text-on-surface-muted hover:text-deep-pink">Support</Link>
      </div>
    </form>
  );
}
