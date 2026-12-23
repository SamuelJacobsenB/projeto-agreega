import { useState } from "react";
import { Link } from "react-router-dom";

import { ArrowUpRight, CalendarDays, GripVertical } from "lucide-react";

import {
  EmptyState,
  ErrorFallback,
  LoadingFallback,
  PageHeader,
} from "@/components";
import {
  useProjectStages,
  useReorderStages,
  type Stage,
} from "@/features/stages";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { paths } from "@/routes/paths";

import { formatDate, workStatusConfig } from "../../utils";

function getStagePeriod(stage: Stage) {
  const { start_date, end_date } = stage;

  if (start_date && end_date) {
    return `${formatDate(start_date)} – ${formatDate(end_date)}`;
  }

  if (start_date) return `Início: ${formatDate(start_date)}`;
  if (end_date) return `Término: ${formatDate(end_date)}`;

  return null;
}

type ProjectStagesSectionProps = {
  projectId: string;
  isStaff: boolean;
};

export function ProjectStagesSection({
  projectId,
  isStaff,
}: ProjectStagesSectionProps) {
  const { notify } = useToast();

  const { stages, isLoading, error, refetch } = useProjectStages(projectId);

  const { reorderStages, isPending: isReorderStagesPending } =
    useReorderStages();

  const [draggedStageId, setDraggedStageId] = useState("");
  const [dragOverStageId, setDragOverStageId] = useState("");

  async function reorderStage(targetStageId: string) {
    if (
      !draggedStageId ||
      draggedStageId === targetStageId ||
      isReorderStagesPending
    ) {
      return;
    }

    const draggedIndex = stages.findIndex(
      (stage) => stage.id === draggedStageId,
    );

    const targetIndex = stages.findIndex((stage) => stage.id === targetStageId);

    if (draggedIndex < 0 || targetIndex < 0) return;

    const reordered = [...stages];
    const [dragged] = reordered.splice(draggedIndex, 1);

    reordered.splice(targetIndex, 0, dragged);

    try {
      await reorderStages({
        projectId,
        stages: reordered.map((stage) => stage.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    } finally {
      setDraggedStageId("");
      setDragOverStageId("");
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Etapas do projeto"
        description="Selecione uma etapa para acessar suas tarefas, documentos e fotos."
        size="sm"
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando etapas"
          description="Estamos buscando as etapas deste projeto."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar as etapas"
          description="Ocorreu um erro ao buscar as etapas do projeto."
          onRetry={() => void refetch()}
        />
      ) : stages.length === 0 ? (
        <EmptyState
          title="Nenhuma etapa"
          description="Este projeto ainda não possui etapas."
        />
      ) : (
        <div className="space-y-3">
          {stages.map((stage, index) => {
            const status = workStatusConfig[stage.status];
            const StatusIcon = status.icon;
            const period = getStagePeriod(stage);

            return (
              <Link
                key={stage.id}
                to={paths.app.projects.stage
                  .replace(":projectId", projectId)
                  .replace(":stageId", stage.id)}
                draggable={isStaff && !isReorderStagesPending}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", stage.id);
                  setDraggedStageId(stage.id);
                }}
                onDragOver={(event) => {
                  if (!isStaff || !draggedStageId) return;

                  event.preventDefault();
                  setDragOverStageId(stage.id);
                }}
                onDrop={(event) => {
                  if (!isStaff) return;

                  event.preventDefault();
                  void reorderStage(stage.id);
                }}
                onDragEnd={() => {
                  setDraggedStageId("");
                  setDragOverStageId("");
                }}
                className={`group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-3 pr-10 transition-all duration-200 hover:border-primary/30 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none sm:gap-4 sm:p-4 sm:pr-12 ${
                  draggedStageId === stage.id
                    ? "opacity-40"
                    : dragOverStageId === stage.id
                      ? "border-primary ring-2 ring-primary/15"
                      : ""
                }`}
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1 ${status.indicator}`}
                />

                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground tabular-nums transition-colors group-hover:bg-primary/5 group-hover:text-primary sm:size-10">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1 py-0.5">
                  <h3 className="truncate text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base">
                    {stage.name}
                  </h3>

                  {stage.description && (
                    <p className="mt-1 line-clamp-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {stage.description}
                    </p>
                  )}

                  {period && (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground sm:text-xs">
                      <CalendarDays size={13} className="shrink-0" />
                      {period}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium sm:text-xs ${status.badgeColor}`}
                  >
                    <StatusIcon size={13} />
                    <span className="hidden sm:inline">{status.label}</span>
                  </span>

                  <span className="text-xs text-muted-foreground tabular-nums sm:text-xs">
                    Peso: {stage.weight.toString().split(".")[0]}
                  </span>
                </div>

                {isStaff && (
                  <GripVertical
                    size={16}
                    className="absolute top-1/2 right-4.5 hidden -translate-y-1/2 cursor-grab text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 active:cursor-grabbing sm:block"
                  />
                )}

                <ArrowUpRight
                  size={17}
                  className="absolute top-4 right-4 text-muted-foreground/60 transition-all group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
