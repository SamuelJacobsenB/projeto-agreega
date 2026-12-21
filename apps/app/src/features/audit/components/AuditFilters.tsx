import { Input, Select } from "@/components";

import type { AuditFiltersData } from "../types";

type Props = {
  filters: AuditFiltersData;
  actions: string[];
  onChange: (filters: AuditFiltersData) => void;
};

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll(".", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AuditFilters({ filters, actions, onChange }: Props) {
  return (
    <section className="grid gap-3 sm:grid-cols-2">
      <Input
        label="Pesquisar"
        placeholder="Buscar por entidade ou ID"
        value={filters.entity}
        onChange={(event) =>
          onChange({ ...filters, entity: event.target.value })
        }
      />

      <Select
        label="Ação"
        value={filters.action}
        onChange={(event) =>
          onChange({ ...filters, action: event.target.value })
        }
      >
        <option value="">Todas as ações</option>

        {actions.map((action) => (
          <option key={action} value={action}>
            {formatLabel(action)}
          </option>
        ))}
      </Select>
    </section>
  );
}
