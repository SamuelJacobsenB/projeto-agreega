import type { Stage } from "@/features/stages/types";

import type { ProjectStatus } from "../types";

export function normalizeProgress(value: number | string | null | undefined) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) return 0;

  return Math.min(100, Math.max(0, numericValue));
}

export function calculateProjectProgress(
  projectStatus: ProjectStatus,
  stages: Stage[],
) {
  if (projectStatus === "completed") return 100;

  const activeStages = stages.filter((stage) => stage.status !== "cancelled");
  const activeWeight = activeStages.reduce(
    (total, stage) => total + Number(stage.weight),
    0,
  );

  if (activeWeight === 0) return null;

  const completedWeight = activeStages
    .filter((stage) => stage.status === "completed")
    .reduce((total, stage) => total + Number(stage.weight), 0);

  const progress = (completedWeight / activeWeight) * 100;

  return Number.isFinite(progress) ? Math.round(progress) : null;
}
