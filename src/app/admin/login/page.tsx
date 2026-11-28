import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: "Sign in to the Sweet Licks bakery staff portal.",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-outline/40 bg-surface-card">
        <div className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Sweet Licks home" className="inline-flex rounded-lg">
              <Image src="/images/auth/logo.png" alt="Sweet Licks Bakery" width={800} height={291} priority className="h-12 w-auto object-contain mix-blend-multiply" />
            </Link>
            <span className="rounded-md bg-soft-pink px-2.5 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">Admin Portal</span>
          </div>
          <Link href="/" className="inline-flex min-h-11 items-center text-label-sm text-on-surface-muted hover:text-deep-pink">
            Back to Storefront
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-xl border border-outline/50 bg-surface-card p-6 shadow-sm sm:p-8">
          <AdminLoginForm />
        </div>
      </main>
    </div>
  );
}
