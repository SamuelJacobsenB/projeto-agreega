import { ArrowUpRight, Mail } from "lucide-react";

import type { User } from "../types";
import { RoleBadge } from "./RoleBadge";

type Props = {
  user: User;
  onView: () => void;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts.at(-1)![0]}`.toUpperCase();
}

export function UserCard({ user, onView }: Props) {
  return (
    <button
      type="button"
      onClick={onView}
      className="group flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-primary/40"
    >
      <div
        className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold tracking-wide text-primary"
        aria-label={`Avatar de ${user.name}`}
      >
        {getInitials(user.name)}
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </h3>

        <div className="mt-1.5">
          <RoleBadge role={user.role} />
        </div>

        <div className="mt-3 flex min-w-0 items-center gap-2">
          <Mail size={14} className="shrink-0 text-muted-foreground" />
          <span className="truncate text-xs text-muted-foreground">
            {user.email}
          </span>
        </div>
      </div>

      <ArrowUpRight
        size={17}
        className="shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
      />
    </button>
  );
}
