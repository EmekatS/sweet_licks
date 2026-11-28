import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { GetStarted } from "@/components/sections/GetStarted";
import { Hero } from "@/components/sections/Hero";
import { Offerings } from "@/components/sections/Offerings";
import { Testimonials } from "@/components/sections/Testimonials";

export const metadata: Metadata = {
  title: {
    absolute: "Sweet Licks — Freshly Baked Happiness, Delivered",
  },
  description:
    "Small-batch cakes, cupcakes, sweet tea and donuts, freshly baked and delivered to your door.",
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col gap-12">
        <Hero />
        <Offerings />
        <Testimonials />
        <GetStarted />
      </main>
      <Footer />
    </>
  );
}
