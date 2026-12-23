import { ChevronDown, History } from "lucide-react";

import { DocumentApprovals } from "./DocumentApprovals";
import { DocumentComments } from "./DocumentComments";
import { DocumentVersionHistory } from "./DocumentVersionHistory";
import type {
  ApprovalReviewAction,
  DocumentApproval,
  DocumentVersion,
} from "./types";

type Props = {
  versions: DocumentVersion[];
  approvals: DocumentApproval[];
  latestVersion?: DocumentVersion;
  selectedVersion?: DocumentVersion;
  isStaff: boolean;
  isLoadingVersions: boolean;
  isLoadingApprovals: boolean;
  versionsError: unknown;
  approvalsError: unknown;
  isReviewing: boolean;
  onRetryVersions: () => void;
  onRetryApprovals: () => void;
  onSelectVersion: (versionId: string) => void;
  onOpenVersion: (versionId: string) => void;
  onDecide: ApprovalReviewAction;
};

export function DocumentCardDetails({
  versions,
  approvals,
  latestVersion,
  selectedVersion,
  isStaff,
  isLoadingVersions,
  isLoadingApprovals,
  versionsError,
  approvalsError,
  isReviewing,
  onRetryVersions,
  onRetryApprovals,
  onSelectVersion,
  onOpenVersion,
  onDecide,
}: Props) {
  return (
    <details className="group border-t border-border">
      <summary className="flex cursor-pointer list-none items-center gap-3 bg-muted/20 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
          <History size={16} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">
            Detalhes do documento
          </span>

          <span className="mt-0.5 block text-xs text-muted-foreground">
            Histórico, aprovações e comentários
          </span>
        </span>

        <span className="hidden text-xs text-muted-foreground sm:block">
          {versions.length} {versions.length === 1 ? "versão" : "versões"}
        </span>

        <ChevronDown
          size={18}
          className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-3 border-t border-border p-3 sm:p-5">
        <DocumentVersionHistory
          versions={versions}
          latestVersion={latestVersion}
          selectedVersion={selectedVersion}
          isLoading={isLoadingVersions}
          error={versionsError}
          onRetry={onRetryVersions}
          onSelect={onSelectVersion}
          onOpen={onOpenVersion}
        />

        <DocumentApprovals
          approvals={approvals}
          versions={versions}
          isStaff={isStaff}
          isLoading={isLoadingApprovals}
          error={approvalsError}
          isReviewing={isReviewing}
          onRetry={onRetryApprovals}
          onDecide={onDecide}
        />

        <DocumentComments
          versionId={selectedVersion?.id}
          versionNumber={selectedVersion?.version}
          isStaff={isStaff}
        />
      </div>
    </details>
  );
}
