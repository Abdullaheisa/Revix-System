import type { HTMLAttributes, ReactNode } from "react";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

export function Badge({ children, className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[8px] bg-revix-tint px-3 py-2 text-[14px] font-semibold leading-[1.55] text-revix-primary ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}
