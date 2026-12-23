import { useState } from "react";

import {
  ErrorFallback,
  LoadingFallback,
  PageHeader,
  Select,
} from "@/components";
import { useProjects } from "@/features/projects/hooks";
import { useAuth } from "@/hooks";

import { Conversation } from "../components";

export function MessagesPage() {
  const { session } = useAuth();

  const { projects, isLoading, error, refetch } = useProjects();

  const [projectId, setProjectId] = useState("");

  const selectedProject =
    projects.find((project) => project.id === projectId) ?? projects[0];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Mensagens"
          description="Converse com a equipe e acompanhe as atualizações dos projetos."
        />
        <LoadingFallback
          title="Carregando projetos"
          description="Estamos buscando os projetos disponíveis para conversa."
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Mensagens"
          description="Converse com a equipe e acompanhe as atualizações dos projetos."
        />

        <ErrorFallback
          title="Não foi possível carregar os projetos"
          description="Ocorreu um erro ao buscar os projetos. Verifique sua conexão e tente novamente."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mensagens"
        description="Converse com a equipe e acompanhe as atualizações dos projetos."
      />

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhum projeto disponível para iniciar uma conversa.
          </p>
        </div>
      ) : (
        <>
          <Select
            id="project"
            label="Projeto"
            value={selectedProject?.id ?? ""}
            onChange={(event) => setProjectId(event.target.value)}
            className="max-w-sm"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>

          {selectedProject && (
            <Conversation
              key={selectedProject.id}
              project={selectedProject}
              userId={session?.user?.id ?? ""}
            />
          )}
        </>
      )}
    </div>
  );
}
