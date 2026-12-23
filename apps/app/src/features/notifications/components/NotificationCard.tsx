import { Button } from "@/components";
import { formatDateTime } from "@/lib";
import { Mail, MailCheck, Trash } from "lucide-react";
import type { Notification } from "../types";

type Props = {
  notification: Notification;
  isUpdateReadPending: boolean;
  isDeletePending: boolean;
  onMark: (notification: Notification) => void;
  onRemove: (notification: Notification) => void;
};

function formatLabel(value: string) {
  return value.replaceAll("_", " ");
}

export function NotificationCard({
  notification,
  isUpdateReadPending,
  isDeletePending,
  onMark,
  onRemove,
}: Props) {
  const isUnread = !notification.read_at;

  return (
    <article
      className={`rounded-xl border transition-colors ${
        isUnread
          ? "border-primary/10 bg-card shadow-sm hover:border-primary/20"
          : "border-border/60 bg-card/50"
      }`}
    >
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h2
              className={`text-md ${
                isUnread
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              }`}
            >
              {notification.title}
            </h2>

            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
              {formatLabel(notification.notification_type)}
            </span>
          </div>

          <p
            className={`mt-1.5 text-sm leading-relaxed ${
              isUnread ? "text-muted-foreground" : "text-muted-foreground/75"
            }`}
          >
            {notification.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <time
              dateTime={notification.created_at}
              className="text-xs text-muted-foreground"
            >
              {formatDateTime(notification.created_at, {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>

            <div
              className={`flex items-center gap-3 ${notification.read_at && "opacity-40"}`}
            >
              <Button
                type="button"
                onClick={() => onMark(notification)}
                disabled={isUpdateReadPending}
                variant="ghost"
                size="sm"
              >
                {isUnread ? (
                  <>
                    <MailCheck size={14} />
                    Marcar como lida
                  </>
                ) : (
                  <>
                    <Mail size={14} />
                    Marcar não lida
                  </>
                )}
              </Button>

              <Button
                type="button"
                onClick={() => onRemove(notification)}
                disabled={isDeletePending}
                variant="ghost_destructive"
                size="sm"
              >
                <Trash size={12} />
                Excluir
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
