import type { Metadata } from "next";
import { ContactUs } from "@/components/contact/ContactUs";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Customer Care",
  description: "Contact the Sweet Licks bakery team for order, delivery and allergen questions.",
};

export default async function ContactPage() {
  const user = await getCurrentUser();

  return (
    <>
      <Navbar />
      <ContactUs defaultName={user?.name ?? ""} defaultEmail={user?.email ?? ""} />
      <Footer />
    </>
  );
}
