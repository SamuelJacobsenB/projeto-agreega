import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { dashboardQueryKeys } from "@/features/dashboard/query-keys";

import { stageQueryKeys } from "../query-keys";
import { stageService } from "../stage.service";
import type { CreateStageDto, UpdateStageDto } from "../types";

export function useProjectStages(projectId: string) {
  const { data, ...query } = useQuery({
    queryKey: stageQueryKeys.byProject(projectId),
    queryFn: () => stageService.listByProject(projectId),
    enabled: Boolean(projectId),
  });

  return { stages: data?.data || [], ...query };
}

export function useStage(id: string) {
  const { data, ...query } = useQuery({
    queryKey: stageQueryKeys.detail(id),
    queryFn: () => stageService.getById(id),
    enabled: Boolean(id),
  });

  return { stage: data?.data, ...query };
}

export function useCreateStage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreateStageDto) => stageService.create(dto),
    onSuccess: (_response, dto) =>
      queryClient.invalidateQueries({
        queryKey: stageQueryKeys.byProject(dto.project_id),
      }),
  });

  return { createStage: mutateAsync, ...query };
}

export function useUpdateStage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStageDto }) =>
      stageService.update(id, dto),
    onSuccess: (_response, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: stageQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: stageQueryKeys.detail(id) }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });

  return { updateStage: mutateAsync, ...query };
}

export function useReorderStages() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: ({
      projectId,
      stages,
    }: {
      projectId: string;
      stages: string[];
    }) => stageService.reorder(projectId, stages),
    onSuccess: (_response, { projectId }) =>
      queryClient.invalidateQueries({
        queryKey: stageQueryKeys.byProject(projectId),
      }),
  });

  return { reorderStages: mutateAsync, ...query };
}

export function useDeleteStage() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: stageService.delete,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: stageQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });

  return { deleteStage: mutateAsync, ...query };
}
