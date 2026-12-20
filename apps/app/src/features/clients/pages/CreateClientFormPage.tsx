import { useState, type FormEvent } from "react";

import { BackButton, Button, Input, Loader, PageHeader } from "@/components";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { formatCnpj, formatPhone, onlyDigits } from "@/lib/formatters";
import { paths } from "@/routes/paths";
import type { ApiError } from "@/types";

import { useCreateClient } from "../hooks";
import type { ClientType, CreateClientDto } from "../types";

type ClientFields = {
  company: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
};

const initialForm: ClientFields = {
  company: "",
  cnpj: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
};

export function CreateClientFormPage() {
  const { notify } = useToast();
  const { createClient, isPending } = useCreateClient();

  const [type, setType] = useState<ClientType>("company");
  const [form, setForm] = useState<ClientFields>(initialForm);
  const [error, setError] = useState<ApiError | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const data: Omit<CreateClientDto, "client_type"> = {
      company_name: type === "company" ? form.company.trim() || null : null,
      cnpj: type === "company" ? onlyDigits(form.cnpj) || null : null,
      email: form.email.trim() || null,
      phone: onlyDigits(form.phone) || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim().toUpperCase() || null,
    };

    try {
      await createClient({
        ...data,
        client_type: type,
      });

      notify.success("Cliente cadastrado");
    } catch (error) {
      const err = getApiError(error);
      setError(err);
      notify.error(err.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6"
    >
      <BackButton to={paths.app.clients.main} />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Novo cliente"
          description="Os campos de empresa são obrigatórios para pessoa jurídica."
        />

        <div className="flex min-w-fit gap-1">
          <Button
            onClick={() => setType("individual")}
            variant={type === "individual" ? "default" : "outline"}
            type="button"
          >
            Pessoa física
          </Button>

          <Button
            onClick={() => setType("company")}
            variant={type === "company" ? "default" : "outline"}
            type="button"
          >
            Pessoa jurídica
          </Button>
        </div>
      </header>

      <div className="space-y-5">
        {type === "company" && (
          <>
            <Input
              label="Razão social"
              required
              placeholder="Nome da empresa"
              error={error?.fields?.company_name}
              value={form.company}
              onChange={(event) =>
                setForm({ ...form, company: event.target.value })
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="CNPJ"
                required
                placeholder="00.000.000/0000-00"
                error={error?.fields?.cnpj}
                value={formatCnpj(form.cnpj)}
                onChange={(event) =>
                  setForm({
                    ...form,
                    cnpj: onlyDigits(event.target.value).slice(0, 14),
                  })
                }
              />

              <Input
                label="Telefone"
                placeholder="(00) 00000-0000"
                error={error?.fields?.phone}
                value={formatPhone(form.phone)}
                onChange={(event) =>
                  setForm({
                    ...form,
                    phone: onlyDigits(event.target.value).slice(0, 11),
                  })
                }
              />
            </div>

            <Input
              label="E-mail"
              type="email"
              placeholder="cliente@exemplo.com"
              error={error?.fields?.email}
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
          </>
        )}

        {type === "individual" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="E-mail"
              type="email"
              placeholder="cliente@exemplo.com"
              error={error?.fields?.email}
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />

            <Input
              label="Telefone"
              placeholder="(00) 00000-0000"
              error={error?.fields?.phone}
              value={formatPhone(form.phone)}
              onChange={(event) =>
                setForm({
                  ...form,
                  phone: onlyDigits(event.target.value).slice(0, 11),
                })
              }
            />
          </div>
        )}

        <Input
          label="Endereço"
          placeholder="Endereço do cliente"
          error={error?.fields?.address}
          value={form.address}
          onChange={(event) =>
            setForm({ ...form, address: event.target.value })
          }
        />

        <div className="grid grid-cols-[minmax(0,1fr)_80px] gap-4 sm:grid-cols-[minmax(0,1fr)_100px]">
          <Input
            label="Cidade"
            placeholder="Cidade do cliente"
            error={error?.fields?.city}
            value={form.city}
            onChange={(event) => setForm({ ...form, city: event.target.value })}
          />

          <Input
            label="Estado"
            maxLength={2}
            placeholder="UF"
            error={error?.fields?.state}
            value={form.state}
            onChange={(event) =>
              setForm({
                ...form,
                state: event.target.value.toUpperCase(),
              })
            }
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-5">
        <Button
          type="submit"
          className="w-full sm:w-auto sm:min-w-48"
          disabled={isPending}
        >
          {isPending ? <Loader /> : "Cadastrar cliente"}
        </Button>
      </div>
    </form>
  );
}
