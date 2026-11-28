import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getContactSubmissions } from "@/lib/contact";
import { getAdminOrders } from "@/lib/orders";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }

  const [orders, messages] = await Promise.all([
    getAdminOrders(),
    getContactSubmissions(),
  ]);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-outline/50 bg-surface/95">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <span className="text-headline-sm text-deep-pink">Sweet Licks</span>
            <span className="rounded-md bg-soft-pink px-2.5 py-1 text-label-sm text-on-soft-pink">Admin</span>
          </div>
          <Link href="/" className="inline-flex min-h-11 items-center text-label-sm text-on-surface-muted hover:text-deep-pink">
            View Storefront
          </Link>
        </div>
      </header>
      <AdminDashboard initialOrders={orders} initialMessages={messages} />
    </>
  );
}
