import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button, EmptyState, PageHeader } from "@/components";
import { LoadingPage } from "@/layouts";

import { ClientCard, ClientFilters } from "../components";
import { useClients } from "../hooks";
import type { ClientType } from "../types";

export function ClientsPage() {
  const navigate = useNavigate();

  const { clients, isLoading, error, refetch } = useClients();

  const [search, setSearch] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] =
    useState<ClientType | null>(null);

  const normalizedSearch = search.trim().toLocaleLowerCase();

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.client_type === "company"
        ? client.company_name?.toLocaleLowerCase().includes(normalizedSearch)
        : client.user?.name.toLocaleLowerCase().includes(normalizedSearch);

    const matchesType =
      selectedTypeFilter === null || client.client_type === selectedTypeFilter;

    return matchesSearch && matchesType;
  });

  if (isLoading) {
    return <LoadingPage />;
  }

  if (error) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Não foi possível carregar os clientes.</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Verifique sua conexão e tente novamente.
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => void refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        title="Clientes"
        description="Gerencie seus clientes e suas informações."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => navigate("/clientes/novo")}
          >
            + Novo cliente
          </Button>
        }
      />

      <section className="space-y-4">
        {clients.length === 0 ? (
          <EmptyState
            title="Nenhum cliente cadastrado."
            description="Comece adicionando seu primeiro cliente para visualizar suas informações."
          />
        ) : (
          <>
            {filteredClients.length === 0 ? (
              <EmptyState
                title="Nenhum cliente encontrado."
                description="Tente alterar os termos da pesquisa ou os filtros selecionados."
              />
            ) : (
              <>
                <ClientFilters
                  onChangeSearch={setSearch}
                  selectedTypeFilter={selectedTypeFilter}
                  onChangeTypeFilter={setSelectedTypeFilter}
                />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                  {filteredClients.map((client) => (
                    <ClientCard
                      key={client.id}
                      client={client}
                      onView={() => navigate(`/clientes/${client.id}`)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
