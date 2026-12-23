import type { ApprovalStatus } from "@/features/document-approvals/types";

export const approvalConfig: Record<
  ApprovalStatus,
  { label: string; color: string }
> = {
  pending: {
    label: "Pendente",
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  approved: {
    label: "Aprovado",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  changes_requested: {
    label: "Alterações solicitadas",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  rejected: {
    label: "Rejeitado",
    color: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
};
