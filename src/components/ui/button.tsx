import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "gold" | "teal" | "outline" | "outline-light";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors duration-200 whitespace-nowrap";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-teal-deep hover:bg-gold-bright",
  teal: "bg-teal text-white hover:bg-teal-soft",
  outline: "border border-teal/80 text-teal hover:bg-teal hover:text-white",
  "outline-light": "border border-white/70 text-white hover:bg-white hover:text-teal",
};

export function buttonClass(variant: Variant = "gold", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function ButtonLink({ variant = "gold", className, icon, trailingIcon, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {icon}
      {children}
      {trailingIcon}
    </Link>
  );
}
