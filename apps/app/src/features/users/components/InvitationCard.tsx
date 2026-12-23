import { Trash } from "lucide-react";

import { Button } from "@/components";
import type { Invitation } from "@/features/invitations";

import { RoleBadge } from "./RoleBadge";

type Props = {
  invitation: Invitation;
  onDelete: (invitationId: string) => void;
};

export function InvitationCard({ invitation, onDelete }: Props) {
  return (
    <article className="relative rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40">
      <div className="flex min-w-0 items-start gap-1">
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-semibold"
            title={invitation.email}
          >
            {invitation.email}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Expira em{" "}
            {new Date(invitation.expires_at).toLocaleDateString("pt-BR")}
          </p>
          <div className="absolute right-2 bottom-2">
            <RoleBadge role={invitation.role} />
          </div>
        </div>

        <Button
          variant="ghost_destructive"
          onClick={() => onDelete(invitation.id)}
          size="sm"
          className="absolute top-2 right-2"
        >
          <Trash size={10} /> Deletar
        </Button>
      </div>
    </article>
  );
}
