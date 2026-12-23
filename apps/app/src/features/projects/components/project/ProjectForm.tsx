import { useState, type FormEvent } from "react";

import { Button, Input, Loader, Select, Textarea } from "@/components";
import { useClients } from "@/features/clients";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { useCreateProject, useUpdateProject } from "../../hooks";
import type { Project, ProjectStatus, ProjectType } from "../../types";
import { projectStatusLabels } from "../../utils";

type ProjectFormProps = {
  editing: Project | null;
  onCancel?: () => void;
  onSaved: () => void;
  variant?: "card" | "page";
};

type FormData = {
  name: string;
  clientId: string;
  projectType: ProjectType;
  status: ProjectStatus;
  city: string;
  state: string;
  description: string;
  address: string;
  startDate: string;
  estimatedEndDate: string;
};

export function ProjectForm({
  editing,
  onCancel,
  onSaved,
  variant = "card",
}: ProjectFormProps) {
  const { notify } = useToast();
  const { clients } = useClients();

  const { createProject, isPending: isCreateProjectPending } =
    useCreateProject();

  const { updateProject, isPending: isUpdateProjectPending } =
    useUpdateProject();

  const [form, setForm] = useState<FormData>({
    name: editing?.name ?? "",
    clientId: editing?.client_id ?? "",
    projectType: editing?.project_type ?? "architecture",
    status: editing?.status ?? "planning",
    city: editing?.city ?? "",
    state: editing?.state ?? "",
    description: editing?.description ?? "",
    address: editing?.address ?? "",
    startDate: editing?.start_date ?? "",
    estimatedEndDate: editing?.estimated_end_date ?? "",
  });

  const isPending = isCreateProjectPending || isUpdateProjectPending;

  function setField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editing && !form.clientId) {
      notify.error("Selecione um cliente para o projeto.");
      return;
    }

    const values = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      project_type: form.projectType,
      status: form.status,
      city: form.city.trim(),
      state: form.state.trim(),
      address: form.address.trim() || null,
      start_date: form.startDate || null,
      estimated_end_date: form.estimatedEndDate || null,
    };

    try {
      if (editing) {
        await updateProject({
          id: editing.id,
          dto: values,
        });
      } else {
        await createProject({
          ...values,
          client_id: form.clientId,
        });
      }

      notify.success(editing ? "Projeto atualizado." : "Projeto criado.");

      onSaved();
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        variant === "page"
          ? "space-y-5"
          : "rounded-2xl border border-border bg-card p-5 sm:p-6"
      }
    >
      {variant === "card" && (
        <h2 className="text-lg font-semibold">
          {editing ? "Informações" : "Criar projeto"}
        </h2>
      )}

      <div
        className={
          variant === "page"
            ? "grid gap-4 sm:grid-cols-2"
            : "mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        }
      >
        {!editing && (
          <Select
            label="Cliente"
            required
            value={form.clientId}
            onChange={(event) => setField("clientId", event.target.value)}
          >
            <option value="">Selecione um cliente</option>

            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.company_name || client.email || client.id}
              </option>
            ))}
          </Select>
        )}

        <Input
          label="Nome do projeto"
          placeholder="Nome do projeto"
          required
          value={form.name}
          onChange={(event) => setField("name", event.target.value)}
        />

        <Select
          label="Tipo"
          value={form.projectType}
          onChange={(event) =>
            setField("projectType", event.target.value as ProjectType)
          }
        >
          <option value="architecture">Arquitetura</option>
          <option value="engineering">Engenharia</option>
          <option value="architecture_and_engineering">
            Arquitetura e engenharia
          </option>
          <option value="consulting">Consultoria</option>
          <option value="other">Outro</option>
        </Select>

        <Input
          label="Cidade"
          placeholder="Nome da cidade"
          required
          value={form.city}
          onChange={(event) => setField("city", event.target.value)}
        />

        <Input
          label="Estado"
          placeholder="UF"
          required
          value={form.state}
          onChange={(event) => setField("state", event.target.value)}
        />

        <Input
          label="Endereço"
          placeholder="Endereço do projeto"
          value={form.address}
          onChange={(event) => setField("address", event.target.value)}
        />

        <Input
          label="Data de início"
          type="date"
          value={form.startDate}
          onChange={(event) => setField("startDate", event.target.value)}
        />

        <Input
          label="Previsão de conclusão"
          type="date"
          value={form.estimatedEndDate}
          onChange={(event) => setField("estimatedEndDate", event.target.value)}
        />

        <Select
          label="Status"
          value={form.status}
          onChange={(event) =>
            setField("status", event.target.value as ProjectStatus)
          }
        >
          {Object.entries(projectStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>

        <Textarea
          label="Descrição"
          placeholder="Descrição do projeto"
          containerClassName={
            variant === "page" ? "sm:col-span-2" : "sm:col-span-2 xl:col-span-3"
          }
          value={form.description}
          onChange={(event) => setField("description", event.target.value)}
          rows={4}
          maxLength={4000}
        />
      </div>

      <div
        className={
          variant === "page"
            ? "flex justify-end gap-3 border-t border-border pt-5"
            : "mt-5 flex flex-wrap gap-3"
        }
      >
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader />
          ) : editing ? (
            "Salvar alterações"
          ) : (
            "Cadastrar projeto"
          )}
        </Button>

        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
