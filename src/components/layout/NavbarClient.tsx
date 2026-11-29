"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CartButton } from "./CartButton";
import { CartDrawer } from "./CartDrawer";
import { PersonIcon } from "@/components/ui/icons";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/orders", label: "Orders" },
  { href: "/contact", label: "Contact Us" },
];

type NavbarClientProps = {
  isAuthenticated: boolean | null;
  isAdmin: boolean;
};

export function NavbarClient({
  isAuthenticated,
  isAdmin,
}: NavbarClientProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const primaryLinks = isAdmin
    ? [...links, { href: "/admin", label: "Admin" }]
    : links;

  function isActive(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function linkClassName(href: string) {
    return `min-h-11 py-2 text-label-lg transition-colors duration-200 hover:text-deep-pink ${
      isActive(href)
        ? "border-b-2 border-brand-pink text-deep-pink"
        : "text-on-surface"
    }`;
  }

  const accountHref =
    isAuthenticated === null
      ? undefined
      : isAuthenticated
        ? "/account"
        : "/sign-in";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-outline/40 bg-surface/95">
        <div className="mx-auto flex min-h-20 w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 px-6">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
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

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 md:flex"
          >
            {primaryLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={linkClassName(href)}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <CartButton />
            {accountHref ? (
              <Link
                href={accountHref}
                aria-label={
                  isAuthenticated ? "View account profile" : "Sign in"
                }
                aria-current={isActive("/account") ? "page" : undefined}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline/60 transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink ${
                  isActive("/account")
                    ? "border-brand-pink bg-soft-pink text-deep-pink"
                    : "bg-surface-card text-on-surface"
                }`}
              >
                <PersonIcon className="h-5 w-5" />
              </Link>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline/60 bg-surface-card text-on-surface"
              >
                <PersonIcon className="h-5 w-5" />
              </span>
            )}
            <button
              type="button"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-outline/60 bg-surface-card text-on-surface transition-colors hover:bg-soft-pink hover:text-deep-pink md:hidden"
            >
              <span aria-hidden="true" className="text-xl">
                {menuOpen ? "\u2715" : "\u2630"}
              </span>
            </button>
          </div>
          {menuOpen ? (
            <nav
              id="mobile-primary-navigation"
              aria-label="Mobile primary"
              className="flex w-full flex-col gap-1 border-t border-outline/30 py-2 md:hidden"
            >
              {primaryLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3 ${linkClassName(href)}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </header>
      <CartDrawer isAuthenticated={isAuthenticated} />
    </>
  );
}
