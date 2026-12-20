import { useState } from "react";

import { Button, Input } from "@/components";
import { useAuditLogs } from "../hooks";

export function AuditPage() {
  const [entity, setEntity] = useState("");
  const [filter, setFilter] = useState("");
  const [cursor, setCursor] = useState<{
    before_created_at: string;
    before_id: string;
  } | null>(null);
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useAuditLogs({
    entity: filter || undefined,
    limit: 100,
    ...cursor,
  });
  const entries = response?.data ?? [];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Segurança
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Auditoria</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Histórico das ações registradas no sistema.
        </p>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setFilter(entity.trim());
          setCursor(null);
        }}
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row"
      >
        <Input
          label="Filtrar por entidade"
          placeholder="Ex.: project, user, document"
          value={entity}
          onChange={(event) => setEntity(event.target.value)}
        />
        <div className="flex items-end gap-2">
          <Button type="submit">Filtrar</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setEntity("");
              setFilter("");
              setCursor(null);
            }}
          >
            Limpar
          </Button>
        </div>
      </form>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando registros...</p>
      ) : error || !response?.data ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="font-medium">
            Não foi possível carregar os registros de auditoria.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => void refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      ) : entries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Nenhum registro encontrado.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3">Data</th>
                <th className="px-5 py-3">Ação</th>
                <th className="px-5 py-3">Entidade</th>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Usuário</th>
                <th className="px-5 py-3">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-5 py-4 font-medium">{entry.action}</td>
                  <td className="px-5 py-4">{entry.entity}</td>
                  <td
                    className="max-w-40 truncate px-5 py-4 font-mono text-xs text-muted-foreground"
                    title={entry.entity_id}
                  >
                    {entry.entity_id}
                  </td>
                  <td
                    className="max-w-40 truncate px-5 py-4 font-mono text-xs text-muted-foreground"
                    title={entry.user_id ?? ""}
                  >
                    {entry.user_id ?? "Sistema"}
                  </td>
                  <td className="max-w-64 px-5 py-4">
                    <pre className="overflow-hidden text-xs whitespace-pre-wrap text-muted-foreground">
                      {JSON.stringify(entry.metadata, null, 2)}
                    </pre>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between border-t border-border p-4">
            {cursor ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setCursor(null)}
              >
                Registros mais recentes
              </Button>
            ) : (
              <span />
            )}
            {entries.length === 100 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const last = entries[entries.length - 1];
                  setCursor({
                    before_created_at: last.created_at,
                    before_id: last.id,
                  });
                }}
              >
                Registros mais antigos
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
