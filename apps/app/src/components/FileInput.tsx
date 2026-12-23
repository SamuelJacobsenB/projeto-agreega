import type { InputHTMLAttributes, ReactNode } from "react";

type FileInputVariant = "default" | "outline" | "ghost";
type FileInputSize = "sm" | "md";

type Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "size"
> & {
  children: ReactNode;
  onFileChange: (file?: File) => void;
  variant?: FileInputVariant;
  size?: FileInputSize;
};

const variants: Record<FileInputVariant, string> = {
  default: "bg-primary text-primary-foreground hover:opacity-90",
  outline:
    "border border-border bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
  ghost: "text-primary hover:bg-primary/10",
};

const sizes: Record<FileInputSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
};

export function FileInput({
  children,
  onFileChange,
  variant = "default",
  size = "md",
  disabled,
  className,
  ...props
}: Props) {
  return (
    <label
      aria-disabled={disabled}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${variants[variant]} ${sizes[size]} ${disabled ? "pointer-events-none opacity-50" : ""} ${className ?? ""}`}
    >
      {children}
      <input
        {...props}
        type="file"
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          onFileChange(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </label>
  );
}
