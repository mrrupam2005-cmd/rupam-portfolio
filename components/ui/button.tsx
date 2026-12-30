import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "accent-subtle";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      disabled,
      isLoading,
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      primary:
        "bg-[#FF762F] text-[#080808] font-semibold hover:bg-[#e6621f] active:bg-[#cc5418] shadow-[0_1px_2px_rgba(0,0,0,0.5)] border border-[#FF762F]",
      secondary:
        "bg-[#141414] text-white hover:bg-[#1a1a1a] hover:border-white/20 border border-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.5)]",
      outline:
        "bg-transparent text-white hover:bg-white/[0.05] border border-white/15 hover:border-white/30",
      ghost:
        "bg-transparent text-[#A1A1AA] hover:text-white hover:bg-white/[0.05] border border-transparent",
      "accent-subtle":
        "bg-[rgba(255,118,47,0.12)] text-[#FF762F] border border-[rgba(255,118,47,0.3)] hover:bg-[rgba(255,118,47,0.2)]",
    };

    const sizeStyles = {
      sm: "h-8 px-3 text-xs gap-1.5 rounded-md",
      md: "h-10 px-4 text-sm gap-2 rounded-lg",
      lg: "h-12 px-6 text-base gap-2.5 rounded-xl font-medium",
      icon: "h-10 w-10 p-0 rounded-lg justify-center",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-sans transition-all duration-200 select-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF762F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
          "active:scale-[0.98]",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
