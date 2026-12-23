import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { paymentService } from "../payment.service";
import { paymentQueryKeys } from "../query-keys";
import type { CreatePaymentDto, UpdatePaymentDto } from "../types";

export function useProjectPayments(projectId: string) {
  const { data, ...query } = useQuery({
    queryKey: paymentQueryKeys.byProject(projectId),
    queryFn: () => paymentService.listByProject(projectId),
    enabled: Boolean(projectId),
  });

  return { payments: data?.data || [], ...query };
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreatePaymentDto) => paymentService.create(dto),
    onSuccess: (_response, dto) =>
      queryClient.invalidateQueries({
        queryKey: paymentQueryKeys.byProject(dto.project_id),
      }),
  });

  return { createPayment: mutateAsync, ...query };
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePaymentDto }) =>
      paymentService.update(id, dto),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all }),
  });

  return { updatePayment: mutateAsync, ...query };
}
