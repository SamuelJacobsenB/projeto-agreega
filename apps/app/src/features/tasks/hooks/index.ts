import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { dashboardQueryKeys } from "@/features/dashboard/query-keys";

import { taskQueryKeys } from "../query-keys";
import { taskService } from "../task.service";
import type { CreateTaskDto, UpdateTaskDto } from "../types";

export function useStageTasks(stageId: string) {
  const { data, ...query } = useQuery({
    queryKey: taskQueryKeys.byStage(stageId),
    queryFn: () => taskService.listByStage(stageId),
    enabled: Boolean(stageId),
  });

  return { tasks: data?.data ?? [], ...query };
}

export function useTask(id: string) {
  const { data, ...query } = useQuery({
    queryKey: taskQueryKeys.detail(id),
    queryFn: () => taskService.getById(id),
    enabled: Boolean(id),
  });

  return { task: data?.data, ...query };
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  const { mutateAsync: createTask, ...mutation } = useMutation({
    mutationFn: (dto: CreateTaskDto) => taskService.create(dto),
    onSuccess: (_response, dto) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.byStage(dto.stage_id),
        }),
        queryClient.invalidateQueries({
          queryKey: dashboardQueryKeys.all,
        }),
      ]),
  });

  return { createTask, ...mutation };
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  const { mutateAsync: updateTask, ...mutation } = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTaskDto }) =>
      taskService.update(id, dto),
    onSuccess: (_response, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.detail(id),
        }),
        queryClient.invalidateQueries({
          queryKey: dashboardQueryKeys.all,
        }),
      ]),
  });

  return { updateTask, ...mutation };
}

export function useReorderTasks() {
  const queryClient = useQueryClient();

  const { mutateAsync: reorderTasks, ...mutation } = useMutation({
    mutationFn: ({ stageId, tasks }: { stageId: string; tasks: string[] }) =>
      taskService.reorder(stageId, tasks),
    onSuccess: (_response, { stageId }) =>
      queryClient.invalidateQueries({
        queryKey: taskQueryKeys.byStage(stageId),
      }),
  });

  return { reorderTasks, ...mutation };
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteTask, ...mutation } = useMutation({
    mutationFn: (id: string) => taskService.delete(id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: dashboardQueryKeys.all,
        }),
      ]),
  });

  return { deleteTask, ...mutation };
}
