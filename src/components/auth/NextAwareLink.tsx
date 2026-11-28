"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

type NextAwareLinkProps = {
  href: string;
  className?: string;
  active?: boolean;
  children: ReactNode;
};

export function NextAwareLink({
  href,
  className,
  active = false,
  children,
}: NextAwareLinkProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");

    if (!next) {
      return;
    }

    event.preventDefault();
    const separator = href.includes("?") ? "&" : "?";
    router.push(`${href}${separator}next=${encodeURIComponent(next)}`);
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={className}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
