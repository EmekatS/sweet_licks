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

export function SignUpForm() {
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
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Those passwords do not match. Please try again.");
      return;
    }

    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          password,
        }),
      });

      const payload: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          getErrorMessage(
            payload,
            "We could not create your account. Please try again.",
          ),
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
        <h1 className="mb-1 text-headline-md text-on-surface">
          Create your account
        </h1>
        <p className="text-body-sm text-on-surface-muted">
          Join Sweet Licks to save favorites and check out faster.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="name"
          name="name"
          label="Full Name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          placeholder="Maya Lin"
          disabled={pending}
        />
        <Input
          id="phone"
          name="phone"
          label="Phone"
          type="tel"
          inputMode="tel"
          required
          pattern="[0-9+\-\s]{7,20}"
          autoComplete="tel"
          placeholder="(512) 555-0194"
          disabled={pending}
        />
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="password"
          name="password"
          label="Password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Min. 8 characters"
          disabled={pending}
        />
        <Input
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Re-enter password"
          disabled={pending}
        />
      </div>

      <FormError message={error} />

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Creating account..." : "Create Account"}
      </Button>
    </motion.form>
  );
}
