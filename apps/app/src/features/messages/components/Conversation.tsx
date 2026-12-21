import { useEffect, useRef, useState, type FormEvent } from "react";

import { Pencil, Send, X } from "lucide-react";

import { Button, ConfirmDialog, Textarea } from "@/components";
import type { Project } from "@/features/projects";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import {
  useCreateMessage,
  useDeleteMessage,
  useProjectMessages,
  useUpdateMessage,
} from "../hooks";
import type { Message } from "../types";

import { MessageBubble } from "./MessageBubble";

type ConversationProps = {
  project: Project;
  userId: string;
};

export function Conversation({ project, userId }: ConversationProps) {
  const { notify } = useToast();

  const { messages, isLoading, error, refetch } = useProjectMessages(
    project.id,
  );

  const [content, setContent] = useState("");
  const [editing, setEditing] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  const { createMessage, isPending: isCreateMessagePending } =
    useCreateMessage();
  const { updateMessage, isPending: isUpdateMessagePending } =
    useUpdateMessage();
  const { deleteMessage, isPending: isDeleteMessagePending } =
    useDeleteMessage();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function cancelEditing() {
    setEditing(null);
    setContent("");
  }

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const messageContent = content.trim();

    if (!messageContent) return;

    try {
      if (editing) {
        await updateMessage({
          id: editing.id,
          dto: { content: messageContent },
        });

        notify.success("Mensagem atualizada.");
        cancelEditing();
      } else {
        await createMessage({
          project_id: project.id,
          content: messageContent,
        });

        setContent("");
      }
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function handleDeleteMessage() {
    if (deleting == null) return;

    try {
      await deleteMessage(deleting);

      if (editing?.id === deleting) {
        cancelEditing();
      }

      notify.success("Mensagem excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  const isSending = isCreateMessagePending || isUpdateMessagePending;

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Carregando mensagens...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-medium">
          Não foi possível carregar as mensagens.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => void refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 className="truncate text-lg font-semibold">{project.name}</h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {messages.length} {messages.length === 1 ? "mensagem" : "mensagens"}
          </p>
        </div>
      </header>

      <div className="max-h-[60vh] min-h-72 space-y-5 overflow-y-auto p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium">Nenhuma mensagem ainda</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Envie uma mensagem para iniciar a conversa.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === userId}
              isDeletePending={isDeleteMessagePending}
              onEdit={() => {
                setEditing(message);
                setContent(message.content);
              }}
              onRemove={() => setDeleting(message.id)}
            />
          ))
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="border-t border-border bg-muted/20 p-3 sm:p-4"
      >
        {editing && (
          <div className="mb-3 flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-primary">
              <Pencil size={12} />
              <span>Editando mensagem</span>
            </div>

            <button
              type="button"
              onClick={cancelEditing}
              className="text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Cancelar edição"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <Textarea
            label="Escreva sua mensagem"
            hideLabel
            required
            minLength={1}
            maxLength={2000}
            rows={2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Escreva uma mensagem..."
            className="max-h-36 min-h-11 resize-y"
          />

          <div className="shrink-0">
            <Button
              type="submit"
              disabled={isSending || !content.trim()}
              className="h-11 px-3"
            >
              <Send className="size-4 shrink-0" />

              <span className="hidden sm:inline">
                {editing ? "Salvar" : "Enviar"}
              </span>
            </Button>

            <p className="mt-2 text-right text-xs text-muted-foreground">
              {content.length}/2000
            </p>
          </div>
        </div>
      </form>

      <ConfirmDialog
        isOpen={deleting != null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDeleteMessage}
        title="Deseja deletar esta mensagem?"
      />
    </section>
  );
}
