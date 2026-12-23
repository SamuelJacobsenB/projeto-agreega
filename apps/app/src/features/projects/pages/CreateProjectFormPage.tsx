import { useNavigate } from "react-router-dom";

import { BackButton, PageHeader } from "@/components";
import { paths } from "@/routes/paths";

import { ProjectForm } from "../components";

export function CreateProjectFormPage() {
  const navigate = useNavigate();

  function returnToProjects() {
    navigate(paths.app.projects.main);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <BackButton to={paths.app.projects.main} />

      <PageHeader
        title="Novo projeto"
        description="Informe os dados do projeto e selecione o cliente responsável."
      />

      <ProjectForm editing={null} variant="page" onSaved={returnToProjects} />
    </div>
  );
}
