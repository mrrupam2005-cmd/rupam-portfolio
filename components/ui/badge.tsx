import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "accent" | "outline" | "subtle";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    default:
      "bg-[#1c1c1e] text-[#A1A1AA] border border-white/10 hover:border-white/20",
    accent:
      "bg-[rgba(255,118,47,0.12)] text-[#FF762F] border border-[rgba(255,118,47,0.3)]",
    outline:
      "bg-transparent text-[#A1A1AA] border border-white/10 hover:text-white",
    subtle:
      "bg-[#101010] text-[#71717A] border border-white/5",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px] tracking-wider",
    md: "px-2.5 py-1 text-xs tracking-wider",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center font-mono font-semibold uppercase rounded-md transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
