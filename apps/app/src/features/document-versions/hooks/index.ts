import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { documentQueryKeys } from "@/features/documents/query-keys";

import { documentVersionService } from "../document-version.service";
import { documentVersionQueryKeys } from "../query-keys";

export function useDocumentVersions(documentId: string) {
  const { data, ...query } = useQuery({
    queryKey: documentVersionQueryKeys.byDocument(documentId),
    queryFn: () => documentVersionService.listByDocument(documentId),
    enabled: Boolean(documentId),
  });

  return { versions: data?.data || [], ...query };
}

export function useDocumentVersion(id: string) {
  const { data, ...query } = useQuery({
    queryKey: documentVersionQueryKeys.detail(id),
    queryFn: () => documentVersionService.getById(id),
    enabled: Boolean(id),
  });

  return { version: data?.data, ...query };
}

export function useDocumentVersionFile(id: string) {
  const { data, ...query } = useQuery({
    queryKey: [...documentVersionQueryKeys.detail(id), "file"],
    queryFn: () => documentVersionService.getFile(id),
    enabled: Boolean(id),
  });

  return { file: data, ...query };
}

export function useCreateDocumentVersion() {
  const queryClient = useQueryClient();

  const { mutateAsync, ...mutation } = useMutation({
    mutationFn: ({ documentId, file }: { documentId: string; file: File }) =>
      documentVersionService.create(documentId, file),

    onSuccess: (_response, { documentId }) => {
      queryClient.invalidateQueries({
        queryKey: documentVersionQueryKeys.byDocument(documentId),
      });

      queryClient.invalidateQueries({
        queryKey: documentQueryKeys.all,
      });
    },
  });

  return { createDocumentVersion: mutateAsync, ...mutation };
}
