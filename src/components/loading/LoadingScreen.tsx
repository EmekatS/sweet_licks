"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const messages = [
  "Glazing your pastries fresh…",
  "Swirling pink buttercream…",
  "Steeping chilled peach sweet tea…",
  "Packing your Sweet Licks box…",
];

export function LoadingScreen({ overlay = false }: { overlay?: boolean }) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % messages.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Sweet Licks"
      className={overlay
        ? "fixed inset-0 z-[100] flex items-center justify-center bg-background/95 px-6 py-12 backdrop-blur-sm"
        : "flex min-h-dvh items-center justify-center px-6 py-12"}
    >
      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-xl border border-outline/50 bg-surface-card p-8 text-center shadow-sm sm:p-10">
        <Image src="/images/auth/logo.png" alt="Sweet Licks Bakery" width={800} height={291} priority className="h-14 w-auto object-contain mix-blend-multiply" />

        <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-outline/40 bg-surface-tinted animate-donut-bob">
          <svg viewBox="0 0 160 160" className="h-32 w-32" role="img" aria-label="Pink glazed sprinkle donut">
            <g className="animate-donut-spin">
              <circle cx="80" cy="80" r="62" fill="#E8B074" stroke="#D19456" strokeWidth="3" />
              <path d="M80 21C96 21 108 26 118 34C128 42 136 56 138 71C140 86 135 103 124 116C113 129 98 137 82 138C65 139 48 131 37 119C26 107 20 91 22 74C24 57 32 42 44 33C55 24 67 21 80 21Z" fill="#EC4899" />
              <path d="M44 54C52 40 66 34 82 34" fill="none" stroke="#FBCFE8" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
              <circle cx="80" cy="80" r="22" fill="#FCEEE3" stroke="#D19456" strokeWidth="3" />
              <rect x="64" y="34" width="11" height="4.5" rx="2.25" fill="#FFFFFF" transform="rotate(-24 69 36)" />
              <rect x="97" y="39" width="11" height="4.5" rx="2.25" fill="#FDE68A" transform="rotate(32 102 41)" />
              <rect x="112" y="66" width="11" height="4.5" rx="2.25" fill="#BE185D" transform="rotate(75 117 68)" />
              <rect x="105" y="100" width="11" height="4.5" rx="2.25" fill="#FFFFFF" transform="rotate(-38 110 102)" />
              <rect x="76" y="116" width="11" height="4.5" rx="2.25" fill="#FDE68A" transform="rotate(14 81 118)" />
              <rect x="44" y="102" width="11" height="4.5" rx="2.25" fill="#BE185D" transform="rotate(48 49 104)" />
              <rect x="37" y="70" width="11" height="4.5" rx="2.25" fill="#FBCFE8" transform="rotate(-68 42 72)" />
              <rect x="46" y="45" width="10" height="4.5" rx="2.25" fill="#FDE68A" transform="rotate(20 51 47)" />
            </g>
          </svg>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="rounded-lg bg-soft-pink px-3 py-1 text-label-sm uppercase tracking-wider text-on-soft-pink">Fresh From The Kitchen</span>
          <h1 className="text-balance text-headline-md text-on-surface">{messages[messageIndex]}</h1>
          <p className="text-pretty text-body-md text-on-surface-muted">Just a moment while we warm up today&apos;s menu and sweet tea pitchers.</p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <div role="progressbar" aria-label="Loading Sweet Licks" aria-valuemin={0} aria-valuemax={100} aria-valuenow={72} className="h-3 w-full overflow-hidden rounded-lg border border-outline/40 bg-surface-tinted p-0.5">
            <div className="h-full w-full origin-left rounded-sm bg-primary animate-progress-sweep" />
          </div>
          <div aria-hidden="true" className="flex items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-pink animate-dot-1" />
            <span className="h-2 w-2 rounded-full bg-brand-pink animate-dot-2" />
            <span className="h-2 w-2 rounded-full bg-brand-pink animate-dot-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
