import { FolderKanban, ListTodo } from "lucide-react";

import { ErrorFallback, LoadingFallback } from "@/components";
import { useAuth } from "@/hooks";

import {
  DashboardAlerts,
  DashboardHeader,
  DashboardPanel,
  DashboardProjectList,
  DashboardTaskList,
  StatisticsCards,
} from "../components";

import { useDashboard } from "../hooks";

export function DashboardPage() {
  const { data: response, isLoading, error, refetch } = useDashboard();
  const { session } = useAuth();

  const isClient = session?.user?.role === "client";

  if (isLoading) {
    return (
      <LoadingFallback
        title="Carregando dashboard"
        description="Estamos reunindo projetos, tarefas e indicadores."
      />
    );
  }

  if (error || !response?.data) {
    return (
      <ErrorFallback
        title="Não foi possível carregar o dashboard"
        description="Ocorreu um erro ao buscar os dados. Verifique sua conexão e tente novamente."
        onRetry={() => void refetch()}
      />
    );
  }

  const { statistics, projects, tasks } = response.data;

  return (
    <div className="space-y-8">
      <DashboardHeader
        userName={session?.user?.name ?? ""}
        isClient={isClient}
      />

      <StatisticsCards statistics={statistics} isClient={isClient} />

      <section
        className={`grid gap-6 ${
          isClient ? "xl:grid-cols-3" : "xl:grid-cols-2"
        }`}
      >
        <DashboardPanel
          title={isClient ? "Seus projetos" : "Projetos em andamento"}
          description={
            isClient
              ? "Veja o andamento, as etapas concluídas e a previsão de cada projeto."
              : "Acompanhe os projetos ativos vinculados à sua conta."
          }
          icon={FolderKanban}
          className={isClient ? "xl:col-span-2" : undefined}
        >
          <DashboardProjectList projects={projects} isClient={isClient} />
        </DashboardPanel>

        <DashboardPanel
          title={isClient ? "Próximas atividades" : "Minhas tarefas"}
          description={
            isClient
              ? "Veja as próximas atividades dos seus projetos."
              : "Acompanhe as atividades atribuídas a você."
          }
          icon={ListTodo}
        >
          <DashboardTaskList tasks={tasks} />
        </DashboardPanel>
      </section>

      <DashboardAlerts overdueTasks={statistics.overdue_tasks} />
    </div>
  );
}
