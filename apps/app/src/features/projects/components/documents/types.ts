import type { useDocumentApprovals } from "@/features/document-approvals/hooks";
import type { ApprovalStatus } from "@/features/document-approvals/types";
import type { useDocumentVersions } from "@/features/document-versions/hooks";

export type DocumentVersion = ReturnType<
  typeof useDocumentVersions
>["versions"][number];

export type DocumentApproval = ReturnType<
  typeof useDocumentApprovals
>["approvals"][number];

export type ApprovalReviewAction = (id: string, status: ApprovalStatus) => void;
