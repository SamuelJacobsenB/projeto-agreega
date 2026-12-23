import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  size?: "default" | "sm";
  className?: string;
};

export function PageHeader({
  title,
  description,
  actions,
  size = "default",
  className = "",
}: Props) {
  return (
    <header
      className={`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        <h1
          className={`font-semibold tracking-tight ${
            size === "sm" ? "text-xl" : "text-3xl"
          }`}
        >
          {title}
        </h1>

        {description && (
          <p
            className={`text-sm text-muted-foreground ${size === "sm" ? "mt-1" : "mt-2"}`}
          >
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
