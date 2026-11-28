import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccountProfile } from "@/components/account/AccountProfile";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getAccountSummary } from "@/lib/profile";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account & Profile",
  description: "Manage your Sweet Licks contact details and view your order count.",
};

async function AccountContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?next=%2Faccount");
  }

  const summary = await getAccountSummary(user.id);
  const memberSince = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(summary.memberSince);

  return (
    <AccountProfile
      user={user}
      memberSince={memberSince}
      orderCount={summary.orderCount}
    />
  );
}

function AccountFallback() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <p role="status" className="text-body-md text-on-surface-muted">
        Loading your account…
      </p>
    </main>
  );
}

export default function AccountPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<AccountFallback />}>
        <AccountContent />
      </Suspense>
      <Footer />
    </>
  );
}
