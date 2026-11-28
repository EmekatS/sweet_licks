import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "outline";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const baseClassName =
  "inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-label-lg shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-pink focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100";

const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-deep-pink text-on-primary hover:bg-brand-pink",
  secondary:
    "border border-outline bg-surface-card text-on-surface hover:border-deep-pink hover:text-deep-pink",
  outline:
    "bg-surface-card text-deep-pink ring-2 ring-inset ring-brand-pink hover:bg-surface",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  extra = "",
): string {
  return `${baseClassName} ${variantClassNames[variant]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClassName(variant, className)} {...props} />
  );
}
