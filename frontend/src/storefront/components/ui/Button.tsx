import type {
  ButtonHTMLAttributes,
  ComponentProps,
  ReactNode,
  Ref,
} from "react";
import { Link } from "@storefront/i18n/navigation";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  isLoading?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-revix-primary text-revix-white border border-revix-primary shadow-xs hover:bg-revix-primary-hover hover:border-revix-primary-hover hover:shadow-md hover:shadow-revix-primary/20 active:bg-revix-primary-pressed active:border-revix-primary-pressed disabled:bg-revix-border disabled:border-revix-border disabled:text-revix-disabled disabled:shadow-none disabled:transform-none",
  secondary:
    "bg-revix-white text-revix-primary border border-revix-border shadow-xs hover:bg-revix-tint hover:border-revix-primary/40 hover:shadow-sm active:bg-revix-tint disabled:bg-revix-border disabled:border-revix-border disabled:text-revix-disabled disabled:shadow-none disabled:transform-none",
  outline:
    "bg-transparent text-slate-700 border border-slate-300 shadow-2xs hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:transform-none",
  tertiary:
    "bg-transparent text-revix-primary border border-transparent hover:bg-revix-tint active:bg-revix-tint disabled:bg-revix-border disabled:text-revix-disabled disabled:transform-none",
};

const baseClasses =
  "relative inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-[14px] font-semibold leading-[1.4] transition-all duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-3 focus-visible:outline-revix-primary focus-visible:-outline-offset-3 disabled:pointer-events-none disabled:cursor-not-allowed cursor-pointer select-none";

export function Button({
  variant = "primary",
  fullWidth = false,
  isLoading = false,
  className = "",
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidth ? "w-full" : ""
      } ${className}`.trim()}
      {...props}
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin -ms-1 me-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

export function ButtonLink({
  variant = "primary",
  fullWidth = false,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidth ? "w-full" : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </Link>
  );
}

export default Button;
