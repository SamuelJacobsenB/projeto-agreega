import { useState } from "react";
import { useParams } from "react-router-dom";

import { FileText, Image, ListTodo } from "lucide-react";

import { BackButton, ErrorFallback, LoadingFallback } from "@/components";
import { useStage } from "@/features/stages";
import { useTask } from "@/features/tasks";
import { useAuth } from "@/hooks";
import { paths } from "@/routes/paths";

import {
  Navigation,
  TaskDetailsSection,
  TaskDocumentsSection,
  TaskHeader,
  TaskPhotosSection,
} from "../components";

type TaskSection = "details" | "documents" | "photos";

const taskSections = [
  { value: "details", label: "Detalhes", icon: ListTodo },
  { value: "documents", label: "Documentos", icon: FileText },
  { value: "photos", label: "Fotos", icon: Image },
] as const;

export function TaskDetailsPage() {
  const { projectId = "", stageId = "", taskId = "" } = useParams();

  const { session } = useAuth();
  const isStaff = !!session?.user && session.user.role !== "client";

  const {
    task,
    isLoading: isLoadingTask,
    error: taskError,
    refetch: refetchTask,
  } = useTask(taskId);

  const {
    stage,
    isLoading: isLoadingStage,
    error: stageError,
    refetch: refetchStage,
  } = useStage(stageId);

  const [section, setSection] = useState<TaskSection>("details");

  const stagePath = paths.app.projects.stage
    .replace(":projectId", projectId)
    .replace(":stageId", stageId);

  if (isLoadingTask || isLoadingStage) {
    return (
      <LoadingFallback
        title="Carregando tarefa"
        description="Estamos buscando as informações desta tarefa."
      />
    );
  }

  if (taskError || stageError || !task || !stage) {
    return (
      <ErrorFallback
        title="Não foi possível carregar esta tarefa"
        description="Ocorreu um erro ao buscar os dados da tarefa ou da etapa. Verifique sua conexão e tente novamente."
        onRetry={() => {
          void refetchTask();
          void refetchStage();
        }}
      />
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      <BackButton to={stagePath} />

      <TaskHeader task={task} stagePath={stagePath} isStaff={isStaff} />

      <Navigation
        items={taskSections}
        activeSection={section}
        onChange={setSection}
      />

      {section === "details" && (
        <TaskDetailsSection task={task} stage={stage} />
      )}

      {section === "documents" && (
        <TaskDocumentsSection
          projectId={projectId}
          stageId={stageId}
          taskId={taskId}
          isStaff={isStaff}
        />
      )}

      {section === "photos" && (
        <TaskPhotosSection
          projectId={projectId}
          stageId={stageId}
          taskId={taskId}
          isStaff={isStaff}
        />
      )}
    </div>
  );
}
