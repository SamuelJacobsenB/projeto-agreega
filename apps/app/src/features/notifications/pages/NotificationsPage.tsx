import { useState } from "react";

import { Button } from "@/components";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import {
  useDeleteNotification,
  useNotifications,
  useUpdateNotificationReadState,
} from "../hooks";
import type { Notification } from "../types";

const pageSize = 30;

export function NotificationsPage() {
  const [offset, setOffset] = useState(0);
  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useNotifications({ limit: pageSize, offset });
  const updateRead = useUpdateNotificationReadState();
  const deleteNotification = useDeleteNotification();
  const { notify } = useToast();

  async function mark(notification: Notification) {
    try {
      await updateRead.mutateAsync({
        id: notification.id,
        read: !notification.read_at,
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function remove(notification: Notification) {
    try {
      await deleteNotification.mutateAsync(notification.id);
      notify.success("Notificação removida.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Atualizações
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Notificações</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Acompanhe mensagens, tarefas, documentos e pagamentos.
        </p>
      </header>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">
          Carregando notificações...
        </p>
      ) : error || !response?.data ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="font-medium">
            Não foi possível carregar as notificações.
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
      ) : response.data.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Você está em dia. Nenhuma notificação encontrada.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {response.data.map((notification) => (
              <article
                key={notification.id}
                className={`flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5 ${notification.read_at ? "border-border bg-card" : "border-primary/30 bg-primary/5"}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{notification.title}</h2>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground capitalize">
                      {notification.notification_type.replaceAll("_", " ")}
                    </span>
                    {!notification.read_at && (
                      <span
                        className="size-2 rounded-full bg-primary"
                        aria-label="Não lida"
                      />
                    )}
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">
                    {notification.message}
                  </p>
                  <time className="mt-3 block text-xs text-muted-foreground">
                    {new Date(notification.created_at).toLocaleString("pt-BR")}
                  </time>
                </div>
                <div className="flex shrink-0 gap-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => void mark(notification)}
                    disabled={updateRead.isPending}
                    className="text-primary hover:underline"
                  >
                    {notification.read_at ? "Marcar não lida" : "Marcar lida"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(notification)}
                    disabled={deleteNotification.isPending}
                    className="text-destructive hover:underline"
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - pageSize))}
            >
              Mais recentes
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={response.data.length < pageSize}
              onClick={() => setOffset(offset + pageSize)}
            >
              Mais antigas
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
