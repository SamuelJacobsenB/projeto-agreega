import { CalendarDays, MapPin } from "lucide-react";

import type { Project } from "../../types";
import { formatDate, projectStatusLabels } from "../../utils";
import { ProjectCover } from "./ProjectCover";

type ProjectOverviewProps = {
  project: Project;
  coverId?: string;
  progress: number | null;
};

export function ProjectOverview({
  project,
  coverId,
  progress,
}: ProjectOverviewProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid min-w-0 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 overflow-hidden border-b border-border lg:border-r lg:border-b-0">
          <ProjectCover
            projectName={project.name}
            coverId={coverId}
            className="h-64 w-full sm:h-72 lg:h-full lg:min-h-85"
          />
        </div>

        <div className="flex min-w-0 flex-col p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {projectStatusLabels[project.status]}
            </span>

            {project.estimated_end_date && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays size={14} />
                Previsão de {formatDate(project.estimated_end_date)}
              </span>
            )}
          </div>

          <div className="mt-7">
            <h1 className="text-2xl font-semibold sm:text-3xl">
              {project.name}
            </h1>

            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin size={16} className="shrink-0" />
              <span>
                {project.city}, {project.state}
              </span>
            </div>
          </div>

          {project.description && (
            <p className="mt-6 max-w-2xl text-sm leading-6 text-muted-foreground">
              {project.description}
            </p>
          )}

          <div className="pt-6">
            <div className="mb-2 flex items-center justify-between gap-4">
              <span className="text-sm font-medium">Progresso geral</span>

              <span className="text-sm font-semibold tabular-nums">
                {progress !== null && `${progress}%`}
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`Progresso geral de ${project.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress ?? 0}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${progress ?? 0}%` }}
              />
            </div>

            {progress === null && (
              <p className="mt-2 text-xs text-muted-foreground">
                Nenhuma etapa cadastrada para este projeto.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
