import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { documentApprovalService } from "../document-approval.service";
import { documentApprovalQueryKeys } from "../query-keys";
import type {
  CreateDocumentApprovalDto,
  ReviewDocumentApprovalDto,
} from "../types";

export function useDocumentApprovals(documentId: string) {
  const { data, ...query } = useQuery({
    queryKey: documentApprovalQueryKeys.byDocument(documentId),
    queryFn: () => documentApprovalService.listByDocument(documentId),
    enabled: Boolean(documentId),
  });

  return { approvals: data?.data ?? [], ...query };
}

export function useDocumentApproval(id: string) {
  const { data, ...query } = useQuery({
    queryKey: documentApprovalQueryKeys.detail(id),
    queryFn: () => documentApprovalService.getById(id),
    enabled: Boolean(id),
  });

  return { approval: data?.data, ...query };
}

export function useCreateDocumentApproval() {
  const queryClient = useQueryClient();

  const { mutateAsync: createDocumentApproval, ...mutation } = useMutation({
    mutationFn: (dto: CreateDocumentApprovalDto) =>
      documentApprovalService.create(dto),
    onSuccess: (_response, dto) =>
      queryClient.invalidateQueries({
        queryKey: documentApprovalQueryKeys.byDocument(dto.document_id),
      }),
  });

  return { createDocumentApproval, ...mutation };
}

export function useReviewDocumentApproval() {
  const queryClient = useQueryClient();

  const { mutateAsync: reviewDocumentApproval, ...mutation } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: ReviewDocumentApprovalDto }) =>
      documentApprovalService.review(id, dto),
    onSuccess: (_response, { id }) => {
      queryClient.invalidateQueries({
        queryKey: documentApprovalQueryKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: documentApprovalQueryKeys.detail(id),
      });
    },
  });

  return { reviewDocumentApproval, ...mutation };
}
