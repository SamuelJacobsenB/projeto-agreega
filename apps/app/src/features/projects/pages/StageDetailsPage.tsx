import { useState } from "react";
import { useParams } from "react-router-dom";

import { FileText, Image, ListChecks } from "lucide-react";

import { BackButton, ErrorFallback, LoadingFallback } from "@/components";
import { useStage } from "@/features/stages";
import { useAuth } from "@/hooks";
import { paths } from "@/routes/paths";

import {
  Navigation,
  StageDocumentsSection,
  StageHeader,
  StagePhotosSection,
  StageTasksSection,
} from "../components";

type StageSection = "tasks" | "documents" | "photos";

const stageSections = [
  { value: "tasks", label: "Tarefas", icon: ListChecks },
  { value: "documents", label: "Documentos", icon: FileText },
  { value: "photos", label: "Fotos", icon: Image },
] as const;

export function StageDetailsPage() {
  const { projectId = "", stageId = "" } = useParams();

  const { session } = useAuth();

  const isStaff = !!session?.user && session.user.role !== "client";

  const { stage, isLoading, error, refetch } = useStage(stageId);

  const [section, setSection] = useState<StageSection>("tasks");

  const projectPath = paths.app.projects.details.replace(
    ":projectId",
    projectId,
  );

  if (isLoading) {
    return (
      <LoadingFallback
        title="Carregando etapa"
        description="Estamos buscando as informações desta etapa."
      />
    );
  }

  if (error || !stage) {
    return (
      <ErrorFallback
        title="Não foi possível carregar esta etapa"
        description="Ocorreu um erro ao buscar os dados da etapa. Verifique sua conexão e tente novamente."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <BackButton to={projectPath} />

      <StageHeader stage={stage} projectPath={projectPath} isStaff={isStaff} />

      <Navigation
        items={stageSections}
        activeSection={section}
        onChange={setSection}
      />

      {section === "tasks" && (
        <StageTasksSection
          projectId={projectId}
          stageId={stageId}
          isStaff={isStaff}
        />
      )}

      {section === "documents" && (
        <StageDocumentsSection
          projectId={projectId}
          stageId={stageId}
          isStaff={isStaff}
        />
      )}

      {section === "photos" && (
        <StagePhotosSection
          projectId={projectId}
          stageId={stageId}
          isStaff={isStaff}
        />
      )}
    </div>
  );
}
