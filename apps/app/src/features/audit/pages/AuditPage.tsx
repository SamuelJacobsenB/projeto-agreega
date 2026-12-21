import { useState } from "react";

import { PageHeader } from "@/components";
import { useAuditLogs } from "../hooks";

import { AuditFilters, AuditList } from "../components";

export type AuditFiltersData = {
  entity: string;
  action: string;
  userId: string;
};

export function AuditPage() {
  const [filters, setFilters] = useState<AuditFiltersData>({
    entity: "",
    action: "",
    userId: "",
  });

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
    entity: filters.entity.trim() || undefined,
    limit: 100,
    ...cursor,
  });

  const entries = response?.data ?? [];

  const actions = [...new Set(entries.map((entry) => entry.action))];

  const filteredEntries = entries.filter(
    (entry) => !filters.action || entry.action === filters.action,
  );

  function loadOlderEntries() {
    const last = entries[entries.length - 1];

    setCursor({
      before_created_at: last.created_at,
      before_id: last.id,
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Auditoria"
        description="Histórico das ações realizadas na plataforma."
      />

      <AuditFilters
        filters={filters}
        actions={actions}
        onChange={(value) => {
          setFilters(value);
          setCursor(null);
        }}
      />

      <AuditList
        entries={filteredEntries}
        isLoading={isLoading}
        error={error}
        hasResponse={!!response?.data}
        onRetry={() => void refetch()}
        cursor={cursor}
        hasOlderEntries={entries.length === 100}
        onLoadOlder={loadOlderEntries}
        onLoadRecent={() => setCursor(null)}
      />
    </div>
  );
}
