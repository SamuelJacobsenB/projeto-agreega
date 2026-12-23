import { Loader } from "./Loader";

type LoadingFallbackProps = {
  title?: string;
  description?: string;
  fullPage?: boolean;
  compact?: boolean;
};

export function LoadingFallback({
  title = "Carregando...",
  description = "Estamos buscando os dados necessários.",
  fullPage = false,
  compact = false,
}: LoadingFallbackProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 text-center ${
        fullPage
          ? "min-h-dvh"
          : compact
            ? "min-h-40"
            : "min-h-64"
      }`}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
        <Loader />
      </div>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
