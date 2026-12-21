import { useId, type TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hideLabel?: boolean;
  containerClassName?: string;
};

export function Textarea({
  label,
  error,
  hideLabel = false,
  containerClassName,
  required,
  id,
  className,
  "aria-label": ariaLabel,
  ...props
}: Props) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className={`w-full ${containerClassName ?? ""}`}>
      {label && (
        <label
          htmlFor={textareaId}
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

      <textarea
        {...props}
        id={textareaId}
        required={required}
        aria-invalid={!!error}
        aria-label={ariaLabel ?? label}
        className={`w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground transition outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-destructive focus:ring-2 focus:ring-destructive/15"
            : "border-input focus:border-ring focus:ring-2 focus:ring-ring/15"
        } ${className ?? ""}`}
      />

      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
