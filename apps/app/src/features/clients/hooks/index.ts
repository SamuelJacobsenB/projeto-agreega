import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { clientService } from "../client.service";
import { clientQueryKeys } from "../query-keys";
import type { CreateClientDto, UpdateClientDto } from "../types";

export function useMyClient() {
  const { data, ...query } = useQuery({
    queryKey: clientQueryKeys.mine(),
    queryFn: clientService.getMine,
  });

  return { client: data?.data, ...query };
}

export function useClients() {
  const { data, ...query } = useQuery({
    queryKey: clientQueryKeys.lists(),
    queryFn: clientService.list,
  });

  return { clients: data?.data ?? [], ...query };
}

export function useClient(id: string) {
  const { data, ...query } = useQuery({
    queryKey: clientQueryKeys.detail(id),
    queryFn: () => clientService.getById(id),
    enabled: Boolean(id),
  });

  return { client: data?.data, ...query };
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreateClientDto) => clientService.create(dto),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.all }),
  });

  return { createClient: mutateAsync, ...query };
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateClientDto }) =>
      clientService.update(id, dto),
    onSuccess: (_response, { id }) => {
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.mine() });
    },
  });

  return { updateClient: mutateAsync, ...query };
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: clientService.delete,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: clientQueryKeys.all }),
  });

  return { deleteClient: mutateAsync, ...query };
}
