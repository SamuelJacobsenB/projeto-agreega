import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { messageService } from "../message.service";
import { messageQueryKeys } from "../query-keys";
import type { CreateMessageDto, UpdateMessageDto } from "../types";

export function useProjectMessages(projectId: string) {
  const { data, ...query } = useQuery({
    queryKey: messageQueryKeys.byProject(projectId),
    queryFn: () => messageService.listByProject(projectId),
    enabled: Boolean(projectId),
  });

  return { messages: data?.data || [], ...query };
}

export function useCreateMessage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreateMessageDto) => messageService.create(dto),
    onSuccess: (_response, dto) =>
      queryClient.invalidateQueries({
        queryKey: messageQueryKeys.byProject(dto.project_id),
      }),
  });

  return { createMessage: mutateAsync, ...query };
}

export function useUpdateMessage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateMessageDto }) =>
      messageService.update(id, dto),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: messageQueryKeys.all }),
  });

  return { updateMessage: mutateAsync, ...query };
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: messageService.delete,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: messageQueryKeys.all }),
  });

  return { deleteMessage: mutateAsync, ...query };
}
