import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiResponse } from "@/types";

import { documentCommentService } from "../document-comment.service";
import { documentCommentQueryKeys } from "../query-keys";
import type {
  CreateDocumentCommentDto,
  DocumentComment,
  UpdateDocumentCommentDto,
} from "../types";

export function useDocumentComments(versionId: string) {
  const { data, ...query } = useQuery({
    queryKey: documentCommentQueryKeys.byVersion(versionId),
    queryFn: () => documentCommentService.listByVersion(versionId),
    enabled: Boolean(versionId),
  });

  return { comments: data?.data || [], ...query };
}

export function useCreateDocumentComment() {
  const queryClient = useQueryClient();

  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({
      versionId,
      dto,
    }: {
      versionId: string;
      dto: CreateDocumentCommentDto;
    }) => documentCommentService.create(versionId, dto),

    onSuccess: async (response, { versionId }) => {
      const queryKey = documentCommentQueryKeys.byVersion(versionId);

      queryClient.setQueryData<ApiResponse<DocumentComment[]>>(
        queryKey,
        (current) => {
          if (!current || !response.data) return current;

          return {
            ...current,
            data: [...(current.data ?? []), response.data],
          };
        },
      );

      await queryClient.invalidateQueries({
        queryKey: documentCommentQueryKeys.byVersion(versionId),
      });
    },
  });

  return { createDocumentComment: mutateAsync, ...query };
}

export function useUpdateDocumentComment() {
  const queryClient = useQueryClient();

  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({
      versionId,
      id,
      dto,
    }: {
      versionId: string;
      id: string;
      dto: UpdateDocumentCommentDto;
    }) => documentCommentService.update(versionId, id, dto),

    onSuccess: async (response, { versionId }) => {
      const queryKey = documentCommentQueryKeys.byVersion(versionId);

      queryClient.setQueryData<ApiResponse<DocumentComment[]>>(
        queryKey,
        (current) => {
          if (!current || !response.data) return current;

          return {
            ...current,
            data: (current.data ?? []).map((comment) =>
              comment.id === response.data?.id ? response.data : comment,
            ),
          };
        },
      );

      await queryClient.invalidateQueries({
        queryKey: documentCommentQueryKeys.byVersion(versionId),
      });
    },
  });

  return { updateDocumentComment: mutateAsync, ...query };
}

export function useDeleteDocumentComment() {
  const queryClient = useQueryClient();

  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ versionId, id }: { versionId: string; id: string }) =>
      documentCommentService.delete(versionId, id),

    onSuccess: async (_response, { versionId, id }) => {
      const queryKey = documentCommentQueryKeys.byVersion(versionId);

      queryClient.setQueryData<ApiResponse<DocumentComment[]>>(
        queryKey,
        (current) =>
          current
            ? {
                ...current,
                data: (current.data ?? []).filter(
                  (comment) => comment.id !== id,
                ),
              }
            : current,
      );

      await queryClient.invalidateQueries({
        queryKey: documentCommentQueryKeys.byVersion(versionId),
      });
    },
  });

  return { deleteDocumentComment: mutateAsync, ...query };
}
