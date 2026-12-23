import { ChevronDown, Eye, History } from "lucide-react";

import { Button, ErrorFallback, LoadingFallback } from "@/components";

import type { DocumentVersion } from "./types";

type Props = {
  versions: DocumentVersion[];
  latestVersion?: DocumentVersion;
  selectedVersion?: DocumentVersion;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onSelect: (versionId: string) => void;
  onOpen: (versionId: string) => void;
};

export function DocumentVersionHistory({
  versions,
  latestVersion,
  selectedVersion,
  isLoading,
  error,
  onRetry,
  onSelect,
  onOpen,
}: Props) {
  return (
    <details className="group/section overflow-hidden rounded-lg border border-border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 transition-colors hover:bg-muted/30 sm:px-4 [&::-webkit-details-marker]:hidden">
        <History
          size={17}
          className="shrink-0 text-muted-foreground"
          aria-hidden="true"
        />

        <span className="min-w-0 flex-1 text-sm font-medium">
          Histórico de versões
        </span>

        <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
          {versions.length}
        </span>

        <ChevronDown
          size={16}
          className="shrink-0 text-muted-foreground transition-transform group-open/section:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-2 border-t border-border bg-muted/10 p-3 sm:p-4">
        {isLoading ? (
          <LoadingFallback
            compact
            title="Carregando versões"
            description="Estamos buscando o histórico de versões."
          />
        ) : error ? (
          <ErrorFallback
            compact
            title="Não foi possível carregar as versões"
            description="Ocorreu um erro ao buscar o histórico de versões."
            onRetry={onRetry}
          />
        ) : versions.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhuma versão foi enviada.
          </p>
        ) : (
          versions.map((version) => {
            const isLatest = version.id === latestVersion?.id;
            const isSelected = version.id === selectedVersion?.id;

            return (
              <div
                key={version.id}
                className={`flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between ${
                  isSelected
                    ? "border-primary/30 bg-primary/5"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    Versão {version.version}
                  </span>

                  {isLatest && (
                    <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      Atual
                    </span>
                  )}

                  {isSelected && (
                    <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">
                      Selecionada
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onSelect(version.id)}
                  >
                    Ver comentários
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onOpen(version.id)}
                  >
                    <Eye size={14} aria-hidden="true" />
                    Abrir
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </details>
  );
}
