import { Button, SearchBar } from "@/components";

import type { ClientType } from "../types";

type Props = {
  onChangeSearch: (query: string) => void;
  selectedTypeFilter: ClientType | null;
  onChangeTypeFilter: (type: ClientType | null) => void;
};

export function ClientFilters({
  onChangeSearch,
  selectedTypeFilter,
  onChangeTypeFilter,
}: Props) {
  return (
    <div className="flex w-full flex-wrap gap-3">
      <SearchBar
        placeholder="Pesquisar clientes"
        onChange={onChangeSearch}
        className="flex-1"
      />
      <div className="flex flex-wrap gap-1">
        <Button
          variant={selectedTypeFilter === "company" ? "default" : "outline"}
          onClick={() =>
            onChangeTypeFilter(
              selectedTypeFilter === "company" ? null : "company",
            )
          }
          className="h-10 rounded-none"
        >
          Pessoas Jurídicas
        </Button>
        <Button
          variant={selectedTypeFilter === "individual" ? "default" : "outline"}
          onClick={() =>
            onChangeTypeFilter(
              selectedTypeFilter === "individual" ? null : "individual",
            )
          }
          className="h-10 rounded-none"
        >
          Pessoas Físicas
        </Button>
      </div>
    </div>
  );
}
