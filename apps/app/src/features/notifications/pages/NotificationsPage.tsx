import {
  ErrorFallback,
  LoadingFallback,
  PageHeader,
} from "@/components";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { NotificationCard } from "../components/NotificationCard";
import {
  useDeleteNotification,
  useNotifications,
  useUpdateNotificationReadState,
} from "../hooks";
import type { Notification } from "../types";

export function NotificationsPage() {
  const { notify } = useToast();
  const { notifications, isLoading, error, refetch } = useNotifications();
  const { updateRead, isPending: isUpdateReadPending } =
    useUpdateNotificationReadState();
  const { deleteNotification, isPending: isDeletePending } =
    useDeleteNotification();

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (!a.read_at && b.read_at) return -1;
    if (a.read_at && !b.read_at) return 1;

    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  async function mark(notification: Notification) {
    try {
      await updateRead({
        id: notification.id,
        read: !notification.read_at,
      });
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  async function remove(notification: Notification) {
    try {
      await deleteNotification(notification.id);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Notificações"
        description="Acompanhe mensagens, tarefas, documentos e pagamentos."
      />

      {isLoading ? (
        <LoadingFallback
          title="Carregando notificações"
          description="Estamos buscando suas notificações."
        />
      ) : error ? (
        <ErrorFallback
          title="Não foi possível carregar as notificações"
          description="Ocorreu um erro ao buscar suas notificações."
          onRetry={() => void refetch()}
        />
      ) : notifications.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Você está em dia. Nenhuma notificação encontrada.
        </p>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              isUpdateReadPending={isUpdateReadPending}
              isDeletePending={isDeletePending}
              onMark={(notification) => void mark(notification)}
              onRemove={(notification) => void remove(notification)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
