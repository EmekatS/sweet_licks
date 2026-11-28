import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { OrderHistory } from "@/components/orders/OrderHistory";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getOrderHistory } from "@/lib/orders";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Order History",
  description: "See your Sweet Licks orders and their latest status.",
};

async function OrderHistoryContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?next=%2Forders");
  }

  const orders = await getOrderHistory(user.id);

  return <OrderHistory orders={orders} />;
}

function OrderHistoryFallback() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <p role="status" className="text-body-md text-on-surface-muted">
        Loading your orders…
      </p>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<OrderHistoryFallback />}>
        <OrderHistoryContent />
      </Suspense>
      <Footer />
    </>
  );
}
