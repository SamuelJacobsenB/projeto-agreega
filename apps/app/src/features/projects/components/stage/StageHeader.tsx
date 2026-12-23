import { Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Button,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
  Textarea,
} from "@/components";
import {
  useDeleteStage,
  useUpdateStage,
  type Stage,
  type StageStatus,
} from "@/features/stages";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { workStatusConfig } from "../../utils";

type StageHeaderProps = {
  stage: Stage;
  projectPath: string;
  isStaff: boolean;
};

export function StageHeader({ stage, projectPath, isStaff }: StageHeaderProps) {
  const navigate = useNavigate();

  const { notify } = useToast();

  const { deleteStage, isPending: isDeletePending } = useDeleteStage();
  const { updateStage, isPending: isUpdatePending } = useUpdateStage();

  const [editing, setEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [name, setName] = useState(stage.name);
  const [description, setDescription] = useState(stage.description ?? "");
  const [status, setStatus] = useState<StageStatus>(stage.status);

  const currentStatus = workStatusConfig[stage.status];
  const StatusIcon = currentStatus.icon;

  async function handleRemove() {
    try {
      await deleteStage(stage.id);
      setIsDeleteDialogOpen(false);
      notify.success("Etapa excluída.");
      navigate(projectPath);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) return;

    try {
      await updateStage({
        id: stage.id,
        dto: {
          name: trimmedName,
          description: description.trim() || null,
          status,
        },
      });

      setEditing(false);
      notify.success("Etapa atualizada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  function startEditing() {
    setName(stage.name);
    setDescription(stage.description ?? "");
    setStatus(stage.status);
    setEditing(true);
  }

  function cancelEditing() {
    if (isUpdatePending) return;

    setName(stage.name);
    setDescription(stage.description ?? "");
    setStatus(stage.status);
    setEditing(false);
  }

  return (
    <>
      <header className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <PageHeader
          title={editing ? "Editar etapa" : stage.name}
          description={
            editing
              ? "Atualize as informações e o status desta etapa."
              : stage.description || "Esta etapa ainda não possui descrição."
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
              label="Nome da etapa"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isUpdatePending}
            />

            <Textarea
              label="Descrição"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              disabled={isUpdatePending}
            />

            <Select
              label="Status"
              value={status}
              onChange={(event) => setStatus(event.target.value as StageStatus)}
              disabled={isUpdatePending}
            >
              {Object.entries(workStatusConfig).map(([value, config]) => (
                <option key={value} value={value}>
                  {config.label}
                </option>
              ))}
            </Select>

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
                disabled={isUpdatePending || !name.trim()}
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
        onConfirm={handleRemove}
        title="Excluir etapa?"
        description={`Deseja realmente excluir a etapa "${stage.name}"? Essa ação não poderá ser desfeita.`}
        confirmText="Excluir etapa"
        variant="destructive"
      />
    </>
  );
}
