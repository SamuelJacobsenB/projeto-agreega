import {
  CalendarDays,
  Mail,
  Pencil,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import type { ElementType, FormEvent } from "react";
import { useState } from "react";

import { Button, Input } from "@/components";
import { useClients } from "@/features/clients/hooks";
import {
  useCreateInvitation,
  useDeleteInvitation,
  useInvitations,
} from "@/features/invitations";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { useDeleteUser, useUpdateUser, useUsers } from "../hooks";
import type { User, UserRole } from "../types";

const roleLabels: Record<UserRole, string> = {
  admin: "Administrador",
  engineer: "Engenheiro",
  architect: "Arquiteto",
  technical: "Técnico",
  client: "Cliente",
};

const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/15";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();

  return `${parts[0].charAt(0)}${parts.at(-1)!.charAt(0)}`.toUpperCase();
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("pt-BR");
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <ShieldCheck size={13} />
      {roleLabels[role]}
    </span>
  );
}

function UserAvatar({ user }: { user: User }) {
  return (
    <div
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
      aria-label={`Avatar de ${user.name}`}
    >
      {getInitials(user.name)}
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType<{ size?: number }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon size={22} />
      </div>

      <h3 className="mt-4 font-semibold">{title}</h3>

      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function UsersIcon({ size = 22 }: { size?: number }) {
  return <UserRound size={size} />;
}

export function UsersPage() {
  const users = useUsers();
  const invitations = useInvitations();
  const { session } = useAuth();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("engineer");
  const [clientId, setClientId] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const { data: clientsResponse } = useClients();
  const createInvitation = useCreateInvitation();
  const { notify } = useToast();

  const pendingInvitations = (invitations.data?.data ?? []).filter(
    (invitation) => !invitation.accepted_at,
  );

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (role === "client" && !clientId) {
      notify.error("Selecione o cliente vinculado ao convite.");
      return;
    }

    try {
      await createInvitation.mutateAsync({
        email: email.trim(),
        role,
        client_id: role === "client" ? clientId : null,
      });

      notify.success("Convite criado.");
      setEmail("");
      setClientId("");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  if (users.isLoading || invitations.isLoading) {
    return (
      <p className="text-sm text-muted-foreground">Carregando usuários...</p>
    );
  }

  if (users.error || !users.data?.data || invitations.error) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">
          Não foi possível carregar os usuários e convites.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => {
            void users.refetch();
            void invitations.refetch();
          }}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Administração
        </p>

        <h1 className="mt-2 text-3xl font-semibold">Usuários e convites</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Gerencie os acessos da equipe e convide novos clientes ou
          colaboradores.
        </p>
      </header>

      {/* Convidar usuário */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Mail size={19} />
          </div>

          <div>
            <h2 className="font-semibold">Convidar usuário</h2>
            <p className="text-xs text-muted-foreground">
              Envie um convite para acessar a plataforma.
            </p>
          </div>
        </div>

        <form onSubmit={invite} className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Input
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="usuario@email.com"
            />

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Perfil</span>

              <select
                value={role}
                onChange={(event) => {
                  const nextRole = event.target.value as UserRole;
                  setRole(nextRole);

                  if (nextRole !== "client") {
                    setClientId("");
                  }
                }}
                className={inputClass}
              >
                {Object.entries(roleLabels)
                  .filter(
                    ([value]) =>
                      value !== "admin" || session?.user?.role === "admin",
                  )
                  .map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
              </select>
            </label>

            {role === "client" && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  Cliente vinculado *
                </span>

                <select
                  required
                  value={clientId}
                  onChange={(event) => setClientId(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Selecione um cliente</option>

                  {(clientsResponse?.data ?? []).map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.company_name || client.email || client.id}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <Button type="submit" disabled={createInvitation.isPending}>
              {createInvitation.isPending ? "Enviando..." : "Criar convite"}
            </Button>
          </div>
        </form>
      </section>

      {/* Edição de usuário */}
      {editingUser && (
        <UserForm
          key={editingUser.id}
          user={editingUser}
          onSaved={() => setEditingUser(null)}
          onCancel={() => setEditingUser(null)}
        />
      )}

      {/* Convites pendentes */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Convites pendentes</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Convites aguardando aceitação.
            </p>
          </div>

          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {pendingInvitations.length}{" "}
            {pendingInvitations.length === 1 ? "convite" : "convites"}
          </span>
        </div>

        {!pendingInvitations.length ? (
          <EmptyState
            icon={Mail}
            title="Nenhum convite pendente"
            description="Os convites que ainda não foram aceitos aparecerão aqui."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {pendingInvitations.map((invitation) => (
              <InvitationCard key={invitation.id} invitation={invitation} />
            ))}
          </div>
        )}
      </section>

      {/* Usuários cadastrados */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Usuários cadastrados</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Pessoas com acesso à plataforma.
            </p>
          </div>

          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {users.data.data.length}{" "}
            {users.data.data.length === 1 ? "usuário" : "usuários"}
          </span>
        </div>

        {!users.data.data.length ? (
          <EmptyState
            icon={UsersIcon}
            title="Nenhum usuário cadastrado"
            description="Os usuários que aceitarem um convite aparecerão aqui."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {users.data.data.map((user) => (
              <UserCard
                key={user.id}
                user={user}
                onEdit={() => setEditingUser(user)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function InvitationCard({
  invitation,
}: {
  invitation: {
    id: string;
    email: string;
    role: UserRole;
    expires_at: string;
  };
}) {
  const { notify } = useToast();
  const removeInvitation = useDeleteInvitation();

  const [confirming, setConfirming] = useState(false);

  async function remove() {
    try {
      await removeInvitation.mutateAsync(invitation.id);
      notify.success("Convite cancelado.");
      setConfirming(false);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Mail size={18} />
        </div>

        <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
          Pendente
        </span>
      </div>

      <div className="mt-4 min-w-0">
        <p className="truncate font-semibold" title={invitation.email}>
          {invitation.email}
        </p>

        <div className="mt-2">
          <RoleBadge role={invitation.role} />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <CalendarDays size={14} />
        <span>Expira em {formatDate(invitation.expires_at)}</span>
      </div>

      {confirming ? (
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
          <p className="text-sm font-medium">Cancelar este convite?</p>

          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setConfirming(false)}
            >
              Voltar
            </Button>

            <Button
              type="button"
              className="flex-1"
              disabled={removeInvitation.isPending}
              onClick={() => void remove()}
            >
              {removeInvitation.isPending ? "Cancelando..." : "Confirmar"}
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
        >
          <X size={15} />
          Cancelar convite
        </button>
      )}
    </article>
  );
}

function UserCard({ user, onEdit }: { user: User; onEdit: () => void }) {
  const { notify } = useToast();
  const deleteUser = useDeleteUser();

  const [confirming, setConfirming] = useState(false);

  async function remove() {
    try {
      await deleteUser.mutateAsync(user.id);
      notify.success("Usuário excluído.");
      setConfirming(false);
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <UserAvatar user={user} />

        <RoleBadge role={user.role} />
      </div>

      <div className="mt-4 min-w-0">
        <h3 className="truncate font-semibold" title={user.name}>
          {user.name}
        </h3>

        <p className="mt-1 truncate text-sm text-muted-foreground">
          {user.email}
        </p>
      </div>

      <div className="mt-5 space-y-2 border-t border-border pt-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays size={14} />
          <span>Cadastrado em {formatDate(user.created_at)}</span>
        </div>

        {user.phone && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <UserRound size={14} />
            <span>{user.phone}</span>
          </div>
        )}
      </div>

      {confirming ? (
        <div className="mt-5 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
          <p className="text-sm font-medium">
            Excluir o acesso de {user.name}?
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Essa ação não poderá ser desfeita.
          </p>

          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setConfirming(false)}
            >
              Voltar
            </Button>

            <Button
              type="button"
              className="flex-1"
              disabled={deleteUser.isPending}
              onClick={() => void remove()}
            >
              {deleteUser.isPending ? "Excluindo..." : "Excluir"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={onEdit}
          >
            <Pencil size={15} />
            Editar
          </Button>

          <Button
            type="button"
            variant="outline"
            className="flex-1 text-destructive hover:bg-destructive/5 hover:text-destructive"
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={15} />
            Excluir
          </Button>
        </div>
      )}
    </article>
  );
}

function UserForm({
  user,
  onSaved,
  onCancel,
}: {
  user: User;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const updateUser = useUpdateUser();
  const { notify } = useToast();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [cpf, setCpf] = useState(user.cpf ?? "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await updateUser.mutateAsync({
        id: user.id,
        dto: {
          name: name.trim(),
          phone: phone.replace(/\D/g, "") || null,
          cpf: cpf.replace(/\D/g, "") || null,
        },
      });

      notify.success("Usuário atualizado.");
      onSaved();
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Gerenciamento
          </p>

          <h2 className="mt-1 text-lg font-semibold">Editar usuário</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Atualize as informações de {user.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Fechar edição"
        >
          <X size={19} />
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Input
          label="Nome"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <Input
          label="Telefone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />

        <Input
          label="CPF"
          value={cpf}
          onChange={(event) => setCpf(event.target.value)}
        />
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>

        <Button type="submit" disabled={updateUser.isPending || !name.trim()}>
          {updateUser.isPending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
