import { useState } from "react";

import { Button, PageHeader, Select } from "@/components";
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
        <p className="text-sm text-muted-foreground">Carregando projetos...</p>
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

        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-medium">
            Não foi possível carregar os projetos.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => void refetch()}
          >
            Tentar novamente
          </Button>
        </div>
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
