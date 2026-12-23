import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { documentService } from "../document.service";
import { documentQueryKeys } from "../query-keys";
import type { CreateDocumentDto, UpdateDocumentDto } from "../types";

export function useStageDocuments(stageId: string) {
  const { data, ...query } = useQuery({
    queryKey: documentQueryKeys.byStage(stageId),
    queryFn: () => documentService.listByStage(stageId),
    enabled: Boolean(stageId),
  });

  return { documents: data?.data ?? [], ...query };
}

export function useTaskDocuments(taskId: string) {
  const { data, ...query } = useQuery({
    queryKey: documentQueryKeys.byTask(taskId),
    queryFn: () => documentService.listByTask(taskId),
    enabled: Boolean(taskId),
  });

  return { documents: data?.data ?? [], ...query };
}

export function useDocument(id: string) {
  const { data, ...query } = useQuery({
    queryKey: documentQueryKeys.detail(id),
    queryFn: () => documentService.getById(id),
    enabled: Boolean(id),
  });

  return { document: data?.data, ...query };
}

export function useCreateDocument() {
  const queryClient = useQueryClient();

  const { mutateAsync: createDocument, ...mutation } = useMutation({
    mutationFn: (dto: CreateDocumentDto) => documentService.create(dto),
    onSuccess: (_response, dto) => {
      queryClient.invalidateQueries({
        queryKey: documentQueryKeys.byStage(dto.stage_id),
      });

      if (dto.task_id) {
        queryClient.invalidateQueries({
          queryKey: documentQueryKeys.byTask(dto.task_id),
        });
      }
    },
  });

  return { createDocument, ...mutation };
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();

  const { mutateAsync: updateDocument, ...mutation } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateDocumentDto }) =>
      documentService.update(id, dto),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: documentQueryKeys.all,
      }),
  });

  return { updateDocument, ...mutation };
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteDocument, ...mutation } = useMutation({
    mutationFn: (id: string) => documentService.delete(id),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: documentQueryKeys.all,
      }),
  });

  return { deleteDocument, ...mutation };
}
