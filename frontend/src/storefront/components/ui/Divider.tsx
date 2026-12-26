import type { HTMLAttributes } from "react";

export type DividerProps = HTMLAttributes<HTMLHRElement>;

export function Divider({ className = "", ...props }: DividerProps) {
  return (
    <hr
      className={`h-px w-full border-0 bg-revix-border ${className}`.trim()}
      {...props}
    />
  );
}
