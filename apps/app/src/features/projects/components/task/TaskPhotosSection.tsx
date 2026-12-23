import { ImagePlus } from "lucide-react";
import { useState } from "react";

import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorFallback,
  Input,
  Loader,
  LoadingFallback,
  Modal,
  PageHeader,
} from "@/components";
import {
  photoService,
  useCreatePhoto,
  useDeletePhoto,
  useTaskPhotos,
  type Photo,
} from "@/features/photos";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { FilePreviewModal } from "../shared/FilePreviewModal";
import { PhotoCard } from "../shared/PhotoCard";
import { PhotoFileInput } from "../shared/PhotoFileInput";

type TaskPhotosSectionProps = {
  projectId: string;
  stageId: string;
  taskId: string;
  isStaff: boolean;
};

export function TaskPhotosSection({
  projectId,
  stageId,
  taskId,
  isStaff,
}: TaskPhotosSectionProps) {
  const { photos, isLoading, error, refetch } = useTaskPhotos(taskId);
  const { createPhoto, isPending: isCreatePhotoPending } = useCreatePhoto();
  const { deletePhoto, isPending: isDeletePhotoPending } = useDeletePhoto();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [preview, setPreview] = useState<Photo | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const { notify } = useToast();

  async function handleUpload(file?: File) {
    if (!file) return;

    try {
      await createPhoto({
        dto: {
          project_id: projectId,
          stage_id: stageId,
          task_id: taskId,
          description: description.trim() || null,
        },
        file,
      });
      setDescription("");
      notify.success("Imagem adicionada à tarefa.");
      setIsCreateOpen(false);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleDeletePhoto() {
    if (!photoToDelete) return;

    try {
      await deletePhoto(photoToDelete.id);
      setPhotoToDelete(null);
      notify.success("Imagem excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader
        title="Imagens da tarefa"
        description="Gerencie e visualize as imagens desta tarefa."
        className="w-full"
        size="sm"
        actions={
          isStaff && (
            <Button size="sm" onClick={() => setIsCreateOpen(true)}>
              <ImagePlus size={16} /> Adicionar foto
            </Button>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando imagens"
          description="Estamos buscando as imagens desta tarefa."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar as imagens"
          description="Ocorreu um erro ao buscar as imagens desta tarefa."
          onRetry={() => void refetch()}
        />
      ) : photos.length === 0 ? (
        <EmptyState
          title="Nenhuma imagem"
          description="As imagens desta tarefa aparecerão aqui."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo) => (
            <PhotoCard
              key={photo.id}
              id={photo.id}
              fetchFile={photoService.getFile}
              alt={photo.description || "Imagem da tarefa"}
              title={photo.description || "Imagem da tarefa"}
              createdAt={photo.created_at}
              onPreview={() => setPreview(photo)}
              onDelete={isStaff ? () => setPhotoToDelete(photo) : undefined}
              deletePending={isDeletePhotoPending}
              deleteLabel="Excluir imagem"
              previewButtonText="Visualizar"
              previewButtonVariant="outline"
            />
          ))}
        </ul>
      )}

      <FilePreviewModal
        key={preview?.id ?? "closed"}
        isOpen={!!preview}
        title={preview?.description || "Imagem da tarefa"}
        fetchFile={() =>
          preview
            ? photoService.getFile(preview.id)
            : Promise.resolve(new Blob())
        }
        onClose={() => setPreview(null)}
      />

      {isStaff && (
        <>
          <Modal
            isOpen={isCreateOpen}
            onClose={() => {
              if (isCreatePhotoPending) return;
              setIsCreateOpen(false);
              setDescription("");
            }}
          >
            <div className="flex flex-col gap-4">
              <PageHeader
                title="Adicionar nova imagem"
                description="Preencha a descrição (opcional) e escolha a imagem desejada."
                size="sm"
              />

              <Input
                label="Descrição da imagem"
                placeholder="Descrição da imagem"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={isCreatePhotoPending}
              />

              <PhotoFileInput
                disabled={isCreatePhotoPending}
                className="self-end"
                onFileChange={(file) => void handleUpload(file)}
              >
                {isCreatePhotoPending ? <Loader /> : "Adicionar imagem"}
              </PhotoFileInput>
            </div>
          </Modal>

          <ConfirmDialog
            isOpen={photoToDelete !== null}
            onClose={() => {
              if (!isDeletePhotoPending) setPhotoToDelete(null);
            }}
            onConfirm={handleDeletePhoto}
            title="Excluir imagem?"
            description={`Deseja realmente excluir "${photoToDelete?.description || "esta imagem"}"? Essa ação não poderá ser desfeita.`}
            confirmText="Excluir imagem"
            variant="destructive"
          />
        </>
      )}
    </section>
  );
}
