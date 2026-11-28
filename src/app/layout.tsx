import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { LoadingProvider } from "@/components/loading/LoadingProvider";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Sweet Licks",
    template: "%s | Sweet Licks",
  },
  description:
    "Freshly baked cakes, cupcakes, sweet tea and donuts, delivered to your door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <LoadingProvider>{children}</LoadingProvider>
      </body>
    </html>
  );
}
