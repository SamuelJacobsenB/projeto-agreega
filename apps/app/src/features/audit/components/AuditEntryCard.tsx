import type { AuditLog } from "../types";

type Props = {
  entry: AuditLog;
};

function formatDate(date: string) {
  return new Date(date).toLocaleString("pt-BR");
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll(".", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AuditEntryCard({ entry }: Props) {
  const hasMetadata =
    typeof entry.metadata === "object" &&
    entry.metadata !== null &&
    Object.keys(entry.metadata).length > 0;

  return (
    <article className="w-full rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            {formatLabel(entry.action)}
          </span>

          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            {formatLabel(entry.entity)}
          </span>
        </div>

        <time className="text-xs text-muted-foreground">
          {formatDate(entry.created_at)}
        </time>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span>
          Entidade:{" "}
          <span className="font-mono text-foreground">{entry.entity_id}</span>
        </span>

        <span>
          Usuário:{" "}
          <span className="font-mono text-foreground">
            {entry.user_id ?? "Sistema"}
          </span>
        </span>
      </div>

      {hasMetadata && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium text-muted-foreground">
            Detalhes
          </p>

          <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs wrap-break-word whitespace-pre-wrap">
            {JSON.stringify(entry.metadata, null, 2)}
          </pre>
        </div>
      )}
    </article>
  );
}
