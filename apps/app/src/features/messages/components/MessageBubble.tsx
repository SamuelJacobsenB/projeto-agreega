import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components";

import type { Message } from "../types";

type MessageBubbleProps = {
  message: Message;
  isOwn: boolean;
  isDeletePending: boolean;
  onEdit: () => void;
  onRemove: () => void;
};

export function MessageBubble({
  message,
  isOwn,
  isDeletePending,
  onEdit,
  onRemove,
}: MessageBubbleProps) {
  const date = new Date(message.created_at);

  return (
    <article className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`group max-w-[90%] sm:max-w-[75%] ${
          isOwn ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 ${
            isOwn
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm bg-muted text-foreground"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="text-xs font-semibold">{message.sender_name}</span>

            <time
              dateTime={message.created_at}
              className="text-[10px] opacity-65"
            >
              {date.toLocaleDateString("pt-BR")}{" "}
              {date.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
              {message.edited_at && " · editada"}
            </time>
          </div>

          <p className="mt-2 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
            {message.content}
          </p>
        </div>

        {isOwn && (
          <div className="mt-1.5 flex justify-end gap-1 px-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <Button type="button" onClick={onEdit} variant="ghost" size="sm">
              <Pencil size={12} />
              Editar
            </Button>

            <Button
              type="button"
              onClick={onRemove}
              disabled={isDeletePending}
              variant="ghost_destructive"
              size="sm"
            >
              <Trash2 size={12} />
              Excluir
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
