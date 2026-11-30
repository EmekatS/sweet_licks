"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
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
  const reduceMotion = useReducedMotion() ?? false;
  const primaryLinks = isAdmin
    ? [...links, { href: "/admin", label: "Admin" }]
    : links;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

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
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-outline/60 bg-surface-card text-on-surface shadow-sm transition-colors hover:bg-soft-pink hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink md:hidden"
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-5 flex-col items-center justify-center gap-[5px]"
              >
                <motion.span
                  animate={
                    menuOpen
                      ? { y: 7, rotate: 45 }
                      : { y: 0, rotate: 0 }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-0.5 w-5 rounded-full bg-current"
                />
                <motion.span
                  animate={{
                    opacity: menuOpen ? 0 : 1,
                    scaleX: menuOpen ? 0.6 : 1,
                  }}
                  transition={{ duration: reduceMotion ? 0 : 0.14 }}
                  className="h-0.5 w-5 rounded-full bg-current"
                />
                <motion.span
                  animate={
                    menuOpen
                      ? { y: -7, rotate: -45 }
                      : { y: 0, rotate: 0 }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-0.5 w-5 rounded-full bg-current"
                />
              </span>
            </button>
          </div>
          <AnimatePresence initial={false}>
            {menuOpen ? (
              <motion.nav
                id="mobile-primary-navigation"
                aria-label="Mobile primary"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { height: 0, opacity: 0, y: -8 }
                }
                animate={{ height: "auto", opacity: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { height: 0, opacity: 0, y: -6 }
                }
                transition={{
                  duration: reduceMotion ? 0.12 : 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full overflow-hidden md:hidden"
              >
                <div className="mt-2 flex flex-col gap-1 rounded-2xl border border-outline/40 bg-surface-card p-2 shadow-lg">
                  {primaryLinks.map(({ href, label }) => (
                    <Link
                      key={href}
                      href={href}
                      aria-current={isActive(href) ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-12 items-center rounded-xl px-4 text-label-lg transition-colors duration-200 hover:bg-soft-pink hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink ${
                        isActive(href)
                          ? "bg-soft-pink text-deep-pink"
                          : "text-on-surface"
                      }`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </div>
      </header>
      <CartDrawer isAuthenticated={isAuthenticated} />
    </>
  );
}
