import { useState } from "react";
import { Link } from "react-router-dom";

import { Button, Input } from "@/components";
import { useClients } from "@/features/clients/hooks";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { paths } from "@/routes/paths";
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from "../hooks";
import type { CreateProjectDto, Project, ProjectStatus } from "../types";

const statusLabels: Record<ProjectStatus, string> = {
  planning: "Planejamento",
  in_progress: "Em andamento",
  paused: "Pausado",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/15";

export function ProjectsPage() {
  const { session } = useAuth();
  const { data: response, isLoading, error, refetch } = useProjects();
  const isStaff = !!session?.user && session.user.role !== "client";
  const [editing, setEditing] = useState<Project | null>(null);

  if (isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Carregando projetos...</p>
    );
  }

  if (error || !response?.data) {
    return (
      <PageError
        message="Não foi possível carregar os projetos."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Área de projetos
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Projetos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Acompanhe os projetos, as etapas e as atividades em um só lugar.
          </p>
        </div>
      </header>

      {isStaff && (
        <ProjectForm
          key={editing?.id ?? "new"}
          editing={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => setEditing(null)}
        />
      )}

      {response.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <h2 className="font-semibold">Nenhum projeto por aqui</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Os projetos disponíveis para sua conta aparecerão nesta página.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {response.data.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isStaff={isStaff}
              onEdit={() => setEditing(project)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectForm({
  editing,
  onCancel,
  onSaved,
}: {
  editing: Project | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { data: clientsResponse } = useClients();
  const { notify } = useToast();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const [name, setName] = useState(editing?.name ?? "");
  const [clientId, setClientId] = useState(editing?.client_id ?? "");
  const [projectType, setProjectType] = useState<
    CreateProjectDto["project_type"]
  >(editing?.project_type ?? "architecture");
  const [status, setStatus] = useState<ProjectStatus>(
    editing?.status ?? "planning",
  );
  const [city, setCity] = useState(editing?.city ?? "");
  const [state, setState] = useState(editing?.state ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [address, setAddress] = useState(editing?.address ?? "");
  const [startDate, setStartDate] = useState(editing?.start_date ?? "");
  const [estimatedEndDate, setEstimatedEndDate] = useState(
    editing?.estimated_end_date ?? "",
  );
  const clients = clientsResponse?.data ?? [];
  const isPending = createProject.isPending || updateProject.isPending;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = {
      name: name.trim(),
      description: description.trim() || null,
      project_type: projectType,
      status,
      city: city.trim(),
      state: state.trim(),
      address: address.trim() || null,
      start_date: startDate || null,
      estimated_end_date: estimatedEndDate || null,
    };

    try {
      if (editing) {
        await updateProject.mutateAsync({ id: editing.id, dto: values });
      } else {
        if (!clientId) {
          notify.error("Selecione um cliente para o projeto.");
          return;
        }
        await createProject.mutateAsync({ ...values, client_id: clientId });
      }
      notify.success(editing ? "Projeto atualizado." : "Projeto criado.");
      onSaved();
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 className="font-semibold">
        {editing ? "Editar projeto" : "Criar projeto"}
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {!editing && (
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Cliente *</span>
            <select
              required
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              className={inputClass}
            >
              <option value="">Selecione um cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.company_name || client.email || client.id}
                </option>
              ))}
            </select>
          </label>
        )}
        <Input
          label="Nome do projeto"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Tipo</span>
          <select
            value={projectType}
            onChange={(event) =>
              setProjectType(
                event.target.value as CreateProjectDto["project_type"],
              )
            }
            className={inputClass}
          >
            <option value="architecture">Arquitetura</option>
            <option value="engineering">Engenharia</option>
            <option value="architecture_and_engineering">
              Arquitetura e engenharia
            </option>
            <option value="consulting">Consultoria</option>
            <option value="other">Outro</option>
          </select>
        </label>
        <Input
          label="Cidade"
          required
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
        <Input
          label="Estado"
          required
          value={state}
          onChange={(event) => setState(event.target.value)}
        />
        <Input
          label="Endereço"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
        <Input
          label="Data de início"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        <Input
          label="Previsão de conclusão"
          type="date"
          value={estimatedEndDate}
          onChange={(event) => setEstimatedEndDate(event.target.value)}
        />
        <label className="block">
          <span className="mb-2 block text-sm font-medium">Status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as ProjectStatus)}
            className={inputClass}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2 xl:col-span-3">
          <span className="mb-2 block text-sm font-medium">Descrição</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={4000}
            className={`${inputClass} resize-y`}
          />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Salvando..."
            : editing
              ? "Salvar alterações"
              : "Criar projeto"}
        </Button>
        {editing && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

function ProjectCard({
  project,
  isStaff,
  onEdit,
}: {
  project: Project;
  isStaff: boolean;
  onEdit: () => void;
}) {
  const { notify } = useToast();
  const deleteProject = useDeleteProject();

  async function removeProject() {
    if (!window.confirm(`Excluir o projeto "${project.name}"?`)) return;
    try {
      await deleteProject.mutateAsync(project.id);
      notify.success("Projeto excluído.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {statusLabels[project.status]}
        </span>
        {isStaff && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="text-xs font-medium text-primary hover:underline"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => void removeProject()}
              disabled={deleteProject.isPending}
              className="text-xs font-medium text-destructive hover:underline"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
      <h2 className="mt-4 text-lg font-semibold">{project.name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {project.city}, {project.state}
      </p>
      {project.description && (
        <p className="mt-4 line-clamp-3 text-sm text-muted-foreground">
          {project.description}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-4 pt-6">
        <span className="text-xs text-muted-foreground">
          {project.estimated_end_date
            ? `Previsão: ${new Date(`${project.estimated_end_date}T00:00:00`).toLocaleDateString("pt-BR")}`
            : "Sem data prevista"}
        </span>
        <Link
          to={paths.app.project.replace(":projectId", project.id)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          Ver projeto →
        </Link>
      </div>
    </article>
  );
}

function PageError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center">
      <p className="font-medium">{message}</p>
      <Button
        type="button"
        variant="outline"
        className="mt-4"
        onClick={onRetry}
      >
        Tentar novamente
      </Button>
    </div>
  );
}
