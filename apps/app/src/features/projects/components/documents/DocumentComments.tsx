import { useState, type FormEvent } from "react";

import { ChevronDown, MessageSquare } from "lucide-react";

import { Button, ErrorFallback, LoadingFallback, Textarea } from "@/components";
import {
  useCreateDocumentComment,
  useDeleteDocumentComment,
  useDocumentComments,
  useUpdateDocumentComment,
} from "@/features/document-comments";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";

type Props = {
  versionId?: string;
  versionNumber?: number;
  isStaff?: boolean;
  variant?: "details" | "panel";
};

export function DocumentComments({
  versionId,
  versionNumber,
  isStaff = false,
  variant = "details",
}: Props) {
  const { session } = useAuth();
  const { notify } = useToast();

  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState("");
  const [editingContent, setEditingContent] = useState("");

  const { comments, isLoading, error, refetch } = useDocumentComments(
    versionId ?? "",
  );
  const { createDocumentComment, isPending: isCreatingComment } =
    useCreateDocumentComment();
  const { deleteDocumentComment, isPending: isDeletingComment } =
    useDeleteDocumentComment();
  const { updateDocumentComment, isPending: isUpdatingComment } =
    useUpdateDocumentComment();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || !versionId) return;

    try {
      await createDocumentComment({
        versionId,
        dto: {
          content: trimmedContent,
        },
      });

      setContent("");
      notify.success("Comentário adicionado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function removeComment(id: string) {
    if (!versionId) return;

    try {
      await deleteDocumentComment({
        versionId,
        id,
      });

      notify.success("Comentário excluído.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }

  }

  async function saveComment(id: string) {
    if (!versionId || !editingContent.trim()) return;

    try {
      await updateDocumentComment({
        versionId,
        id,
        dto: { content: editingContent.trim() },
      });

      setEditingCommentId("");
      setEditingContent("");
      notify.success("Comentário atualizado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  const commentsBody = !versionId ? (
    <p className="py-4 text-center text-sm text-muted-foreground">
      Envie uma versão para habilitar os comentários.
    </p>
  ) : isLoading ? (
    <LoadingFallback
      compact
      title="Carregando comentários"
      description="Estamos buscando os comentários desta versão."
    />
  ) : error ? (
    <ErrorFallback
      compact
      title="Não foi possível carregar os comentários"
      description="Ocorreu um erro ao buscar os comentários desta versão."
      onRetry={() => void refetch()}
    />
  ) : (
    <>
      {comments.length === 0 ? (
        <p className="rounded-lg bg-muted/30 px-3 py-5 text-center text-sm text-muted-foreground">
          Nenhum comentário nesta versão.
        </p>
      ) : (
        <div
          className={
            variant === "panel"
              ? "min-h-0 flex-1 space-y-2 overflow-y-auto pr-1"
              : "max-h-72 space-y-2 overflow-y-auto pr-1"
          }
        >
          {comments.map((comment) => {
            const canManage =
              isStaff || comment.user_id === session?.user?.id;
            const isEditing = editingCommentId === comment.id;

            return (
              <div
                key={comment.id}
                className="rounded-lg bg-muted/40 px-3 py-3"
              >
                {isEditing ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveComment(comment.id);
                    }}
                    className="space-y-2"
                  >
                    <Textarea
                      label="Editar comentário"
                      hideLabel
                      required
                      maxLength={500}
                      rows={2}
                      value={editingContent}
                      onChange={(event) =>
                        setEditingContent(event.target.value)
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUpdatingComment}
                        onClick={() => {
                          setEditingCommentId("");
                          setEditingContent("");
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={
                          isUpdatingComment || !editingContent.trim()
                        }
                      >
                        {isUpdatingComment ? "Salvando..." : "Salvar"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <p className="wrap-break-words text-sm leading-relaxed whitespace-pre-wrap">
                    {comment.content}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <time className="text-xs text-muted-foreground">
                    {new Date(comment.created_at).toLocaleString("pt-BR")}
                  </time>

                  {canManage && !isEditing && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isUpdatingComment}
                        onClick={() => {
                          setEditingCommentId(comment.id);
                          setEditingContent(comment.content);
                        }}
                        className="text-xs font-medium text-primary transition-opacity hover:opacity-70 disabled:opacity-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={isDeletingComment}
                        onClick={() => void removeComment(comment.id)}
                        className="text-xs font-medium text-destructive transition-opacity hover:opacity-70 disabled:opacity-50"
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form
        onSubmit={submit}
        className={`flex flex-col gap-2 sm:flex-row sm:items-end ${
          variant === "panel" ? "mt-auto" : ""
        }`}
      >
        <div className="min-w-0 flex-1">
          <Textarea
            label="Adicionar comentário"
            hideLabel
            required
            maxLength={500}
            rows={2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Escreva um comentário..."
          />
        </div>

        <Button
          type="submit"
          size="sm"
          className="w-full sm:w-auto"
          disabled={isCreatingComment || !content.trim()}
        >
          {isCreatingComment ? "Enviando..." : "Comentar"}
        </Button>
      </form>
    </>
  );

  if (variant === "panel") {
    return (
      <section className="flex h-full min-h-0 flex-col bg-card">
        <header className="flex items-center gap-3 border-b border-border px-4 py-3">
          <MessageSquare
            size={18}
            className="shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="min-w-0 flex-1 text-sm font-semibold">Comentários</h2>
          <span className="text-xs text-muted-foreground">
            {versionNumber ? `Versão ${versionNumber}` : "Sem versão"}
          </span>
        </header>

        <div className="flex min-h-0 flex-1 flex-col p-4">{commentsBody}</div>
      </section>
    );
  }

  return (
    <details className="group/section overflow-hidden rounded-lg border border-border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 transition-colors hover:bg-muted/30 sm:px-4 [&::-webkit-details-marker]:hidden">
        <MessageSquare
          size={17}
          className="shrink-0 text-muted-foreground"
          aria-hidden="true"
        />

        <span className="min-w-0 flex-1 text-sm font-medium">Comentários</span>

        <span className="text-xs text-muted-foreground">
          {versionNumber ? `Versão ${versionNumber}` : "Sem versão"}
        </span>

        <ChevronDown
          size={16}
          className="shrink-0 text-muted-foreground transition-transform group-open/section:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-4 border-t border-border p-3 sm:p-4">
        {commentsBody}
      </div>
    </details>
  );
}
