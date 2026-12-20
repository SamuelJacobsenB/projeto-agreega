import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";

import { Button, Input } from "@/components";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";
import {
  useCreateDocument,
  useDeleteDocument,
  useStageDocuments,
} from "@/features/documents/hooks";
import type { DocumentType } from "@/features/documents/types";
import {
  useCreateDocumentApproval,
  useDocumentApprovals,
  useReviewDocumentApproval,
} from "@/features/document-approvals/hooks";
import type { ApprovalStatus } from "@/features/document-approvals/types";
import {
  useCreateDocumentVersion,
  useDocumentVersions,
} from "@/features/document-versions/hooks";
import { documentVersionService } from "@/features/document-versions/document-version.service";
import {
  useCreateDocumentComment,
  useDeleteDocumentComment,
  useDocumentComments,
} from "@/features/document-comments/hooks";
import {
  useCreateProjectImage,
  useDeleteProjectImage,
  useProjectImages,
  useReorderProjectImages,
} from "@/features/project-images/hooks";
import { projectImageService } from "@/features/project-images/project-image.service";
import type { ProjectImage } from "@/features/project-images/types";
import {
  useCreatePayment,
  useProjectPayments,
  useUpdatePayment,
} from "@/features/payments/hooks";
import type { PaymentStatus } from "@/features/payments/types";
import {
  useCreatePhoto,
  useDeletePhoto,
  useStagePhotos,
} from "@/features/photos/hooks";
import { photoService } from "@/features/photos/photo.service";
import {
  useProjectStages,
  useCreateStage,
  useDeleteStage,
  useReorderStages,
} from "@/features/stages/hooks";
import type { CreateStageDto } from "@/features/stages/types";
import {
  useCreateTask,
  useDeleteTask,
  useReorderTasks,
  useStageTasks,
} from "@/features/tasks/hooks";
import type { CreateTaskDto, TaskStatus } from "@/features/tasks/types";
import { useProject } from "../hooks";
import type { ProjectStatus } from "../types";

const fieldClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/15";
const projectStatus: Record<ProjectStatus, string> = {
  planning: "Planejamento",
  in_progress: "Em andamento",
  paused: "Pausado",
  completed: "Concluído",
  cancelled: "Cancelado",
};
const taskStatus: Record<TaskStatus, string> = {
  pending: "Pendente",
  in_progress: "Em andamento",
  completed: "Concluída",
  blocked: "Bloqueada",
  cancelled: "Cancelada",
};
const paymentStatus: Record<PaymentStatus, string> = {
  pending: "Pendente",
  paid: "Pago",
  overdue: "Atrasado",
  cancelled: "Cancelado",
};

