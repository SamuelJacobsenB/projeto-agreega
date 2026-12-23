import { useState } from "react";
import { useParams } from "react-router-dom";

import { CreditCard, Images, Layers3, Pencil } from "lucide-react";

import {
  BackButton,
  Button,
  ErrorFallback,
  LoadingFallback,
} from "@/components";
import { useProjectCover } from "@/features/project-images";
import { useProjectStages } from "@/features/stages";
import { useAuth } from "@/hooks";
import { paths } from "@/routes/paths";

import {
  Navigation,
  PaymentsPanel,
  ProjectForm,
  ProjectGallery,
  ProjectOverview,
  ProjectStagesSection,
} from "../components";
import { useProject } from "../hooks";
import { calculateProjectProgress } from "../utils";

type ProjectSection = "stages" | "images" | "payments";

const projectSections = [
  { value: "stages", label: "Etapas", icon: Layers3 },
  { value: "images", label: "Imagens", icon: Images },
  { value: "payments", label: "Pagamentos", icon: CreditCard },
] as const;

export function ProjectDetailsPage() {
  const { projectId = "" } = useParams();

  const { session } = useAuth();

  const isStaff = !!session?.user && session.user.role !== "client";

  const {
    project,
    isLoading: isLoadingProject,
    error: projectError,
    refetch: refetchProject,
  } = useProject(projectId);

  const { stages } = useProjectStages(projectId);

  const { cover } = useProjectCover(projectId);

  const [section, setSection] = useState<ProjectSection>("stages");
  const [editingProject, setEditingProject] = useState(false);

  if (isLoadingProject) {
    return (
      <LoadingFallback
        title="Carregando projeto"
        description="Estamos buscando as informações e o andamento deste projeto."
      />
    );
  }

  if (projectError || !project) {
    return (
      <ErrorFallback
        title="Não foi possível carregar este projeto"
        description="Ocorreu um erro ao buscar os dados do projeto. Verifique sua conexão e tente novamente."
        onRetry={() => void refetchProject()}
      />
    );
  }

  const progress = calculateProjectProgress(project.status, stages ?? []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackButton to={paths.app.projects.main} />

        {isStaff && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setEditingProject(true)}
          >
            <Pencil size={14} aria-hidden="true" />
            Editar projeto
          </Button>
        )}
      </div>

      {editingProject ? (
        <ProjectForm
          key={project.id}
          editing={project}
          onCancel={() => setEditingProject(false)}
          onSaved={() => setEditingProject(false)}
        />
      ) : (
        <ProjectOverview
          project={project}
          coverId={cover?.id}
          progress={progress}
        />
      )}

      <Navigation
        items={projectSections}
        activeSection={section}
        onChange={setSection}
      />

      {section === "stages" && (
        <ProjectStagesSection projectId={projectId} isStaff={isStaff} />
      )}

      {section === "images" && (
        <ProjectGallery projectId={projectId} isStaff={isStaff} />
      )}

      {section === "payments" && (
        <PaymentsPanel projectId={projectId} isStaff={isStaff} />
      )}
    </div>
  );
}
