import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";

import { Pencil } from "lucide-react";

import { BackButton, Button, Loader, PageHeader } from "@/components";
import { useToast } from "@/hooks";
import { LoadingPage } from "@/layouts";
import { getApiError } from "@/lib";
import { onlyDigits } from "@/lib/formatters";

import {
  AssociatedUsers,
  ClientFields,
  ClientInfo,
  type ClientFieldsValues,
} from "../components";
import { useClient, useUpdateClient } from "../hooks";
import type { Client, UpdateClientDto } from "../types";

function getInitialValues(client: Client): ClientFieldsValues {
  return {
    companyName: client.company_name ?? "",
    cnpj: client.cnpj ?? "",
    email: client.email ?? "",
    phone: client.phone ?? "",
    address: client.address ?? "",
    city: client.city ?? "",
    state: client.state ?? "",
  };
}

export function ClientDetailsPage() {
  const { clientId } = useParams<{ clientId: string }>();

  const { client, isLoading, error, refetch } = useClient(clientId ?? "");

  if (isLoading) return <LoadingPage />;

  if (error || !client) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-medium">
          Não foi possível carregar o cliente.
        </p>

        <Button
          className="mt-4"
          size="sm"
          variant="outline"
          onClick={() => void refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return <ClientDetails client={client} />;
}

function ClientDetails({ client }: { client: Client }) {
  const { notify } = useToast();

  const { updateClient, isPending } = useUpdateClient();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => getInitialValues(client));

  function handleChange(field: keyof ClientFieldsValues, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function cancelEditing() {
    setForm(getInitialValues(client));
    setEditing(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const isCompany = client.client_type === "company";

    const dto: UpdateClientDto = {
      company_name: isCompany ? form.companyName.trim() || null : null,
      cnpj: isCompany ? onlyDigits(form.cnpj) || null : null,
      email: form.email.trim() || null,
      phone: onlyDigits(form.phone) || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim().toUpperCase() || null,
    };

    try {
      await updateClient({ id: client.id, dto });

      setEditing(false);
      notify.success("Cliente atualizado com sucesso");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <BackButton to="/clientes" />

      <PageHeader
        title={client.company_name || client.user?.name || "Cliente"}
        description={
          client.client_type === "company" ? "Pessoa jurídica" : "Pessoa física"
        }
        actions={
          !editing && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing(true)}
            >
              <Pencil size={14} />
              Editar
            </Button>
          )
        }
      />

      <form onSubmit={handleSubmit}>
        <section className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold">Informações</h2>
          </div>

          {editing ? (
            <ClientFields
              clientType={client.client_type}
              form={form}
              onChange={handleChange}
            />
          ) : (
            <ClientInfo client={client} />
          )}

          {editing && (
            <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={cancelEditing}
                disabled={isPending}
              >
                Cancelar
              </Button>

              <Button type="submit" size="sm" disabled={isPending}>
                {isPending ? <Loader /> : "Salvar alterações"}
              </Button>
            </div>
          )}
        </section>
      </form>

      <AssociatedUsers clientId={client.id} />
    </div>
  );
}
