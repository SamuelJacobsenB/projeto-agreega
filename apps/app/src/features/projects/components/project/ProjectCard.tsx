import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { useProjectStages } from "@/features/stages";
import { paths } from "@/routes/paths";

import type { Project } from "../../types";
import {
  calculateProjectProgress,
  formatDate,
  projectStatusLabels,
} from "../../utils";
import { ProjectCover } from "./ProjectCover";

type ProjectCardProps = {
  project: Project;
  coverId?: string;
};

export function ProjectCard({ project, coverId }: ProjectCardProps) {
  const { stages, isLoading, error } = useProjectStages(project.id);

  const progress = calculateProjectProgress(project.status, stages);

  return (
    <Link
      to={paths.app.projects.details.replace(":projectId", project.id)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary"
    >
      <ProjectCover
        key={coverId ?? "fallback"}
        projectName={project.name}
        coverId={coverId}
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {projectStatusLabels[project.status]}
          </span>

          <ArrowUpRight
            size={17}
            className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
          />
        </div>

        <h2 className="mt-4 text-xl font-semibold">{project.name}</h2>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin size={14} aria-hidden="true" />
          <span>
            {project.city}, {project.state}
          </span>
        </p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">Progresso</span>
            <span className="font-medium">
              {isLoading
                ? "Calculando..."
                : error
                  ? "Indisponível"
                  : progress === null
                    ? "Etapas não cadastradas"
                    : `${progress}%`}
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label={`Progresso de ${project.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress ?? 0}
            aria-valuetext={
              progress === null ? "Etapas não cadastradas" : `${progress}%`
            }
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${progress ?? 0}%` }}
            />
          </div>
        </div>

        <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays size={12} />
          {project.estimated_end_date
            ? `Previsão: ${formatDate(project.estimated_end_date)}`
            : "Sem data prevista"}
        </p>
      </div>
    </Link>
  );
}
