import { useId, type InputHTMLAttributes } from "react";
import { RevixIcon } from "./RevixIcons";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export function Checkbox({
  label,
  description,
  id,
  className = "",
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <label
      htmlFor={fieldId}
      className={`group inline-flex min-h-[24px] cursor-pointer items-start gap-3 select-none ${
        props.disabled ? "cursor-not-allowed opacity-70" : ""
      } ${className}`.trim()}
    >
      <span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <input
          id={fieldId}
          type="checkbox"
          className="peer sr-only"
          {...props}
        />
        <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-revix-border bg-revix-white transition-colors duration-[180ms] peer-checked:border-revix-primary peer-checked:bg-revix-primary peer-focus-visible:outline-3 peer-focus-visible:outline-revix-primary peer-disabled:border-revix-border peer-disabled:bg-revix-surface">
          <RevixIcon
            name="check"
            size={12}
            className="text-revix-white opacity-0 transition-opacity duration-[180ms] peer-checked:opacity-100"
          />
        </span>
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[16px] leading-[1.4] text-revix-dark">
          {label}
        </span>
        {description ? (
          <span className="revix-body-sm text-revix-secondary">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function Radio({ label, id, className = "", ...props }: RadioProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <label
      htmlFor={fieldId}
      className={`inline-flex min-h-[48px] cursor-pointer items-center gap-3 select-none ${
        props.disabled ? "cursor-not-allowed" : ""
      } ${className}`.trim()}
    >
      <span className="relative inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[8px]">
        <input
          id={fieldId}
          type="radio"
          className="peer sr-only"
          {...props}
        />
        <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-revix-primary bg-revix-white transition-colors duration-[180ms] peer-focus-visible:outline-3 peer-focus-visible:outline-revix-primary peer-focus-visible:outline-offset-4 peer-disabled:border-revix-border peer-disabled:bg-revix-surface">
          <span className="h-2.5 w-2.5 rounded-full bg-revix-primary opacity-0 transition-opacity duration-[180ms] peer-checked:opacity-100 peer-disabled:bg-revix-disabled" />
        </span>
      </span>
      <span
        className={`revix-body-sm ${
          props.disabled ? "text-revix-disabled" : "text-revix-dark"
        }`}
      >
        {label}
      </span>
    </label>
  );
}
