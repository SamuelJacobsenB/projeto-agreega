import { ArrowUpRight, Building2, Mail, UserRound } from "lucide-react";

import type { Client } from "../types";

type Props = {
  client: Client;
  onView: () => void;
};

export function ClientCard({ client, onView }: Props) {
  const isCompany = client.client_type === "company";

  const name = isCompany
    ? client.company_name || "Empresa sem nome"
    : client.user?.name || "Usuário não vinculado";

  const email = isCompany ? client.email : client.user?.email;

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={onView}
      className="group flex w-full min-w-0 cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-primary/40"
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold tracking-wide text-primary">
        {initials || "?"}
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="truncate text-sm font-semibold text-foreground">
          {name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          {isCompany ? <Building2 size={13} /> : <UserRound size={13} />}
          <span>{isCompany ? "Pessoa jurídica" : "Pessoa física"}</span>
        </div>

        <div className="mt-3 flex min-w-0 items-center gap-2">
          <Mail size={14} className="shrink-0 text-muted-foreground" />
          <span className="truncate text-xs text-muted-foreground">
            {email || "E-mail não informado"}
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
