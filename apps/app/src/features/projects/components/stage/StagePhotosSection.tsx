import { useState } from "react";

import { ImagePlus } from "lucide-react";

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
  useStagePhotos,
  type Photo,
} from "@/features/photos";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { FilePreviewModal } from "../shared/FilePreviewModal";
import { PhotoCard } from "../shared/PhotoCard";
import { PhotoFileInput } from "../shared/PhotoFileInput";

type StagePhotosSectionProps = {
  projectId: string;
  stageId: string;
  isStaff: boolean;
};

export function StagePhotosSection({
  projectId,
  stageId,
  isStaff,
}: StagePhotosSectionProps) {
  const { notify } = useToast();

  const { photos, isLoading, error, refetch } = useStagePhotos(stageId);

  const { createPhoto, isPending: isCreatePhotoPending } = useCreatePhoto();
  const { deletePhoto, isPending: isDeletePhotoPending } = useDeletePhoto();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [description, setDescription] = useState("");

  const [preview, setPreview] = useState<Photo | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);

  async function handleUpload(file?: File) {
    if (!file) return;

    try {
      await createPhoto({
        dto: {
          project_id: projectId,
          stage_id: stageId,
          description: description.trim() || null,
        },
        file,
      });

      setDescription("");
      notify.success("Foto adicionada.");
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
      notify.success("Foto excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader
        title="Imagens da etapa"
        description="Gerencie e visualize as imagens deste estágio."
        className="w-full"
        size="sm"
        actions={
          isStaff && (
            <Button onClick={() => setIsCreateOpen(true)} size="sm">
              <ImagePlus size={16} /> Adicionar foto
            </Button>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando fotos"
          description="Estamos buscando as fotos desta etapa."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar as fotos"
          description="Ocorreu um erro ao buscar as fotos desta etapa."
          onRetry={() => void refetch()}
        />
      ) : photos.length === 0 ? (
        <EmptyState
          title="Nenhuma foto"
          description="As fotos desta etapa aparecerão aqui."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo) => (
            <PhotoCard
              key={photo.id}
              id={photo.id}
              fetchFile={photoService.getFile}
              alt={photo.description || "Foto da etapa"}
              title={photo.description || "Foto da etapa"}
              createdAt={photo.created_at}
              onPreview={() => setPreview(photo)}
              onDelete={isStaff ? () => setPhotoToDelete(photo) : undefined}
              deletePending={isDeletePhotoPending}
              deleteLabel="Excluir foto"
              previewButtonText="Visualizar"
              previewButtonVariant="outline"
            />
          ))}
        </ul>
      )}

      <FilePreviewModal
        key={preview?.id ?? "closed"}
        isOpen={!!preview}
        title={preview?.description || "Foto da etapa"}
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
                title="Adicionar nova foto"
                description="Preencha a descrição (opcional) e escolha a foto desejada."
                size="sm"
              />

              <Input
                label="Descrição da foto"
                placeholder="Descrição da foto"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />

              <PhotoFileInput
                disabled={isCreatePhotoPending}
                className="self-end"
                onFileChange={(file) => void handleUpload(file)}
              >
                {isCreatePhotoPending ? <Loader /> : "Adicionar foto"}
              </PhotoFileInput>
            </div>
          </Modal>

          <ConfirmDialog
            isOpen={photoToDelete !== null}
            onClose={() => {
              if (!isDeletePhotoPending) setPhotoToDelete(null);
            }}
            onConfirm={handleDeletePhoto}
            title="Excluir foto?"
            description={`Deseja realmente excluir "${photoToDelete?.description || "esta foto"}"? Essa ação não poderá ser desfeita.`}
            confirmText="Excluir foto"
            variant="destructive"
          />
        </>
      )}
    </section>
  );
}
