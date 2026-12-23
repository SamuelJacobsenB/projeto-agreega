import { AlertTriangle, ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

import { paths } from "@/routes/paths";
import { formatDate } from "@/lib";

import type { DashboardTask } from "../types";
import { DashboardEmptyState } from "./DashboardEmptyState";

type Props = {
  tasks: DashboardTask[];
  isClient: boolean;
};

const taskStatusLabels: Record<DashboardTask["status"], string> = {
  pending: "Pendente",
  in_progress: "Em andamento",
  blocked: "Bloqueada",
};

export function DashboardTaskList({ tasks, isClient }: Props) {
  if (tasks.length === 0) {
    return (
      <DashboardEmptyState
        title={
          isClient ? "Nenhuma atividade pendente" : "Nenhuma tarefa pendente"
        }
        description={
          isClient
            ? "As próximas atividades dos seus projetos aparecerão aqui."
            : "As tarefas atribuídas a você aparecerão aqui."
        }
      />
    );
  }

  return (
    <ul className="h-fit divide-y divide-border">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            to={paths.app.projects.task
              .replace(":projectId", task.project_id)
              .replace(":stageId", task.stage_id)
              .replace(":taskId", task.id)}
            className="group flex min-w-0 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
          >
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <p className="truncate text-sm font-medium">{task.title}</p>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    task.is_overdue
                      ? "bg-red-500/10 text-red-600"
                      : task.status === "blocked"
                        ? "bg-amber-500/10 text-amber-700"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {task.is_overdue && (
                    <AlertTriangle size={11} aria-hidden="true" />
                  )}
                  {task.is_overdue ? "Atrasada" : taskStatusLabels[task.status]}
                </span>
              </div>

              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                {task.project_name} · {task.stage_name}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
              <CalendarDays size={13} aria-hidden="true" />

              <span>
                {task.due_date
                  ? formatDate(task.due_date, {
                      day: "2-digit",
                      month: "short",
                      timeZone: "UTC",
                    }).replace(".", "")
                  : "Sem prazo"}
              </span>

              <ArrowUpRight
                size={15}
                className="transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
