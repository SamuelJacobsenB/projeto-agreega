import { FolderKanban, ListTodo } from "lucide-react";

import { ErrorFallback, LoadingFallback } from "@/components";
import { useAuth } from "@/hooks";

import {
  DashboardHeader,
  DashboardPanel,
  DashboardProjectList,
  DashboardTaskList,
  StatisticsCards,
} from "../components";

import { useDashboard } from "../hooks";

export function DashboardPage() {
  const { session } = useAuth();

  const { data, isLoading, error, refetch } = useDashboard();

  const isClient = session?.user?.role === "client";

  if (isLoading) {
    return (
      <LoadingFallback
        title="Carregando dashboard"
        description="Estamos reunindo projetos, tarefas e indicadores."
      />
    );
  }

  if (error || !data) {
    return (
      <ErrorFallback
        title="Não foi possível carregar o dashboard"
        description="Ocorreu um erro ao buscar os dados. Verifique sua conexão e tente novamente."
        onRetry={() => void refetch()}
      />
    );
  }

  const { statistics, projects, tasks } = data;

  return (
    <div className="space-y-8">
      <DashboardHeader
        userName={session?.user?.name ?? ""}
        isClient={isClient}
      />

      <StatisticsCards statistics={statistics} isClient={isClient} />

      <section className="grid gap-6 xl:grid-cols-3">
        <DashboardPanel
          id="dashboard-projects"
          title={isClient ? "Seus projetos" : "Projetos em andamento"}
          description={
            isClient
              ? "Veja o andamento, as etapas concluídas e a previsão de cada projeto."
              : "Acompanhe os projetos ativos vinculados à sua conta."
          }
          icon={FolderKanban}
          className="order-2 sm:order-2 xl:order-1 xl:col-span-2"
        >
          <DashboardProjectList projects={projects} isClient={isClient} />
        </DashboardPanel>

        <DashboardPanel
          id="dashboard-tasks"
          title={isClient ? "Próximas atividades" : "Minhas tarefas"}
          description={
            isClient
              ? "Veja as próximas atividades dos seus projetos."
              : "Acompanhe as atividades atribuídas a você."
          }
          icon={ListTodo}
          className="order-first h-fit sm:order-first xl:order-2"
        >
          <DashboardTaskList tasks={tasks} isClient={isClient} />
        </DashboardPanel>
      </section>
    </div>
  );
}
