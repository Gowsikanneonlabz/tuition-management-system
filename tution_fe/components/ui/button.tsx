import { cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  asChild?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  default: "bg-gradient-to-r from-blue-600 via-cyan-500 to-sky-400 text-white shadow-[0_14px_36px_rgba(37,99,235,0.25)] hover:shadow-[0_18px_42px_rgba(37,99,235,0.3)]",
  secondary: "border border-sky-100 bg-sky-50 text-blue-700 hover:border-sky-200 hover:bg-sky-100",
  outline: "border border-slate-200/90 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100/80",
  destructive: "bg-rose-500 text-white shadow-[0_14px_36px_rgba(244,63,94,0.22)] hover:bg-rose-600",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({ className, variant = "default", size = "md", icon, children, asChild, ...props }: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold tracking-tight transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 disabled:pointer-events-none disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );

  if (asChild && isValidElement(children)) {
    return cloneElement(children as ReactElement<{ className?: string }>, {
      className: cn((children as ReactElement<{ className?: string }>).props.className, classes),
      ...props,
    });
  }

  return (
    <button className={classes} {...props}>
      {icon}
      {children}
    </button>
  );
}