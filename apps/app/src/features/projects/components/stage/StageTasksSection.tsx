import { ArrowUpRight, GripVertical } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  Button,
  EmptyState,
  ErrorFallback,
  Input,
  Loader,
  LoadingFallback,
  Modal,
  PageHeader,
  Select,
} from "@/components";
import {
  useCreateTask,
  useReorderTasks,
  useStageTasks,
  type CreateTaskDto,
} from "@/features/tasks";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { paths } from "@/routes/paths";
import { useStaffUsers } from "@/features/users";

import { normalizeProgress, workStatusConfig } from "../../utils";

type Props = {
  projectId: string;
  stageId: string;
  isStaff: boolean;
};

export function StageTasksSection({ projectId, stageId, isStaff }: Props) {
  const { notify } = useToast();

  const { tasks, isLoading, error, refetch } = useStageTasks(stageId);

  const { createTask, isPending: isCreateTaskPending } = useCreateTask();
  const { reorderTasks, isPending: isReordering } = useReorderTasks();
  const { staffUsers } = useStaffUsers(isStaff);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [draggedTaskId, setDraggedTaskId] = useState("");
  const [dragOverTaskId, setDragOverTaskId] = useState("");

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const dto: CreateTaskDto = {
      stage_id: stageId,
      title: taskTitle.trim(),
      weight: 1,
      progress: 0,
      status: "pending",
      assigned_to: assignedTo || null,
    };

    try {
      await createTask(dto);
      setTaskTitle("");
      setAssignedTo("");
      setIsCreateOpen(false);
      notify.success("Tarefa criada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function reorderTask(targetTaskId: string) {
    if (!draggedTaskId || draggedTaskId === targetTaskId || isReordering) {
      return;
    }

    const draggedIndex = tasks.findIndex((task) => task.id === draggedTaskId);
    const targetIndex = tasks.findIndex((task) => task.id === targetTaskId);

    if (draggedIndex < 0 || targetIndex < 0) return;

    const reordered = [...tasks];
    const [dragged] = reordered.splice(draggedIndex, 1);

    reordered.splice(targetIndex, 0, dragged);

    try {
      await reorderTasks({
        stageId,
        tasks: reordered.map((task) => task.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    } finally {
      setDraggedTaskId("");
      setDragOverTaskId("");
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Tarefas da etapa"
        description="Acompanhe o andamento e acesse os detalhes de cada tarefa."
        size="sm"
        actions={
          isStaff && (
            <Button size="sm" onClick={() => setIsCreateOpen(true)}>
              + Adicionar tarefa
            </Button>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando tarefas"
          description="Estamos buscando as tarefas desta etapa."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar as tarefas"
          description="Ocorreu um erro ao buscar as tarefas desta etapa."
          onRetry={() => void refetch()}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="Nenhuma tarefa"
          description={
            isStaff
              ? "Adicione a primeira tarefa para organizar esta etapa."
              : "Esta etapa ainda não possui tarefas."
          }
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task, index) => {
            const status = workStatusConfig[task.status];
            const StatusIcon = status.icon;
            const progress = normalizeProgress(task.progress);

            return (
              <Link
                key={task.id}
                to={paths.app.projects.task
                  .replace(":projectId", projectId)
                  .replace(":stageId", stageId)
                  .replace(":taskId", task.id)}
                draggable={isStaff && !isReordering}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", task.id);
                  setDraggedTaskId(task.id);
                }}
                onDragOver={(event) => {
                  if (!isStaff || !draggedTaskId) return;

                  event.preventDefault();
                  setDragOverTaskId(task.id);
                }}
                onDrop={(event) => {
                  if (!isStaff) return;

                  event.preventDefault();
                  void reorderTask(task.id);
                }}
                onDragEnd={() => {
                  setDraggedTaskId("");
                  setDragOverTaskId("");
                }}
                className={`group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-3 pr-10 transition-all duration-200 hover:border-primary/30 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none sm:gap-4 sm:p-4 sm:pr-12 ${
                  draggedTaskId === task.id
                    ? "opacity-40"
                    : dragOverTaskId === task.id
                      ? "border-primary ring-2 ring-primary/15"
                      : ""
                }`}
              >
                <div
                  className={`absolute inset-y-0 left-0 w-1 ${status.indicator}`}
                />

                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground tabular-nums transition-colors group-hover:bg-primary/5 group-hover:text-primary sm:size-10">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1 py-0.5">
                  <h3 className="truncate text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base">
                    {task.title}
                  </h3>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium sm:text-xs ${status.badgeColor}`}
                    >
                      <StatusIcon size={12} />
                      {status.label}
                    </span>

                    <span className="text-[11px] text-muted-foreground tabular-nums sm:text-xs">
                      {progress}% concluído
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {isStaff && (
                  <GripVertical
                    size={16}
                    className="absolute top-1/2 right-4.5 hidden -translate-y-1/2 cursor-grab text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 active:cursor-grabbing sm:block"
                    aria-hidden="true"
                  />
                )}

                <ArrowUpRight
                  size={17}
                  className="absolute top-4 right-4 text-muted-foreground/60 transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      )}

      {isStaff && (
        <Modal
          isOpen={isCreateOpen}
          onClose={() => {
            if (isCreateTaskPending) return;
            setIsCreateOpen(false);
            setTaskTitle("");
            setAssignedTo("");
          }}
        >
          <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
            <PageHeader
              title="Adicionar nova tarefa"
              description="Preencha o título da tarefa."
              size="sm"
            />

            <Input
              label="Nova tarefa"
              placeholder="Ex.: Preparar o terreno"
              required
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
            />

            <Select
              label="Responsável"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              disabled={isCreateTaskPending}
            >
              <option value="">Sem responsável</option>
              {staffUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>

            <Button
              type="submit"
              disabled={isCreateTaskPending || !taskTitle.trim()}
              className="self-end"
            >
              {isCreateTaskPending ? <Loader /> : "Adicionar tarefa"}
            </Button>
          </form>
        </Modal>
      )}
    </section>
  );
}
