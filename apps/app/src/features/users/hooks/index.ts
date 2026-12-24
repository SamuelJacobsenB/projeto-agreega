import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userQueryKeys } from "../query-keys";
import type { UpdateUserDto } from "../types";
import { userService } from "../user.service";

export function useMyUser() {
  return useQuery({
    queryKey: userQueryKeys.mine(),
    queryFn: userService.getMine,
  });
}

export function useUsers() {
  const { data, ...query } = useQuery({
    queryKey: userQueryKeys.lists(),
    queryFn: userService.list,
  });

  return { users: data?.data ?? [], ...query };
}

export function useStaffUsers(enabled = true) {
  const { data, ...query } = useQuery({
    queryKey: userQueryKeys.staff(),
    queryFn: userService.listStaff,
    enabled,
  });

  return { staffUsers: data?.data ?? [], ...query };
}

export function useUsersByClient(clientId: string) {
  const query = useQuery({
    queryKey: userQueryKeys.byClient(clientId),
    queryFn: () => userService.listByClient(clientId),
    enabled: Boolean(clientId),
  });

  return {
    users: query.data?.data ?? [],
  };
}

export function useUser(id: string) {
  const { data, ...query } = useQuery({
    queryKey: userQueryKeys.detail(id),
    queryFn: () => userService.getById(id),
    enabled: Boolean(id),
  });

  return { user: data?.data, ...query };
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) =>
      userService.update(id, dto),
    onSuccess: (_response, { id }) => {
      queryClient.invalidateQueries({ queryKey: userQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userQueryKeys.mine() });
    },
  });

  return { updateUser: mutateAsync, ...query };
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userService.delete,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all }),
  });
}
