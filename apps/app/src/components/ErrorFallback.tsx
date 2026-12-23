import { AlertTriangle } from "lucide-react";

import { Button } from "./Button";

type ErrorFallbackProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
  retryText?: string;
  compact?: boolean;
};

export function ErrorFallback({
  title = "Não foi possível carregar os dados",
  description = "Ocorreu um erro ao buscar as informações. Verifique sua conexão e tente novamente.",
  onRetry,
  retryText = "Tentar novamente",
  compact = false,
}: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 text-center ${
        compact ? "min-h-40 py-6" : "min-h-64 py-10"
      }`}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle size={22} aria-hidden="true" />
      </div>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-5"
        onClick={onRetry}
      >
        {retryText}
      </Button>
    </div>
  );
}
