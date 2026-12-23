import { Button, ErrorFallback, LoadingFallback } from "@/components";

import type { AuditLog } from "../types";
import { AuditEntryCard } from "./AuditEntryCard";

type Props = {
  entries: AuditLog[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  cursor: {
    before_created_at: string;
    before_id: string;
  } | null;
  hasOlderEntries: boolean;
  onLoadOlder: () => void;
  onLoadRecent: () => void;
};

export function AuditList({
  entries,
  isLoading,
  error,
  onRetry,
  cursor,
  hasOlderEntries,
  onLoadOlder,
  onLoadRecent,
}: Props) {
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold">Registros</h2>

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando registros"
          description="Estamos buscando o histórico de ações."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar os registros"
          description="Ocorreu um erro ao buscar o histórico de ações."
          onRetry={onRetry}
        />
      ) : entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nenhum registro encontrado.
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
          {entries.map((entry) => (
            <AuditEntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}

      {!isLoading && !error && entries.length > 0 && (
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
          {cursor ? (
            <Button type="button" variant="outline" onClick={onLoadRecent}>
              Registros mais recentes
            </Button>
          ) : (
            <span />
          )}

          {hasOlderEntries && (
            <Button type="button" variant="outline" onClick={onLoadOlder}>
              Registros mais antigos
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
