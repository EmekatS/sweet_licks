import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { Navbar } from "@/components/layout/Navbar";
import { getAvailableProducts } from "@/lib/products";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your Sweet Licks order and delivery details.",
};

async function CheckoutContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?next=%2Fcheckout");
  }
  const products = await getAvailableProducts();

  return (
    <CheckoutFlow
      initialProducts={products}
      customer={{
        name: user.name,
        phone: user.phone,
      }}
    />
  );
}

function CheckoutFallback() {
  return (
    <p
      role="status"
      className="mx-auto w-full max-w-3xl px-6 py-16 text-center text-body-md text-on-surface-muted"
    >
      Preparing your checkout{"\u2026"}
    </p>
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<CheckoutFallback />}>
          <CheckoutContent />
        </Suspense>
      </main>
    </div>
  );
}
