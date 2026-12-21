import { Button, Loader } from "@/components";

import type { AuditLog } from "../types";
import { AuditEntryCard } from "./AuditEntryCard";

type Props = {
  entries: AuditLog[];
  isLoading: boolean;
  error: unknown;
  hasResponse: boolean;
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
  hasResponse,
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
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          <Loader />
        </div>
      ) : error || !hasResponse ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-medium">
            Não foi possível carregar os registros.
          </p>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={onRetry}
          >
            Tentar novamente
          </Button>
        </div>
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
