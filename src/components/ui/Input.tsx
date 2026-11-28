import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  icon?: ReactNode;
};

export function Input({
  id,
  label,
  icon,
  className = "",
  ...props
}: InputProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="text-label-sm text-on-surface">{label}</span>
      <span className="relative flex items-center">
        {icon ? (
          <span
            className="pointer-events-none absolute left-3.5 flex text-on-surface-muted [&>svg]:h-[18px] [&>svg]:w-[18px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <input
          id={id}
          className={`w-full rounded-lg border border-outline bg-surface-card px-4 py-2.5 text-base text-on-surface transition-colors duration-200 placeholder:text-on-surface-muted/60 focus:border-brand-pink focus:ring-2 focus:ring-soft-pink focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-error aria-invalid:ring-error/20 ${
            icon ? "pl-10" : ""
          } ${className}`}
          {...props}
        />
      </span>
    </label>
  );
}
