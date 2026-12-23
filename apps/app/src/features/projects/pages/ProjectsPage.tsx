import { useNavigate } from "react-router-dom";

import {
  Button,
  EmptyState,
  ErrorFallback,
  LoadingFallback,
  PageHeader,
} from "@/components";
import { useProjectCoverImages } from "@/features/project-images";
import { useAuth } from "@/hooks";
import { paths } from "@/routes/paths";

import { ProjectCard } from "../components";
import { useProjects } from "../hooks";

export function ProjectsPage() {
  const navigate = useNavigate();

  const { session } = useAuth();

  const { projects, isLoading, error, refetch } = useProjects();
  const { coverImages } = useProjectCoverImages();

  const isStaff = !!session?.user && session.user.role !== "client";
  const sortedProjects = [...projects].sort(
    (a, b) =>
      Number(a.status === "completed") - Number(b.status === "completed"),
  );
  const coverByProject = new Map(
    coverImages.map((cover) => [cover.project_id, cover.id]),
  );

  if (isLoading) {
    return (
      <LoadingFallback
        title="Carregando projetos"
        description="Estamos preparando a lista de projetos disponíveis."
      />
    );
  }

  if (error) {
    return (
      <ErrorFallback
        title="Não foi possível carregar os projetos"
        description="Ocorreu um erro ao buscar os projetos. Verifique sua conexão e tente novamente."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Projetos"
        description="Acompanhe o progresso e acesse os detalhes de cada projeto."
        actions={
          isStaff && (
            <Button
              type="button"
              onClick={() => navigate(paths.app.projects.new)}
              size="sm"
            >
              + Novo projeto
            </Button>
          )
        }
      />

      {sortedProjects.length === 0 ? (
        <EmptyState
          title="Nenhum projeto por aqui"
          description="Os projetos disponíveis para sua conta aparecerão nesta página."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {sortedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              coverId={coverByProject.get(project.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
