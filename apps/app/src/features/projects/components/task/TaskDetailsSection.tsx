import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Layers3,
} from "lucide-react";

import type { Stage } from "@/features/stages";
import type { Task } from "@/features/tasks";

import { formatDate, normalizeProgress, workStatusConfig } from "../../utils";

type TaskDetailsSectionProps = {
  task: Task;
  stage: Stage;
};

export function TaskDetailsSection({ task, stage }: TaskDetailsSectionProps) {
  const progress = normalizeProgress(task.progress);

  const formattedDueDate = task.due_date
    ? formatDate(task.due_date)
    : "Não definido";

  const status = workStatusConfig[task.status];

  const StatusIcon = status.icon;

  return (
    <section className="min-w-0 space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap justify-around gap-2">
          <div className="flex items-center justify-center gap-3">
            <StatusIcon size={20} className={status.textColor} />

            <div className="text-center">
              <p className="text-xs text-muted-foreground">Situação</p>
              <p className={`mt-0.5 text-sm font-semibold ${status.textColor}`}>
                {status.label}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <CalendarDays
              size={20}
              className="shrink-0 text-muted-foreground"
            />

            <div className="text-center">
              <p className="text-xs text-muted-foreground">Prazo</p>
              <p className="mt-0.5 text-sm font-semibold">{formattedDueDate}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <ChartNoAxesColumnIncreasing
              size={20}
              className="shrink-0 text-primary"
            />

            <div className="text-center">
              <p className="text-xs text-muted-foreground">Progresso</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums">
                {progress}%
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-5 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progresso da tarefa"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <article className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Descrição</h2>

        {task.description ? (
          <p className="mt-2 text-sm leading-7 whitespace-pre-wrap text-muted-foreground">
            {task.description}
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Nenhuma descrição foi adicionada a esta tarefa.
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers3 size={17} />
            <span className="text-sm">Etapa vinculada</span>
          </div>

          <span className="wrap-break-words max-w-full text-sm font-medium text-foreground">
            {stage.name}
          </span>
        </div>
      </article>
    </section>
  );
}
