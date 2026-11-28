import type { ReactNode } from "react";

type IconProps = { className?: string };

function Icon({
  className = "h-4 w-4",
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 7.3 5.2a2 2 0 0 0 2.4 0L20.5 7" />
    </Icon>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </Icon>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Icon>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m15 18-6-6 6-6" />
    </Icon>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m9 18 6-6-6-6" />
    </Icon>
  );
}

export function BagIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7V5.5a3 3 0 0 1 6 0V7" />
    </Icon>
  );
}

export function ReceiptIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8v-17Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </Icon>
  );
}

export function LogoutIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 5H5v14h5" />
      <path d="M14 8l4 4-4 4M8 12h10" />
    </Icon>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </Icon>
  );
}

export function PersonIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20.5c0-4 3.4-6 7.5-6s7.5 2 7.5 6" />
    </Icon>
  );
}

export function CakeIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 20h16" />
      <path d="M5 20v-6.2c0-.6.3-1.1.8-1.4L12 8.2l6.2 4.2c.5.3.8.8.8 1.4V20" />
      <path d="M12 8.2V5.5" />
      <path d="M12 4.6a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z" />
      <path d="M8 20v-4M16 20v-4" />
    </Icon>
  );
}

export function IceCreamIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M8.5 10.5h7L12 20.5l-3.5-10Z" />
      <path d="M7.5 10.5a4.5 4.5 0 1 1 9 0" />
      <path d="M10 6.5c0-1 .8-1.8 1.8-1.8" />
    </Icon>
  );
}
