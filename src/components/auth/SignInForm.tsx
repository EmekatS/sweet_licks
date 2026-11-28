"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MailIcon } from "@/components/ui/icons";
import { getErrorMessage } from "@/lib/http";
import { getPostAuthPath } from "@/lib/redirects";
import { FormError } from "./FormError";

export function SignInForm() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          getErrorMessage(payload, "We could not sign you in. Please try again."),
        );
        return;
      }

      router.push(getPostAuthPath());
      router.refresh();
    } catch {
      setError(
        "We could not reach the bakery. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      aria-busy={pending}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-5"
    >
      <div>
        <h1 className="mb-1 text-headline-md text-on-surface">Welcome back</h1>
        <p className="text-body-sm text-on-surface-muted">
          Sign in to reorder favorites or check your delivery status.
        </p>
      </div>

      <Input
        id="email"
        name="email"
        label="Email"
        type="email"
        inputMode="email"
        required
        maxLength={255}
        autoComplete="email"
        placeholder="maya@sweetlicks.com"
        icon={<MailIcon />}
        disabled={pending}
      />

      <Input
        id="password"
        name="password"
        label="Password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="Enter your password"
        disabled={pending}
      />

      <FormError message={error} />

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in..." : "Sign In"}
      </Button>
    </motion.form>
  );
}
