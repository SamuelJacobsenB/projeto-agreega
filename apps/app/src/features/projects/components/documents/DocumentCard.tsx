import { useState } from "react";

import {
  Button,
  ConfirmDialog,
  Modal,
  PageHeader,
  Textarea,
} from "@/components";
import {
  useCreateDocumentApproval,
  useDocumentApprovals,
  useReviewDocumentApproval,
  type ApprovalStatus,
} from "@/features/document-approvals";
import {
  documentVersionService,
  useCreateDocumentVersion,
  useDocumentVersions,
} from "@/features/document-versions";
import { useDeleteDocument, type Document } from "@/features/documents";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { FilePreviewModal } from "../shared/FilePreviewModal";
import { DocumentCardDetails } from "./DocumentCardDetails";
import { DocumentCardHeader } from "./DocumentCardHeader";
import { DocumentComments } from "./DocumentComments";

type Props = {
  document: Document;
  isStaff: boolean;
};

type ReviewRequest = {
  id: string;
  status: ApprovalStatus;
};

export function DocumentCard({ document, isStaff }: Props) {
  const { notify } = useToast();

  const {
    versions,
    isLoading: isLoadingVersions,
    error: versionsError,
    refetch: refetchVersions,
  } = useDocumentVersions(document.id);

  const {
    approvals,
    isLoading: isLoadingApprovals,
    error: approvalsError,
    refetch: refetchApprovals,
  } = useDocumentApprovals(document.id);

  const { createDocumentVersion, isPending: isUploading } =
    useCreateDocumentVersion();

  const { createDocumentApproval, isPending: isCreatingApproval } =
    useCreateDocumentApproval();

  const { reviewDocumentApproval, isPending: isReviewingApproval } =
    useReviewDocumentApproval();

  const { deleteDocument, isPending: isDeleting } = useDeleteDocument();
  const [previewVersionId, setPreviewVersionId] = useState("");
  const [selectedVersionId, setSelectedVersionId] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [reviewRequest, setReviewRequest] = useState<ReviewRequest | null>(
    null,
  );
  const [reviewComment, setReviewComment] = useState("");

  const sortedVersions = [...versions].sort((a, b) => b.version - a.version);

  const latestVersion = sortedVersions[0];

  const selectedVersion =
    sortedVersions.find((version) => version.id === selectedVersionId) ??
    latestVersion;

  const latestVersionApprovals = approvals.filter(
    (approval) => approval.document_version_id === latestVersion?.id,
  );

  const latestApproval =
    latestVersionApprovals.find((approval) => approval.status === "pending") ??
    latestVersionApprovals[0];

  const hasPendingApproval = latestVersionApprovals.some(
    (approval) => approval.status === "pending",
  );

  async function handleUpload(file?: File) {
    if (!file) return;

    try {
      await createDocumentVersion({
        documentId: document.id,
        file,
      });

      setSelectedVersionId("");
      notify.success("Nova versão enviada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleDelete() {
    try {
      await deleteDocument(document.id);

      setIsDeleteDialogOpen(false);
      notify.success("Documento excluído.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleRequestApproval() {
    if (!latestVersion) return;

    try {
      await createDocumentApproval({
        document_id: document.id,
        document_version_id: latestVersion.id,
      });

      notify.success("Solicitação de aprovação enviada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  function handleDecide(id: string, status: ApprovalStatus) {
    setReviewComment("");
    setReviewRequest({ id, status });
  }

  function closeReviewModal() {
    if (isReviewingApproval) return;

    setReviewRequest(null);
    setReviewComment("");
  }

  async function executeReview() {
    if (!reviewRequest) return;

    try {
      await reviewDocumentApproval({
        id: reviewRequest.id,
        dto: {
          status: reviewRequest.status,
          comment: reviewComment.trim() || null,
        },
      });

      setReviewRequest(null);
      setReviewComment("");

      notify.success(
        reviewRequest.status === "approved"
          ? "Documento aprovado."
          : "Revisão registrada.",
      );
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  function submitReview() {
    if (!reviewRequest) return;
    void executeReview();
  }

  function closePreview() {
    setPreviewVersionId("");
  }

  const previewVersion = sortedVersions.find(
    (version) => version.id === previewVersionId,
  );

  return (
    <>
      <article className="w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <DocumentCardHeader
          document={document}
          latestVersion={latestVersion}
          latestApproval={latestApproval}
          isStaff={isStaff}
          hasPendingApproval={hasPendingApproval}
          isUploading={isUploading}
          isCreatingApproval={isCreatingApproval}
          isDeleting={isDeleting}
          onOpen={setPreviewVersionId}
          onUpload={handleUpload}
          onRequestApproval={handleRequestApproval}
          onDelete={() => setIsDeleteDialogOpen(true)}
        />

        <DocumentCardDetails
          versions={sortedVersions}
          approvals={approvals}
          latestVersion={latestVersion}
          selectedVersion={selectedVersion}
          isStaff={isStaff}
          isLoadingVersions={isLoadingVersions}
          isLoadingApprovals={isLoadingApprovals}
          versionsError={versionsError}
          approvalsError={approvalsError}
          isReviewing={isReviewingApproval}
          onRetryVersions={() => void refetchVersions()}
          onRetryApprovals={() => void refetchApprovals()}
          onSelectVersion={setSelectedVersionId}
          onOpenVersion={setPreviewVersionId}
          onDecide={handleDecide}
        />

        <FilePreviewModal
          key={previewVersionId || "closed"}
          isOpen={Boolean(previewVersionId)}
          title={document.name}
          requestKey={previewVersionId}
          fetchFile={() => documentVersionService.getFile(previewVersionId)}
          onClose={closePreview}
          sidePanel={
            <DocumentComments
              versionId={previewVersionId}
              versionNumber={previewVersion?.version}
              isStaff={isStaff}
              variant="panel"
            />
          }
        />
      </article>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Excluir documento?"
        description={`Deseja realmente excluir "${document.name}"? Essa ação não poderá ser desfeita.`}
        confirmText="Excluir"
        variant="destructive"
      />

      <Modal isOpen={reviewRequest !== null} onClose={closeReviewModal}>
        <div className="space-y-5">
          <PageHeader
            title={
              reviewRequest?.status === "approved"
                ? "Aprovar documento"
                : "Registrar revisão"
            }
            description={
              reviewRequest?.status === "approved"
                ? "Você pode adicionar um comentário antes de aprovar o documento."
                : "Adicione um comentário para contextualizar sua decisão. O comentário é opcional."
            }
          />

          <Textarea
            id="document-review-comment"
            label="Comentário (opcional)"
            value={reviewComment}
            onChange={(event) => setReviewComment(event.target.value)}
            placeholder="Descreva os pontos da revisão..."
            rows={4}
            disabled={isReviewingApproval}
            className="w-full"
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isReviewingApproval}
              onClick={closeReviewModal}
            >
              Cancelar
            </Button>

            <Button
              type="button"
              disabled={isReviewingApproval}
              onClick={submitReview}
            >
              {isReviewingApproval
                ? "Salvando..."
                : reviewRequest?.status === "approved"
                  ? "Aprovar documento"
                  : "Registrar revisão"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
