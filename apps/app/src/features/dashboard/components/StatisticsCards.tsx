import { ArrowUpRight, CheckCircle2, FolderKanban } from "lucide-react";
import { Link } from "react-router-dom";

import { paths } from "@/routes/paths";

import type { DashboardStatistics } from "../types";

type Props = {
  statistics: DashboardStatistics;
  isClient: boolean;
};

export function StatisticsCards({ statistics, isClient }: Props) {
  const cards = [
    {
      title: "Projetos ativos",
      value: statistics.active_projects,
      description: isClient
        ? "Em planejamento ou execução"
        : "Em andamento atualmente",
      icon: FolderKanban,
      href: paths.app.projects.main,
    },
    {
      title: isClient ? "Atividades pendentes" : "Tarefas pendentes",
      value: statistics.pending_tasks,
      description: isClient
        ? "Próximas etapas dos seus projetos"
        : "Aguardando conclusão",
      icon: CheckCircle2,
      href: "#dashboard-tasks",
    },
    {
      title: "Projetos concluídos",
      value: statistics.completed_projects,
      description: "Finalizados",
      icon: CheckCircle2,
      href: paths.app.projects.main,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-3">
      {cards.map(({ title, value, description, icon: Icon, href }) => (
        <Link
          key={title}
          to={href}
          className="group rounded-xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{title}</span>

            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon size={18} />
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-3xl font-semibold tracking-tight">{value}</p>
            <ArrowUpRight
              size={18}
              className="text-muted-foreground transition-colors group-hover:text-primary"
              aria-hidden="true"
            />
          </div>

          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </Link>
      ))}
    </section>
  );
}
