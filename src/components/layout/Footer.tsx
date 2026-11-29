import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-outline/40 bg-surface px-6 py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr]">
        <div className="flex flex-col items-start gap-4">
          <Link
            href="/"
            aria-label="Sweet Licks Bakery home"
            className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            <Image
              src="/images/auth/logo.png"
              alt="Sweet Licks Bakery"
              width={800}
              height={291}
              className="h-14 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <p className="text-body-sm text-on-surface-muted">
            Sweet Licks Bakery
          </p>
        </div>

        <div className="max-w-md">
          <h2 className="text-label-lg text-on-surface">A little about us</h2>
          <p className="mt-3 text-body-sm leading-6 text-on-surface-muted">
            Freshly baked cakes, cupcakes, sweet tea and donuts, made for
            sharing and delivered to your door.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col items-start gap-3">
          <h2 className="text-label-lg text-on-surface">Quick links</h2>
          <Link
            href="/"
            className="min-h-11 py-2 text-body-sm text-on-surface-muted transition-colors hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            Home
          </Link>
          <Link
            href="/menu"
            className="min-h-11 py-2 text-body-sm text-on-surface-muted transition-colors hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            Menu
          </Link>
          <Link
            href="/orders"
            className="min-h-11 py-2 text-body-sm text-on-surface-muted transition-colors hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            Orders
          </Link>
          <Link
            href="/contact"
            className="min-h-11 py-2 text-body-sm text-on-surface-muted transition-colors hover:text-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink"
          >
            Contact Us
          </Link>
        </nav>
      </div>
    </footer>
  );
}
