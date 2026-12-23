import { useState } from "react";

import { ImagePlus } from "lucide-react";

import {
  ConfirmDialog,
  EmptyState,
  ErrorFallback,
  Loader,
  LoadingFallback,
  PageHeader,
} from "@/components";
import {
  type ProjectImage,
  projectImageService,
  useCreateProjectImage,
  useDeleteProjectImage,
  useProjectImages,
  useReorderProjectImages,
} from "@/features/project-images";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { FilePreviewModal } from "../shared/FilePreviewModal";
import { PhotoCard } from "../shared/PhotoCard";
import { PhotoFileInput } from "../shared/PhotoFileInput";

type Props = {
  projectId: string;
  isStaff: boolean;
};

export function ProjectGallery({ projectId, isStaff }: Props) {
  const { notify } = useToast();

  const { images, isLoading, error, refetch } = useProjectImages(projectId);

  const { createProjectImage, isPending: isCreatePending } =
    useCreateProjectImage();

  const { deleteProjectImage, isPending: isDeletePending } =
    useDeleteProjectImage();

  const { reorderProjectImages, isPending: isReorderPending } =
    useReorderProjectImages();

  const [preview, setPreview] = useState<ProjectImage | null>(null);
  const [imageToDelete, setImageToDelete] = useState<ProjectImage | null>(null);
  const [draggedImageId, setDraggedImageId] = useState("");
  const [dragOverImageId, setDragOverImageId] = useState("");

  async function upload(file?: File) {
    if (!file || isCreatePending) return;

    try {
      await createProjectImage({
        dto: { project_id: projectId },
        file,
      });

      notify.success("Imagem adicionada.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function remove() {
    if (!imageToDelete) return;

    try {
      await deleteProjectImage(imageToDelete.id);

      if (preview?.id === imageToDelete.id) {
        setPreview(null);
      }

      setImageToDelete(null);
      notify.success("Imagem excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function reorderImage(targetImageId: string) {
    if (
      !draggedImageId ||
      draggedImageId === targetImageId ||
      isReorderPending
    ) {
      return;
    }

    const draggedIndex = images.findIndex(
      (image) => image.id === draggedImageId,
    );

    const targetIndex = images.findIndex((image) => image.id === targetImageId);

    if (draggedIndex < 0 || targetIndex < 0) return;

    const reordered = [...images];
    const [dragged] = reordered.splice(draggedIndex, 1);

    reordered.splice(targetIndex, 0, dragged);

    try {
      await reorderProjectImages({
        projectId,
        images: reordered.map((image) => image.id),
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    } finally {
      setDraggedImageId("");
      setDragOverImageId("");
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Imagens do projeto"
        description="Gerencie e visualize as imagens do projeto."
        className="w-full"
        size="sm"
        actions={
          isStaff && (
            <PhotoFileInput
              disabled={isCreatePending}
              onFileChange={(file) => void upload(file)}
              size="sm"
            >
              {isCreatePending ? (
                <Loader />
              ) : (
                <>
                  <ImagePlus size={16} />
                  Adicionar imagem
                </>
              )}
            </PhotoFileInput>
          )
        }
      />

      {isLoading ? (
        <LoadingFallback
          compact
          title="Carregando imagens"
          description="Estamos buscando as imagens deste projeto."
        />
      ) : error ? (
        <ErrorFallback
          compact
          title="Não foi possível carregar as imagens"
          description="Ocorreu um erro ao buscar as imagens do projeto."
          onRetry={() => void refetch()}
        />
      ) : images.length === 0 ? (
        <EmptyState
          title="Nenhuma imagem"
          description="Adicione imagens para montar a galeria do projeto."
        />
      ) : (
        <>
          {isStaff && (
            <p className="text-xs text-muted-foreground">
              Arraste as imagens para alterar a ordem da galeria. A primeira
              imagem será utilizada como capa do projeto.
            </p>
          )}

          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {images.map((image, index) => (
              <PhotoCard
                key={image.id}
                id={image.id}
                fetchFile={projectImageService.getFile}
                alt={`Imagem ${index + 1} do projeto`}
                title={`Imagem ${index + 1}`}
                createdAt={image.created_at}
                badge={index === 0 ? "CAPA" : undefined}
                onPreview={() => setPreview(image)}
                onDelete={isStaff ? () => setImageToDelete(image) : undefined}
                deletePending={isDeletePending}
                deleteLabel={`Excluir imagem ${index + 1}`}
                reorder={
                  isStaff
                    ? {
                        disabled: isReorderPending,
                        isDragging: draggedImageId === image.id,
                        isDragOver: dragOverImageId === image.id,
                        onDragStart: () => setDraggedImageId(image.id),
                        onDragOver: () => {
                          if (draggedImageId) {
                            setDragOverImageId(image.id);
                          }
                        },
                        onDrop: () => void reorderImage(image.id),
                        onDragEnd: () => {
                          setDraggedImageId("");
                          setDragOverImageId("");
                        },
                      }
                    : undefined
                }
              />
            ))}
          </ul>
        </>
      )}

      <FilePreviewModal
        key={preview?.id ?? "closed"}
        isOpen={!!preview}
        title={preview ? `Imagem ${images.indexOf(preview) + 1}` : ""}
        requestKey={preview?.id}
        fetchFile={() =>
          preview
            ? projectImageService.getFile(preview.id)
            : Promise.resolve(new Blob())
        }
        onClose={() => setPreview(null)}
      />

      {isStaff && (
        <ConfirmDialog
          isOpen={imageToDelete !== null}
          onClose={() => {
            if (!isDeletePending) setImageToDelete(null);
          }}
          onConfirm={remove}
          title="Excluir imagem?"
          description="Deseja realmente excluir esta imagem do projeto? Essa ação não poderá ser desfeita."
          confirmText="Excluir imagem"
          variant="destructive"
        />
      )}
    </section>
  );
}
