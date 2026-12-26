import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { RevixIcon } from "./RevixIcons";

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  rightElement?: ReactNode;
}

export function FormInput({
  label,
  helperText,
  error,
  rightElement,
  id,
  className = "",
  ...props
}: FormInputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;
  const hasError = Boolean(error);

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <label
        htmlFor={fieldId}
        className="text-[14px] font-semibold leading-[1.4] text-revix-dark"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={fieldId}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : helperText ? helperId : undefined
          }
          className={`h-[48px] w-full rounded-[8px] border px-4 py-3 text-[16px] leading-[1.5] text-revix-dark placeholder:text-revix-secondary transition-colors duration-[180ms] ease-in-out focus:bg-revix-white focus:outline-none disabled:cursor-not-allowed disabled:bg-revix-surface disabled:text-revix-disabled ${
            rightElement ? "pe-12" : ""
          } ${
            hasError
              ? "border-revix-error bg-revix-white focus:ring-2 focus:ring-revix-error"
              : "border-revix-border bg-revix-white hover:bg-revix-tint focus:border-revix-primary focus:ring-2 focus:ring-revix-primary"
          }`}
          {...props}
        />
        {rightElement && (
          <div className="absolute end-3 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>
      {hasError ? (
        <p id={errorId} className="revix-body-sm text-revix-error" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="revix-caption text-revix-secondary">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormSelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  placeholder?: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

export function FormSelect({
  label,
  placeholder,
  options,
  helperText,
  error,
  id,
  className = "",
  value,
  ...props
}: FormSelectProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;
  const hasError = Boolean(error);
  const isPlaceholderSelected = !value || value === "";

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <label
        htmlFor={fieldId}
        className="text-[14px] font-semibold leading-[1.4] text-revix-dark"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={fieldId}
          value={value}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : helperText ? helperId : undefined
          }
          className={`h-[48px] w-full appearance-none rounded-[8px] border ps-4 pe-10 py-3 text-[16px] leading-[1.5] transition-colors duration-[180ms] ease-in-out focus:bg-revix-white focus:outline-none disabled:cursor-not-allowed disabled:bg-revix-surface disabled:text-revix-disabled ${
            isPlaceholderSelected
              ? "text-revix-secondary"
              : "text-revix-dark"
          } ${
            hasError
              ? "border-revix-error bg-revix-white focus:ring-2 focus:ring-revix-error"
              : "border-revix-border bg-revix-white hover:bg-revix-tint focus:border-revix-primary focus:ring-2 focus:ring-revix-primary"
          }`}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="text-revix-dark">
              {opt.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-revix-dark">
          <RevixIcon
            name="chevron-down"
            size={16}
            className="text-revix-dark"
          />
        </span>
      </div>
      {hasError ? (
        <p id={errorId} className="revix-body-sm text-revix-error" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="revix-caption text-revix-secondary">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface FormTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export function FormTextarea({
  label,
  helperText,
  error,
  id,
  className = "",
  ...props
}: FormTextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;
  const hasError = Boolean(error);

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <label
        htmlFor={fieldId}
        className="text-[14px] font-semibold leading-[1.4] text-revix-dark"
      >
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={hasError}
        aria-describedby={
          hasError ? errorId : helperText ? helperId : undefined
        }
        className={`min-h-[112px] w-full resize-y rounded-[8px] border p-4 text-[16px] leading-[1.55] text-revix-dark placeholder:text-revix-secondary transition-colors duration-[180ms] ease-in-out focus:bg-revix-white focus:outline-none disabled:cursor-not-allowed disabled:bg-revix-surface disabled:text-revix-disabled ${
          hasError
            ? "border-revix-error bg-revix-white focus:ring-2 focus:ring-revix-error"
            : "border-revix-border bg-revix-white hover:bg-revix-tint focus:border-revix-primary focus:ring-2 focus:ring-revix-primary"
        }`}
        {...props}
      />
      {hasError ? (
        <p id={errorId} className="revix-body-sm text-revix-error" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="revix-caption text-revix-secondary">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
