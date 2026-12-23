import { ChevronDown, ShieldCheck } from "lucide-react";

import { Button, ErrorFallback, LoadingFallback } from "@/components";
import type { ApprovalStatus } from "@/features/document-approvals";

import { approvalConfig } from "./constants";
import type {
  ApprovalReviewAction,
  DocumentApproval,
  DocumentVersion,
} from "./types";

type Props = {
  approvals: DocumentApproval[];
  versions: DocumentVersion[];
  isStaff: boolean;
  isLoading: boolean;
  error: unknown;
  isReviewing: boolean;
  onRetry: () => void;
  onDecide: ApprovalReviewAction;
};

export function DocumentApprovals({
  approvals,
  versions,
  isStaff,
  isLoading,
  error,
  isReviewing,
  onRetry,
  onDecide,
}: Props) {
  return (
    <details className="group/section overflow-hidden rounded-lg border border-border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 transition-colors hover:bg-muted/30 sm:px-4 [&::-webkit-details-marker]:hidden">
        <ShieldCheck
          size={17}
          className="shrink-0 text-muted-foreground"
          aria-hidden="true"
        />

        <span className="min-w-0 flex-1 text-sm font-medium">Aprovações</span>

        <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
          {approvals.length}
        </span>

        <ChevronDown
          size={16}
          className="shrink-0 text-muted-foreground transition-transform group-open/section:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-2 border-t border-border bg-muted/10 p-3 sm:p-4">
        {isLoading ? (
          <LoadingFallback
            compact
            title="Carregando aprovações"
            description="Estamos buscando as aprovações deste documento."
          />
        ) : error ? (
          <ErrorFallback
            compact
            title="Não foi possível carregar as aprovações"
            description="Ocorreu um erro ao buscar as aprovações deste documento."
            onRetry={onRetry}
          />
        ) : approvals.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhuma aprovação solicitada.
          </p>
        ) : (
          approvals.map((approval) => {
            const status = approvalConfig[approval.status];

            const approvalVersion = versions.find(
              (version) => version.id === approval.document_version_id,
            );

            return (
              <div
                key={approval.id}
                className="space-y-3 rounded-lg border border-border bg-card p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    Versão {approvalVersion?.version ?? "—"}
                  </span>

                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${status.color}`}
                  >
                    {status.label}
                  </span>
                </div>

                {approval.comment && (
                  <p className="wrap-break-words text-sm leading-relaxed text-muted-foreground">
                    {approval.comment}
                  </p>
                )}

                {isStaff && approval.status === "pending" && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isReviewing}
                      onClick={() => onDecide(approval.id, "approved")}
                    >
                      Aprovar
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost_destructive"
                      disabled={isReviewing}
                      onClick={() =>
                        onDecide(
                          approval.id,
                          "changes_requested" as ApprovalStatus,
                        )
                      }
                    >
                      Solicitar ajuste
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </details>
  );
}
