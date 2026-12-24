import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { CalendarDays, Pencil, Trash2 } from "lucide-react";

import {
  Button,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components";
import {
  useDeleteTask,
  useUpdateTask,
  type Task,
  type TaskStatus,
} from "@/features/tasks";
import { useStaffUsers } from "@/features/users";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { formatDate, workStatusConfig } from "../../utils";

type Props = {
  task: Task;
  stagePath: string;
  isStaff: boolean;
};

export function TaskHeader({ task, stagePath, isStaff }: Props) {
  const navigate = useNavigate();

  const { notify } = useToast();

  const { deleteTask, isPending: isDeletePending } = useDeleteTask();
  const { updateTask, isPending: isUpdatePending } = useUpdateTask();
  const { staffUsers } = useStaffUsers(isStaff);

  const [editing, setEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [progress, setProgress] = useState(String(task.progress));
  const [assignedTo, setAssignedTo] = useState(task.assigned_to ?? "");

  const currentStatus = workStatusConfig[task.status];
  const StatusIcon = currentStatus.icon;

  const formattedDueDate = task.due_date ? formatDate(task.due_date) : null;

  function startEditing() {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setStatus(task.status);
    setProgress(String(task.progress));
    setAssignedTo(task.assigned_to ?? "");
    setEditing(true);
  }

  function cancelEditing() {
    if (isUpdatePending) return;

    setTitle(task.title);
    setDescription(task.description ?? "");
    setStatus(task.status);
    setProgress(String(task.progress));
    setAssignedTo(task.assigned_to ?? "");
    setEditing(false);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const numericProgress = Number(progress);

    if (
      !trimmedTitle ||
      !Number.isFinite(numericProgress) ||
      numericProgress < 0 ||
      numericProgress > 100
    ) {
      return;
    }

    try {
      await updateTask({
        id: task.id,
        dto: {
          title: trimmedTitle,
          description: description.trim() || null,
          status,
          progress: numericProgress,
          assigned_to: assignedTo || null,
        },
      });

      setEditing(false);
      notify.success("Tarefa atualizada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleDelete() {
    try {
      await deleteTask(task.id);

      setIsDeleteDialogOpen(false);
      notify.success("Tarefa excluída.");
      navigate(stagePath);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <>
      <header className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <PageHeader
          title={editing ? "Editar tarefa" : task.title}
          description={
            editing
              ? "Atualize as informações e o andamento desta tarefa."
              : task.description || "Esta tarefa ainda não possui descrição."
          }
          actions={
            !editing && (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium ${currentStatus.badgeColor}`}
                >
                  <StatusIcon size={14} />
                  {currentStatus.label}
                </span>

                {formattedDueDate && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays size={14} />
                    {formattedDueDate}
                  </span>
                )}

                {isStaff && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isUpdatePending || isDeletePending}
                      onClick={startEditing}
                    >
                      <Pencil size={14} />
                      Editar
                    </Button>

                    <Button
                      type="button"
                      variant="ghost_destructive"
                      size="sm"
                      disabled={isDeletePending || isUpdatePending}
                      onClick={() => setIsDeleteDialogOpen(true)}
                    >
                      <Trash2 size={14} />
                      Excluir
                    </Button>
                  </>
                )}
              </>
            )
          }
        />

        {editing && (
          <form
            onSubmit={handleSave}
            className="space-y-4 border-t border-border pt-5"
          >
            <Input
              label="Título"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={isUpdatePending}
            />

            <Select
              label="Responsável"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              disabled={isUpdatePending}
            >
              <option value="">Sem responsável</option>
              {staffUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>

            <Textarea
              label="Descrição"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              disabled={isUpdatePending}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TaskStatus)
                }
                disabled={isUpdatePending}
              >
                {Object.entries(workStatusConfig).map(([value, config]) => (
                  <option key={value} value={value}>
                    {config.label}
                  </option>
                ))}
              </Select>

              <Input
                label="Progresso (%)"
                type="number"
                min="0"
                max="100"
                required
                value={progress}
                onChange={(event) => setProgress(event.target.value)}
                disabled={isUpdatePending}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdatePending}
                onClick={cancelEditing}
              >
                Cancelar
              </Button>

              <Button
                type="submit"
                size="sm"
                disabled={
                  isUpdatePending ||
                  !title.trim() ||
                  !Number.isFinite(Number(progress)) ||
                  Number(progress) < 0 ||
                  Number(progress) > 100
                }
              >
                {isUpdatePending ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </form>
        )}
      </header>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          if (!isDeletePending) setIsDeleteDialogOpen(false);
        }}
        onConfirm={handleDelete}
        title="Excluir tarefa?"
        description={`Deseja realmente excluir a tarefa "${task.title}"? Essa ação não poderá ser desfeita.`}
        confirmText="Excluir tarefa"
        variant="destructive"
      />
    </>
  );
}
