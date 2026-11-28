import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { AuthIllustration } from "./AuthIllustration";
import { NextAwareLink } from "./NextAwareLink";

type AuthShellProps = {
  mode: "signup" | "signin";
  children: ReactNode;
};

const tabBaseClassName =
  "flex-1 rounded-md px-4 py-2.5 text-center text-label-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink";

const tabActiveClassName = "bg-deep-pink text-on-primary";
const tabInactiveClassName = "text-on-surface hover:text-deep-pink";

const subtleLinkClassName =
  "text-body-sm text-on-surface-muted transition-colors duration-200 hover:text-deep-pink";

export function AuthShell({ mode, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-outline/40 bg-surface/95">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between gap-4 px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            <Image
              src="/images/auth/logo.png"
              alt="Sweet Licks Bakery"
              width={800}
              height={291}
              priority
              className="h-14 w-auto object-contain mix-blend-multiply"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-label-lg text-on-surface-muted transition-colors duration-200 hover:text-deep-pink"
          >
            <ArrowLeftIcon className="h-[18px] w-[18px]" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <section className="hidden flex-col items-center gap-5 text-center lg:col-span-5 lg:flex">
            <span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">
              Sweet Licks Member
            </span>

            <div className="w-full overflow-hidden rounded-xl border border-outline/50 bg-surface-card p-4 shadow-sm">
              <AuthIllustration />
            </div>

            <p className="max-w-sm text-pretty text-body-md text-on-surface-muted">
              Save your favorite treats and check out in a few taps whenever a
              craving hits.
            </p>
          </section>

          <div className="mx-auto w-full max-w-xl rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm sm:p-8 lg:col-span-7">
            <nav
              aria-label="Authentication"
              className="mb-8 flex items-center gap-2 rounded-lg border border-outline/30 bg-surface-tinted p-1.5"
            >
              <NextAwareLink
                href="/sign-up"
                active={mode === "signup"}
                className={`${tabBaseClassName} ${
                  mode === "signup" ? tabActiveClassName : tabInactiveClassName
                }`}
              >
                Sign Up
              </NextAwareLink>
              <NextAwareLink
                href="/sign-in"
                active={mode === "signin"}
                className={`${tabBaseClassName} ${
                  mode === "signin" ? tabActiveClassName : tabInactiveClassName
                }`}
              >
                Sign In
              </NextAwareLink>
            </nav>

            {children}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-outline/30 pt-4">
              <Link href="/contact" className={subtleLinkClassName}>
                Need help? <span className="underline">Contact Us</span>
              </Link>
              <Link href="/admin" className={subtleLinkClassName}>
                Bakery staff? <span className="underline">Admin Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
