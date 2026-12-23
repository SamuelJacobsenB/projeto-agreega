import { AlertCircle, CheckCircle2, Clock3, XCircle } from "lucide-react";

import type { ProjectStatus } from "../types";
import type { StageStatus } from "@/features/stages/types";

export const workStatusConfig: Record<
  StageStatus,
  {
    label: string;
    icon: typeof Clock3;
    badgeColor: string;
    textColor: string;
    indicator: string;
  }
> = {
  pending: {
    label: "Pendente",
    icon: Clock3,
    badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    textColor: "text-amber-600 dark:text-amber-400",
    indicator: "bg-amber-500",
  },
  in_progress: {
    label: "Em andamento",
    icon: AlertCircle,
    badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    textColor: "text-blue-600 dark:text-blue-400",
    indicator: "bg-blue-500",
  },
  completed: {
    label: "Concluída",
    icon: CheckCircle2,
    badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    textColor: "text-emerald-600 dark:text-emerald-400",
    indicator: "bg-emerald-500",
  },
  blocked: {
    label: "Bloqueada",
    icon: XCircle,
    badgeColor: "bg-red-500/10 text-red-600 dark:text-red-400",
    textColor: "text-red-600 dark:text-red-400",
    indicator: "bg-red-500",
  },
  cancelled: {
    label: "Cancelada",
    icon: XCircle,
    badgeColor: "bg-muted text-muted-foreground",
    textColor: "text-muted-foreground",
    indicator: "bg-muted-foreground",
  },
};

export const projectStatusLabels: Record<ProjectStatus, string> = {
  planning: "Planejamento",
  in_progress: "Em andamento",
  paused: "Pausado",
  completed: "Concluído",
  cancelled: "Cancelado",
};
