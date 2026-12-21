import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { dashboardQueryKeys } from "@/features/dashboard/query-keys";

import { projectService } from "../project.service";
import { projectQueryKeys } from "../query-keys";
import type { CreateProjectDto, UpdateProjectDto } from "../types";

export function useProjects() {
  const { data, ...query } = useQuery({
    queryKey: projectQueryKeys.lists(),
    queryFn: projectService.list,
  });

  return { projects: data?.data || [], ...query };
}

export function useProject(id: string) {
  const { data, ...query } = useQuery({
    queryKey: projectQueryKeys.detail(id),
    queryFn: () => projectService.getById(id),
    enabled: Boolean(id),
  });

  return { project: data?.data, ...query };
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { mutateAsync, ...query } = useMutation({
    mutationFn: (dto: CreateProjectDto) => projectService.create(dto),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });

  return { createProject: mutateAsync, ...query };
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateProjectDto }) =>
      projectService.update(id, dto),
    onSuccess: (_response, { id }) => {
      queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.delete,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });
}
