import { useState, type FormEvent } from "react";

import { ChevronDown, MessageSquare } from "lucide-react";

import { Button, ErrorFallback, LoadingFallback, Textarea } from "@/components";
import {
  useCreateDocumentComment,
  useDeleteDocumentComment,
  useDocumentComments,
} from "@/features/document-comments";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";

type Props = {
  versionId?: string;
  versionNumber?: number;
};

export function DocumentComments({ versionId, versionNumber }: Props) {
  const { session } = useAuth();
  const { notify } = useToast();

  const [content, setContent] = useState("");

  const query = useDocumentComments(versionId ?? "");
  const createComment = useCreateDocumentComment();
  const deleteComment = useDeleteDocumentComment();

  const comments = query.data?.data ?? [];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || !versionId) return;

    try {
      await createComment.mutateAsync({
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
      await deleteComment.mutateAsync({
        versionId,
        id,
      });

      notify.success("Comentário excluído.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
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
        {!versionId ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Envie uma versão para habilitar os comentários.
          </p>
        ) : query.isLoading ? (
          <LoadingFallback
            compact
            title="Carregando comentários"
            description="Estamos buscando os comentários desta versão."
          />
        ) : query.error ? (
          <ErrorFallback
            compact
            title="Não foi possível carregar os comentários"
            description="Ocorreu um erro ao buscar os comentários desta versão."
            onRetry={() => void query.refetch()}
          />
        ) : (
          <>
            {comments.length === 0 ? (
              <p className="rounded-lg bg-muted/30 px-3 py-5 text-center text-sm text-muted-foreground">
                Nenhum comentário nesta versão.
              </p>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-lg bg-muted/40 px-3 py-3"
                  >
                    <p className="wrap-break-words text-sm leading-relaxed whitespace-pre-wrap">
                      {comment.content}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <time className="text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleString("pt-BR")}
                      </time>

                      {comment.user_id === session?.user?.id && (
                        <button
                          type="button"
                          disabled={deleteComment.isPending}
                          onClick={() => void removeComment(comment.id)}
                          className="text-xs font-medium text-destructive transition-opacity hover:opacity-70 disabled:opacity-50"
                        >
                          Excluir
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={submit}
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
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
                disabled={createComment.isPending || !content.trim()}
              >
                {createComment.isPending ? "Enviando..." : "Comentar"}
              </Button>
            </form>
          </>
        )}
      </div>
    </details>
  );
}
