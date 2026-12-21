import { useState } from "react";

import { PageHeader } from "@/components";
import { NotificationCard } from "../components/NotificationCard";
import type { Notification } from "../types";

// Dados temporários
const mockNotifications: Notification[] = [
  {
    id: "1",
    user_id: "user-1",
    title: "Nova mensagem recebida",
    message:
      "Carlos Mendes enviou uma mensagem sobre o andamento do projeto Residencial Horizonte.",
    notification_type: "message",
    read_at: null,
    created_at: "2026-12-21T10:30:00Z",
  },
  {
    id: "2",
    user_id: "user-1",
    title: "Nova tarefa atribuída",
    message:
      "Você foi designado para revisar o projeto estrutural do Edifício Solar.",
    notification_type: "task",
    read_at: null,
    created_at: "2026-12-21T09:15:00Z",
  },
  {
    id: "3",
    user_id: "user-1",
    title: "Documento atualizado",
    message:
      "O documento 'Planta Baixa - Pavimento Térreo' foi atualizado por Ana Oliveira.",
    notification_type: "document",
    read_at: "2026-12-20T15:00:00Z",
    created_at: "2026-12-20T14:45:00Z",
  },
  {
    id: "4",
    user_id: "user-1",
    title: "Pagamento recebido",
    message:
      "O pagamento de R$ 2.500,00 referente ao projeto Residencial Horizonte foi confirmado.",
    notification_type: "payment",
    read_at: null,
    created_at: "2026-12-20T11:20:00Z",
  },
  {
    id: "5",
    user_id: "user-1",
    title: "Prazo de tarefa próximo",
    message:
      "A tarefa 'Finalizar orçamento da obra' vence amanhã. Não se esqueça de concluir as etapas pendentes.",
    notification_type: "task",
    read_at: "2026-12-19T16:00:00Z",
    created_at: "2026-12-19T15:30:00Z",
  },
  {
    id: "6",
    user_id: "user-1",
    title: "Novo documento compartilhado",
    message:
      "Mariana Costa compartilhou o documento 'Relatório de Visita Técnica' com você.",
    notification_type: "document",
    read_at: null,
    created_at: "2026-12-18T13:00:00Z",
  },
];

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (!a.read_at && b.read_at) return -1;
    if (a.read_at && !b.read_at) return 1;

    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  function mark(notification: Notification) {
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? {
              ...item,
              read_at: item.read_at ? null : new Date().toISOString(),
            }
          : item,
      ),
    );
  }

  function remove(notification: Notification) {
    setNotifications((current) =>
      current.filter((item) => item.id !== notification.id),
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Notificações"
        description="Acompanhe mensagens, tarefas, documentos e pagamentos."
      />

      {notifications.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Você está em dia. Nenhuma notificação encontrada.
        </p>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              isUpdateReadPending={false}
              isDeletePending={false}
              onMark={mark}
              onRemove={remove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
