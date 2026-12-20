import { useState } from "react";

import { Button } from "@/components";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { useProjects } from "@/features/projects/hooks";
import type { Project } from "@/features/projects/types";
import {
  useCreateMessage,
  useDeleteMessage,
  useProjectMessages,
  useUpdateMessage,
} from "../hooks";
import type { Message } from "../types";

const fieldClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/15";

export function MessagesPage() {
  const { session } = useAuth();
  const {
    data: projectsResponse,
    isLoading: projectsLoading,
    error: projectsError,
    refetch,
  } = useProjects();
  const projects = projectsResponse?.data ?? [];
  const [projectId, setProjectId] = useState("");
  const selectedProjectId = projectId || projects[0]?.id || "";

  if (projectsLoading)
    return (
      <p className="text-sm text-muted-foreground">Carregando conversas...</p>
    );
  if (projectsError) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Não foi possível carregar os projetos.</p>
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
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Comunicação
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Mensagens</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Converse com a equipe e acompanhe as atualizações de cada projeto.
        </p>
      </header>

      {projects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          As conversas aparecerão quando houver projetos vinculados à sua conta.
        </p>
      ) : (
        <>
          <label className="block max-w-xl">
            <span className="mb-2 block text-sm font-medium">Projeto</span>
            <select
              value={selectedProjectId}
              onChange={(event) => setProjectId(event.target.value)}
              className={fieldClass}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <Conversation
            key={selectedProjectId}
            project={
              projects.find((project) => project.id === selectedProjectId) ??
              projects[0]
            }
            userId={session?.user?.id ?? ""}
            userName={session?.user?.name ?? "Você"}
          />
        </>
      )}
    </div>
  );
}

function Conversation({
  project,
  userId,
  userName,
}: {
  project: Project;
  userId: string;
  userName: string;
}) {
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useProjectMessages(project.id);
  const [content, setContent] = useState("");
  const [editing, setEditing] = useState<Message | null>(null);
  const { notify } = useToast();
  const createMessage = useCreateMessage();
  const updateMessage = useUpdateMessage();

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (editing) {
        await updateMessage.mutateAsync({
          id: editing.id,
          dto: { content: content.trim() },
        });
        setEditing(null);
        notify.success("Mensagem atualizada.");
      } else {
        await createMessage.mutateAsync({
          project_id: project.id,
          content: content.trim(),
        });
        notify.success("Mensagem enviada.");
      }
      setContent("");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  if (isLoading)
    return (
      <p className="text-sm text-muted-foreground">Carregando mensagens...</p>
    );
  if (error || !response?.data) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Não foi possível carregar as mensagens.</p>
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
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">{project.name}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {response.data.length}{" "}
          {response.data.length === 1 ? "mensagem" : "mensagens"}
        </p>
      </div>
      <div className="max-h-[55vh] min-h-56 space-y-4 overflow-y-auto p-5">
        {response.data.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            Ainda não há mensagens. Inicie a conversa abaixo.
          </p>
        ) : (
          response.data.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender_id === userId}
              userName={userName}
              onEdit={() => {
                setEditing(message);
                setContent(message.content);
              }}
            />
          ))
        )}
      </div>
      <form onSubmit={send} className="border-t border-border p-4">
        {editing && (
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Editando mensagem</span>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setContent("");
              }}
              className="text-primary hover:underline"
            >
              Cancelar edição
            </button>
          </div>
        )}
        <div className="flex items-end gap-3">
          <textarea
            aria-label="Escreva sua mensagem"
            required
            minLength={1}
            maxLength={2000}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={2}
            placeholder="Escreva uma mensagem..."
            className={`${fieldClass} min-h-12 resize-y`}
          />
          <Button
            type="submit"
            disabled={
              createMessage.isPending ||
              updateMessage.isPending ||
              !content.trim()
            }
          >
            {editing ? "Salvar" : "Enviar"}
          </Button>
        </div>
      </form>
    </section>
  );
}

function MessageBubble({
  message,
  isOwn,
  userName,
  onEdit,
}: {
  message: Message;
  isOwn: boolean;
  userName: string;
  onEdit: () => void;
}) {
  const { notify } = useToast();
  const deleteMessage = useDeleteMessage();
  async function remove() {
    if (!window.confirm("Excluir esta mensagem?")) return;
    try {
      await deleteMessage.mutateAsync(message.id);
      notify.success("Mensagem excluída.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }
  return (
    <article className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[min(90%,620px)] rounded-2xl px-4 py-3 ${isOwn ? "bg-primary text-primary-foreground" : "bg-muted"}`}
      >
        <div className="flex items-center justify-between gap-5">
          <p className="text-xs font-semibold">
            {isOwn ? userName : `Usuário ${message.sender_id.slice(0, 8)}`}
          </p>
          <time className="text-[11px] opacity-70">
            {new Date(message.created_at).toLocaleString("pt-BR")}
            {message.edited_at ? " · editada" : ""}
          </time>
        </div>
        <p className="mt-2 text-sm break-words whitespace-pre-wrap">
          {message.content}
        </p>
        {isOwn && (
          <div className="mt-2 flex gap-3 text-xs">
            <button
              type="button"
              onClick={onEdit}
              className="underline underline-offset-2"
            >
              Editar
            </button>
            <button
              type="button"
              disabled={deleteMessage.isPending}
              onClick={() => void remove()}
              className="underline underline-offset-2"
            >
              Excluir
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
