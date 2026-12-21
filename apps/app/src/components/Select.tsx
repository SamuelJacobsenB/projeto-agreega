import { useId, type SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  hideLabel?: boolean;
  containerClassName?: string;
};

export function Select({
  label,
  error,
  hideLabel = false,
  containerClassName,
  required,
  id,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: Props) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={`w-full ${containerClassName ?? ""}`}>
      {label && (
        <label
          htmlFor={selectId}
          className={
            hideLabel
              ? "sr-only"
              : "mb-2 block text-sm font-medium text-foreground"
          }
        >
          {label}
          {required && <span className="ml-1 text-destructive">*</span>}
        </label>
      )}

      <select
        {...props}
        id={selectId}
        required={required}
        aria-invalid={!!error}
        aria-label={ariaLabel ?? label}
        className={`h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-destructive focus:ring-2 focus:ring-destructive/15"
            : "border-border focus:border-primary"
        } ${className ?? ""} `}
      >
        {children}
      </select>

      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
