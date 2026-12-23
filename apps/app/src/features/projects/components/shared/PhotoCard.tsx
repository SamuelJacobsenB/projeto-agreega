import { Eye, GripVertical, ImagePlus, Trash2 } from "lucide-react";

import { Button } from "@/components";
import { useObjectUrl } from "@/hooks";

type ReorderProps = {
  disabled?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
};

type Props = {
  id: string;
  fetchFile: (id: string) => Promise<Blob>;
  alt: string;
  title: string;
  createdAt?: string;
  badge?: string;
  onPreview: () => void;
  onDelete?: () => void;
  deletePending?: boolean;
  deleteLabel?: string;
  previewButtonText?: string;
  previewButtonVariant?: "ghost" | "outline";
  reorder?: ReorderProps;
};

export function PhotoCard({
  id,
  fetchFile,
  alt,
  title,
  createdAt,
  badge,
  onPreview,
  onDelete,
  deletePending = false,
  deleteLabel = "Excluir imagem",
  previewButtonText,
  previewButtonVariant = "ghost",
  reorder,
}: Props) {
  const {
    url: resolvedSrc,
    error: hasError,
    markError,
  } = useObjectUrl(() => fetchFile(id), id);

  const isDraggable = !!reorder && !reorder.disabled;
  return (
    <li
      draggable={isDraggable}
      onDragStart={(event) => {
        if (!reorder || reorder.disabled) return;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", id);
        reorder.onDragStart();
      }}
      onDragOver={(event) => {
        if (!reorder || reorder.disabled) return;
        event.preventDefault();
        reorder.onDragOver();
      }}
      onDrop={(event) => {
        if (!reorder || reorder.disabled) return;
        event.preventDefault();
        reorder.onDrop();
      }}
      onDragEnd={() => reorder?.onDragEnd()}
      className={`group overflow-hidden rounded-xl border bg-card transition-all ${
        reorder?.isDragging
          ? "border-primary opacity-40"
          : reorder?.isDragOver
            ? "border-primary ring-2 ring-primary/20"
            : "border-border hover:border-border/80 hover:shadow-sm"
      } ${isDraggable ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={onPreview}
          aria-label={`Visualizar ${title}`}
          className="group/image relative block aspect-4/3 w-full overflow-hidden bg-muted"
        >
          {resolvedSrc && !hasError ? (
            <img
              src={resolvedSrc}
              alt={alt}
              className="size-full object-cover transition-transform duration-300 group-hover/image:scale-[1.03]"
              loading="lazy"
              onError={markError}
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <ImagePlus
                size={32}
                strokeWidth={1.5}
                className="text-muted-foreground/50"
              />
            </div>
          )}

          {resolvedSrc && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover/image:bg-black/30">
              <span className="flex size-10 scale-90 items-center justify-center rounded-full bg-white/90 text-gray-900 opacity-0 shadow-sm transition-all group-hover/image:scale-100 group-hover/image:opacity-100">
                <Eye size={18} />
              </span>
            </div>
          )}
        </button>

        {badge && (
          <span className="absolute top-3 left-3 rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold tracking-wide text-primary-foreground shadow-sm">
            {badge}
          </span>
        )}

        {reorder && !reorder.disabled && (
          <span className="absolute top-3 right-3 hidden size-8 items-center justify-center rounded-lg bg-black/50 text-white backdrop-blur-sm transition-all duration-100 group-hover:flex">
            <GripVertical size={16} />
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 p-3.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{title}</p>
          {createdAt && (
            <time className="mt-1 block text-xs text-muted-foreground">
              {new Date(createdAt).toLocaleDateString("pt-BR")}
            </time>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant={previewButtonVariant}
            size="sm"
            onClick={onPreview}
            aria-label={`Visualizar ${title}`}
            title={previewButtonText ? undefined : "Visualizar"}
          >
            <Eye size={14} aria-hidden="true" />
            {previewButtonText}
          </Button>

          {onDelete && (
            <Button
              type="button"
              variant="ghost_destructive"
              size="sm"
              disabled={deletePending}
              onClick={onDelete}
              aria-label={deleteLabel}
              title={deleteLabel}
            >
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
