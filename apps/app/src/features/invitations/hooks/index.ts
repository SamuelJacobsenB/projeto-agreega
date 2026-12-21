import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { invitationService } from "../invitation.service";
import { invitationQueryKeys } from "../query-keys";
import type { AcceptInvitationDto, CreateInvitationDto } from "../types";

export function useInvitations() {
  const { data, ...query } = useQuery({
    queryKey: invitationQueryKeys.list(),
    queryFn: invitationService.list,
  });

  return { invitations: data?.data || [], ...query };
}

export function useCreateInvitation() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreateInvitationDto) => invitationService.create(dto),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: invitationQueryKeys.all }),
  });

  return { createInvitation: mutateAsync, ...query };
}

export function useAcceptInvitation() {
  const { mutateAsync: acceptInvitation, isPending } = useMutation({
    mutationFn: (dto: AcceptInvitationDto) => invitationService.accept(dto),
  });

  return { acceptInvitation, isPending };
}

export function useDeleteInvitation() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: invitationService.delete,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: invitationQueryKeys.all }),
  });

  return { deleteInvitation: mutateAsync, ...query };
}