export function ProjectDetailsPage() {
  const { projectId = "" } = useParams();
  const { session } = useAuth();
  const isStaff = !!session?.user && session.user.role !== "client";
  const project = useProject(projectId);
  const stages = useProjectStages(projectId);
  const stageList = stages.data?.data ?? [];
  const createStage = useCreateStage();
  const deleteStage = useDeleteStage();
  const reorderStages = useReorderStages();
  const [stageName, setStageName] = useState("");
  const [stageDescription, setStageDescription] = useState("");
  const { notify } = useToast();

  async function addStage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dto: CreateStageDto = {
      project_id: projectId,
      name: stageName.trim(),
      description: stageDescription.trim() || null,
      weight: 1,
      status: "pending",
    };
    try {
      await createStage.mutateAsync(dto);
      setStageName("");
      setStageDescription("");
      notify.success("Etapa criada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function removeStage(id: string, name: string) {
    if (!window.confirm(`Excluir a etapa "${name}"?`)) return;
    try {
      await deleteStage.mutateAsync(id);
      notify.success("Etapa excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function moveStage(index: number, direction: -1 | 1) {
    const list = stages.data?.data;
    if (!list || index + direction < 0 || index + direction >= list.length)
      return;
    const reordered = [...list];
    [reordered[index], reordered[index + direction]] = [
      reordered[index + direction],
      reordered[index],
    ];
    try {
      await reorderStages.mutateAsync({
        projectId,
        stages: reordered.map((stage) => stage.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  if (project.isLoading)
    return (
      <p className="text-sm text-muted-foreground">Carregando projeto...</p>
    );
  if (project.error || !project.data?.data) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Não foi possível carregar este projeto.</p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => void project.refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  const data = project.data.data;
  return (
    <div className="space-y-8">
      <Link
        to="/projetos"
        className="inline-flex text-sm font-medium text-primary hover:underline"
      >
        ← Voltar aos projetos
      </Link>
      <header className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Detalhes do projeto
            </p>
            <h1 className="mt-2 text-3xl font-semibold">{data.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {data.city}, {data.state} · {projectStatus[data.status]}
            </p>
          </div>
          {data.estimated_end_date && (
            <div className="rounded-xl bg-muted px-4 py-3 text-sm">
              <p className="text-xs text-muted-foreground">
                Previsão de conclusão
              </p>
              <p className="mt-1 font-medium">
                {new Date(
                  `${data.estimated_end_date}T00:00:00`,
                ).toLocaleDateString("pt-BR")}
              </p>
            </div>
          )}
        </div>
        {data.description && (
          <p className="mt-6 max-w-4xl text-sm leading-6 text-muted-foreground">
            {data.description}
          </p>
        )}
      </header>

      <ProjectGallery projectId={projectId} isStaff={isStaff} />

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Etapas e tarefas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe o andamento do trabalho e as atividades de cada etapa.
          </p>
        </div>
        {isStaff && (
          <form
            onSubmit={addStage}
            className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_2fr_auto]"
          >
            <Input
              label="Nova etapa"
              required
              value={stageName}
              onChange={(event) => setStageName(event.target.value)}
            />
            <Input
              label="Descrição (opcional)"
              value={stageDescription}
              onChange={(event) => setStageDescription(event.target.value)}
            />
            <Button
              type="submit"
              className="self-end"
              disabled={createStage.isPending}
            >
              {createStage.isPending ? "Adicionando..." : "Adicionar etapa"}
            </Button>
          </form>
        )}
        {stages.isLoading ? (
          <p className="text-sm text-muted-foreground">Carregando etapas...</p>
        ) : stages.error || !stages.data?.data ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center">
            <p className="text-sm">Não foi possível carregar as etapas.</p>
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              onClick={() => void stages.refetch()}
            >
              Tentar novamente
            </Button>
          </div>
        ) : stageList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Este projeto ainda não possui etapas.
          </p>
        ) : (
          <div className="space-y-4">
            {stageList.map((stage, index) => (
              <StagePanel
                key={stage.id}
                stage={stage}
                projectId={projectId}
                isStaff={isStaff}
                onDelete={() => void removeStage(stage.id, stage.name)}
                onMoveUp={() => void moveStage(index, -1)}
                onMoveDown={() => void moveStage(index, 1)}
                canMoveUp={index > 0}
                canMoveDown={index < stageList.length - 1}
              />
            ))}
          </div>
        )}
      </section>

      <PaymentsPanel projectId={projectId} isStaff={isStaff} />
    </div>
  );
}

function StagePanel({
  stage,
  projectId,
  isStaff,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: {
  stage: {
    id: string;
    project_id: string;
    name: string;
    description: string | null;
    status: string;
  };
  projectId: string;
  isStaff: boolean;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const {
    data: tasksResponse,
    isLoading,
    error,
    refetch,
  } = useStageTasks(stage.id);
  const taskList = tasksResponse?.data ?? [];
  const { data: documentsResponse } = useStageDocuments(stage.id);
  const { data: photosResponse } = useStagePhotos(stage.id);
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();
  const reorderTasks = useReorderTasks();
  const createDocument = useCreateDocument();
  const createPhoto = useCreatePhoto();
  const deletePhoto = useDeletePhoto();
  const [taskTitle, setTaskTitle] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("other");
  const [photoDescription, setPhotoDescription] = useState("");
  const { notify } = useToast();

  async function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dto: CreateTaskDto = {
      stage_id: stage.id,
      title: taskTitle.trim(),
      weight: 1,
      progress: 0,
      status: "pending",
    };
    try {
      await createTask.mutateAsync(dto);
      setTaskTitle("");
      notify.success("Tarefa adicionada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function removeTask(id: string, title: string) {
    if (!window.confirm(`Excluir a tarefa "${title}"?`)) return;
    try {
      await deleteTask.mutateAsync(id);
      notify.success("Tarefa excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function moveTask(index: number, direction: -1 | 1) {
    const list = tasksResponse?.data;
    if (!list || index + direction < 0 || index + direction >= list.length)
      return;
    const reordered = [...list];
    [reordered[index], reordered[index + direction]] = [
      reordered[index + direction],
      reordered[index],
    ];
    try {
      await reorderTasks.mutateAsync({
        stageId: stage.id,
        tasks: reordered.map((task) => task.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function addDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createDocument.mutateAsync({
        project_id: projectId,
        stage_id: stage.id,
        name: documentName.trim(),
        document_type: documentType,
        status: "draft",
      });
      setDocumentName("");
      notify.success("Documento cadastrado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function addPhoto(file?: File) {
    if (!file) return;
    try {
      await createPhoto.mutateAsync({
        dto: {
          project_id: projectId,
          stage_id: stage.id,
          description: photoDescription.trim() || null,
        },
        file,
      });
      setPhotoDescription("");
      notify.success("Foto adicionada à etapa.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function removePhoto(id: string) {
    if (!window.confirm("Excluir esta foto?")) return;
    try {
      await deletePhoto.mutateAsync(id);
      notify.success("Foto excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div>
          <h3 className="font-semibold">{stage.name}</h3>
          {stage.description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {stage.description}
            </p>
          )}
          <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            {stage.status.replaceAll("_", " ")}
          </span>
        </div>
        {isStaff && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mover etapa para cima"
              title="Mover para cima"
              disabled={!canMoveUp}
              onClick={onMoveUp}
              className="text-muted-foreground hover:text-primary disabled:opacity-30"
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              aria-label="Mover etapa para baixo"
              title="Mover para baixo"
              disabled={!canMoveDown}
              onClick={onMoveDown}
              className="text-muted-foreground hover:text-primary disabled:opacity-30"
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="text-xs font-medium text-destructive hover:underline"
            >
              Excluir etapa
            </button>
          </div>
        )}
      </div>
      <div className="grid gap-6 p-5 xl:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Tarefas</h4>
            <span className="text-xs text-muted-foreground">
              {tasksResponse?.data?.length ?? 0}
            </span>
          </div>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">
              Carregando tarefas...
            </p>
          ) : error || !tasksResponse?.data ? (
            <div className="text-sm text-destructive">
              <p>Não foi possível carregar as tarefas.</p>
              <button
                type="button"
                className="mt-1 underline"
                onClick={() => void refetch()}
              >
                Tentar novamente
              </button>
            </div>
          ) : taskList.length ? (
            <ul className="space-y-2">
              {taskList.map((task, index) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{task.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {taskStatus[task.status]} · {task.progress}%
                      {task.due_date
                        ? ` · Prazo ${new Date(`${task.due_date}T00:00:00`).toLocaleDateString("pt-BR")}`
                        : ""}
                    </p>
                    <div className="mt-2 h-1.5 w-44 max-w-full overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>
                  {isStaff && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Mover ${task.title} para cima`}
                        disabled={index === 0 || reorderTasks.isPending}
                        onClick={() => void moveTask(index, -1)}
                        className="text-muted-foreground hover:text-primary disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Mover ${task.title} para baixo`}
                        disabled={
                          index === taskList.length - 1 ||
                          reorderTasks.isPending
                        }
                        onClick={() => void moveTask(index, 1)}
                        className="text-muted-foreground hover:text-primary disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeTask(task.id, task.title)}
                        className="text-xs text-destructive hover:underline"
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma tarefa cadastrada.
            </p>
          )}
          {isStaff && (
            <form onSubmit={addTask} className="flex items-end gap-2 pt-1">
              <Input
                label="Nova tarefa"
                required
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
              />
              <Button type="submit" size="sm" disabled={createTask.isPending}>
                Adicionar
              </Button>
            </form>
          )}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Documentos</h4>
            <span className="text-xs text-muted-foreground">
              {documentsResponse?.data?.length ?? 0}
            </span>
          </div>
          {!documentsResponse?.data?.length ? (
            <p className="text-sm text-muted-foreground">
              Nenhum documento nesta etapa.
            </p>
          ) : (
            <ul className="space-y-2">
              {documentsResponse.data.map((document) => (
                <DocumentRow
                  key={document.id}
                  document={document}
                  isStaff={isStaff}
                />
              ))}
            </ul>
          )}
          {isStaff && (
            <form
              onSubmit={addDocument}
              className="space-y-3 rounded-xl border border-border p-3"
            >
              <Input
                label="Nome do documento"
                required
                value={documentName}
                onChange={(event) => setDocumentName(event.target.value)}
              />
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Tipo</span>
                <select
                  value={documentType}
                  onChange={(event) =>
                    setDocumentType(event.target.value as DocumentType)
                  }
                  className={fieldClass}
                >
                  <option value="contract">Contrato</option>
                  <option value="project">Projeto</option>
                  <option value="technical_drawing">Desenho técnico</option>
                  <option value="report">Relatório</option>
                  <option value="budget">Orçamento</option>
                  <option value="license">Licença</option>
                  <option value="certificate">Certificado</option>
                  <option value="other">Outro</option>
                </select>
              </label>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                disabled={createDocument.isPending}
              >
                {createDocument.isPending
                  ? "Salvando..."
                  : "Cadastrar documento"}
              </Button>
            </form>
          )}
        </div>
        <div className="space-y-3 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Fotos da etapa</h4>
            <span className="text-xs text-muted-foreground">
              {photosResponse?.data?.length ?? 0}
            </span>
          </div>
          {!photosResponse?.data?.length ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma foto registrada nesta etapa.
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {photosResponse.data.map((photo) => (
                <li
                  key={photo.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {photo.description || "Foto do projeto"}
                    </p>
                    <time className="mt-1 block text-xs text-muted-foreground">
                      {new Date(photo.created_at).toLocaleDateString("pt-BR")}
                    </time>
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        void downloadBlob(
                          photo.id,
                          photoService.getFile,
                          photo.description || "foto",
                          notify,
                        )
                      }
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Baixar
                    </button>
                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => void removePhoto(photo.id)}
                        disabled={deletePhoto.isPending}
                        className="text-xs font-medium text-destructive hover:underline"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {isStaff && (
            <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1fr_auto]">
              <Input
                label="Descrição da foto"
                maxLength={255}
                value={photoDescription}
                onChange={(event) => setPhotoDescription(event.target.value)}
              />
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Arquivo da imagem
                </span>
                <input
                  aria-label="Arquivo da imagem"
                  type="file"
                  accept="image/*"
                  required
                  onChange={(event) => {
                    void addPhoto(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground"
                />
              </label>
              <span className="self-end text-xs text-muted-foreground">
                {createPhoto.isPending
                  ? "Enviando foto..."
                  : "Selecione para enviar"}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectGallery({
  projectId,
  isStaff,
}: {
  projectId: string;
  isStaff: boolean;
}) {
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useProjectImages(projectId);
  const images = response?.data ?? [];
  const createImage = useCreateProjectImage();
  const deleteImage = useDeleteProjectImage();
  const reorderImages = useReorderProjectImages();
  const { notify } = useToast();

  async function upload(file?: File) {
    if (!file) return;
    try {
      await createImage.mutateAsync({ dto: { project_id: projectId }, file });
      notify.success("Imagem adicionada ao projeto.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function remove(image: ProjectImage) {
    if (!window.confirm("Excluir esta imagem do projeto?")) return;
    try {
      await deleteImage.mutateAsync(image.id);
      notify.success("Imagem excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function moveImage(index: number, direction: -1 | 1) {
    const images = response?.data;
    if (!images || index + direction < 0 || index + direction >= images.length)
      return;
    const reordered = [...images];
    [reordered[index], reordered[index + direction]] = [
      reordered[index + direction],
      reordered[index],
    ];
    try {
      await reorderImages.mutateAsync({
        projectId,
        images: reordered.map((image) => image.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Imagens do projeto</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Registros visuais e imagens de capa do projeto.
          </p>
        </div>
        {isStaff && (
          <label className="inline-flex cursor-pointer items-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            {createImage.isPending ? "Enviando..." : "Adicionar imagem"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                void upload(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando imagens...</p>
      ) : error || !response?.data ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm">Não foi possível carregar as imagens.</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={() => void refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      ) : images.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nenhuma imagem disponível.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
            >
              <div>
                <p className="text-sm font-medium">Imagem {index + 1}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Adicionada em{" "}
                  {new Date(image.created_at).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {isStaff && (
                  <>
                    <button
                      type="button"
                      aria-label="Mover imagem para cima"
                      disabled={index === 0 || reorderImages.isPending}
                      onClick={() => void moveImage(index, -1)}
                      className="text-muted-foreground hover:text-primary disabled:opacity-30"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Mover imagem para baixo"
                      disabled={
                        index === images.length - 1 || reorderImages.isPending
                      }
                      onClick={() => void moveImage(index, 1)}
                      className="text-muted-foreground hover:text-primary disabled:opacity-30"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    void downloadBlob(
                      image.id,
                      projectImageService.getFile,
                      `imagem-${index + 1}`,
                      notify,
                    )
                  }
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Baixar
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => void remove(image)}
                    disabled={deleteImage.isPending}
                    className="text-xs font-medium text-destructive hover:underline"
                  >
                    Excluir
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function downloadBlob(
  id: string,
  fetchFile: (id: string) => Promise<Blob>,
  filename: string,
  notify: ReturnType<typeof useToast>["notify"],
) {
  try {
    const blob = await fetchFile(id);
    const url = URL.createObjectURL(blob);
    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    notify.error(getApiError(error).message);
  }
}

function DocumentRow({
  document,
  isStaff,
}: {
  document: {
    id: string;
    name: string;
    document_type: string;
    status: string;
    current_version: number;
  };
  isStaff: boolean;
}) {
  const { data: versionsResponse } = useDocumentVersions(document.id);
  const { data: approvalsResponse } = useDocumentApprovals(document.id);
  const uploadVersion = useCreateDocumentVersion();
  const createApproval = useCreateDocumentApproval();
  const deleteDocument = useDeleteDocument();
  const { notify } = useToast();
  const versions = versionsResponse?.data ?? [];
  const latestVersion = [...versions].sort((a, b) => b.version - a.version)[0];

  async function upload(file?: File) {
    if (!file) return;
    try {
      await uploadVersion.mutateAsync({ documentId: document.id, file });
      notify.success("Nova versão enviada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function download(versionId: string) {
    await downloadBlob(
      versionId,
      documentVersionService.getFile,
      `${document.name}-v${versions.find((version) => version.id === versionId)?.version ?? ""}`,
      notify,
    );
  }

  async function remove() {
    if (!window.confirm(`Excluir o documento "${document.name}"?`)) return;
    try {
      await deleteDocument.mutateAsync(document.id);
      notify.success("Documento excluído.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function requestApproval() {
    if (!latestVersion) return;
    try {
      await createApproval.mutateAsync({
        document_id: document.id,
        document_version_id: latestVersion.id,
      });
      notify.success("Solicitação de aprovação enviada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <li className="rounded-xl bg-muted/50 px-3 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{document.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {document.document_type.replaceAll("_", " ")} ·{" "}
            {document.status.replaceAll("_", " ")} · v{document.current_version}
          </p>
        </div>
        {isStaff && (
          <button
            type="button"
            onClick={() => void remove()}
            disabled={deleteDocument.isPending}
            className="text-xs text-destructive hover:underline"
          >
            Excluir
          </button>
        )}
      </div>
      {versions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {versions.map((version) => (
            <button
              key={version.id}
              type="button"
              onClick={() => void download(version.id)}
              className="text-xs font-medium text-primary hover:underline"
            >
              Baixar v{version.version}
            </button>
          ))}
        </div>
      )}
      {isStaff && (
        <label className="mt-3 inline-flex cursor-pointer text-xs font-medium text-primary hover:underline">
          {uploadVersion.isPending ? "Enviando..." : "Enviar nova versão"}
          <input
            type="file"
            className="sr-only"
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      )}
      {isStaff && latestVersion && (
        <button
          type="button"
          onClick={() => void requestApproval()}
          disabled={createApproval.isPending}
          className="mt-3 ml-4 text-xs font-medium text-primary hover:underline"
        >
          {createApproval.isPending ? "Solicitando..." : "Solicitar aprovação"}
        </button>
      )}
      {!!approvalsResponse?.data?.length && (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-semibold">Aprovações</p>
          {approvalsResponse.data.map((approval) => (
            <ApprovalRow
              key={approval.id}
              approval={approval}
              isStaff={isStaff}
            />
          ))}
        </div>
      )}
      {latestVersion && <CommentsPanel versionId={latestVersion.id} />}
    </li>
  );
}

function ApprovalRow({
  approval,
  isStaff,
}: {
  approval: {
    id: string;
    status: ApprovalStatus;
    comment: string | null;
    created_at: string;
  };
  isStaff: boolean;
}) {
  const review = useReviewDocumentApproval();
  const { notify } = useToast();
  const labels: Record<ApprovalStatus, string> = {
    pending: "Pendente",
    approved: "Aprovado",
    changes_requested: "Alterações solicitadas",
    rejected: "Rejeitado",
  };
  async function decide(status: ApprovalStatus) {
    const comment = window.prompt("Comentário da revisão (opcional):") || null;
    try {
      await review.mutateAsync({ id: approval.id, dto: { status, comment } });
      notify.success("Revisão registrada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card px-3 py-2">
      <div>
        <p className="text-xs font-medium">{labels[approval.status]}</p>
        {approval.comment && (
          <p className="mt-1 text-xs text-muted-foreground">
            {approval.comment}
          </p>
        )}
        <time className="mt-1 block text-[11px] text-muted-foreground">
          {new Date(approval.created_at).toLocaleString("pt-BR")}
        </time>
      </div>
      {isStaff && approval.status === "pending" && (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={review.isPending}
            onClick={() => void decide("approved")}
            className="text-xs font-medium text-primary hover:underline"
          >
            Aprovar
          </button>
          <button
            type="button"
            disabled={review.isPending}
            onClick={() => void decide("changes_requested")}
            className="text-xs font-medium text-destructive hover:underline"
          >
            Solicitar ajuste
          </button>
        </div>
      )}
    </div>
  );
}

function CommentsPanel({ versionId }: { versionId: string }) {
  const { session } = useAuth();
  const { data: response } = useDocumentComments(versionId);
  const createComment = useCreateDocumentComment();
  const deleteComment = useDeleteDocumentComment();
  const [content, setContent] = useState("");
  const { notify } = useToast();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createComment.mutateAsync({
        versionId,
        dto: { content: content.trim() },
      });
      setContent("");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function remove(id: string) {
    try {
      await deleteComment.mutateAsync({ versionId, id });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <div className="mt-3 border-t border-border pt-3">
      <p className="text-xs font-semibold">Comentários da versão</p>
      <div className="mt-2 space-y-2">
        {(response?.data ?? []).map((comment) => (
          <div key={comment.id} className="rounded-lg bg-card px-3 py-2">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs whitespace-pre-wrap">{comment.content}</p>
              {comment.user_id === session?.user?.id && (
                <button
                  type="button"
                  onClick={() => void remove(comment.id)}
                  disabled={deleteComment.isPending}
                  className="shrink-0 text-[11px] text-destructive hover:underline"
                >
                  Excluir
                </button>
              )}
            </div>
            <time className="mt-1 block text-[10px] text-muted-foreground">
              {new Date(comment.created_at).toLocaleString("pt-BR")}
            </time>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="mt-2 flex gap-2">
        <input
          aria-label="Adicionar comentário"
          required
          maxLength={500}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Adicionar comentário..."
          className={`${fieldClass} py-2 text-xs`}
        />
        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={createComment.isPending || !content.trim()}
        >
          Comentar
        </Button>
      </form>
    </div>
  );
}

function PaymentsPanel({
  projectId,
  isStaff,
}: {
  projectId: string;
  isStaff: boolean;
}) {
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useProjectPayments(projectId);
  const createPayment = useCreatePayment();
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const { notify } = useToast();

  async function addPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createPayment.mutateAsync({
        project_id: projectId,
        description: description.trim(),
        amount: Number(amount),
        due_date: dueDate || null,
      });
      setDescription("");
      setAmount("");
      setDueDate("");
      notify.success("Pagamento cadastrado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Pagamentos</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Parcelas e vencimentos vinculados ao projeto.
        </p>
      </div>
      {isStaff && (
        <form
          onSubmit={addPayment}
          className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[2fr_1fr_1fr_auto]"
        >
          <Input
            label="Descrição"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <Input
            label="Valor (R$)"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Input
            label="Vencimento"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
          <Button
            type="submit"
            className="self-end"
            disabled={createPayment.isPending}
          >
            Adicionar
          </Button>
        </form>
      )}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">
          Carregando pagamentos...
        </p>
      ) : error || !response?.data ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm">Não foi possível carregar os pagamentos.</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={() => void refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      ) : response.data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nenhum pagamento registrado.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3">Descrição</th>
                <th className="px-5 py-3">Valor</th>
                <th className="px-5 py-3">Vencimento</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {response.data.map((payment) => (
                <PaymentRow
                  key={payment.id}
                  payment={payment}
                  isStaff={isStaff}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function PaymentRow({
  payment,
  isStaff,
}: {
  payment: {
    id: string;
    description: string;
    amount: number;
    due_date: string | null;
    status: PaymentStatus;
  };
  isStaff: boolean;
}) {
  const updatePayment = useUpdatePayment();
  const { notify } = useToast();
  async function changeStatus(status: PaymentStatus) {
    try {
      await updatePayment.mutateAsync({ id: payment.id, dto: { status } });
      notify.success("Status do pagamento atualizado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }
  return (
    <tr>
      <td className="px-5 py-4 font-medium">{payment.description}</td>
      <td className="px-5 py-4">
        {payment.amount.toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })}
      </td>
      <td className="px-5 py-4 text-muted-foreground">
        {payment.due_date
          ? new Date(`${payment.due_date}T00:00:00`).toLocaleDateString("pt-BR")
          : "—"}
      </td>
      <td className="px-5 py-4">
        {isStaff ? (
          <select
            aria-label={`Status de ${payment.description}`}
            value={payment.status}
            onChange={(event) =>
              void changeStatus(event.target.value as PaymentStatus)
            }
            disabled={updatePayment.isPending}
            className={`${fieldClass} min-w-36`}
          >
            {Object.entries(paymentStatus).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <span className="rounded-full bg-muted px-3 py-1 text-xs">
            {paymentStatus[payment.status]}
          </span>
        )}
      </td>
    </tr>
  );
}
