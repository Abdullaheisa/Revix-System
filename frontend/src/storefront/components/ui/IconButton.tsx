import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  "aria-label": string;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({
  children,
  className = "",
  type = "button",
  ref,
  ...props
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[8px] border border-revix-border bg-revix-white text-revix-dark transition-colors duration-[180ms] ease-in-out hover:bg-revix-tint active:bg-revix-tint focus-visible:outline-3 focus-visible:outline-revix-primary focus-visible:-outline-offset-3 disabled:pointer-events-none disabled:bg-revix-border disabled:text-revix-disabled cursor-pointer ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
