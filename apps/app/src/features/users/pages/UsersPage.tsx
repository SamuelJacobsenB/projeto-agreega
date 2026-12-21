import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Button,
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
} from "@/components";
import { useDeleteInvitation, useInvitations } from "@/features/invitations";
import { LoadingPage } from "@/layouts";

import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import {
  InvitationCard,
  InviteUserForm,
  UserCard,
  UserFilters,
} from "../components";
import { useUsers } from "../hooks";
import type { UserRole } from "../types";

export function UsersPage() {
  const { notify } = useToast();
  const navigate = useNavigate();

  const {
    users,
    isLoading: isLoadingUsers,
    error: usersError,
    refetch: refetchUsers,
  } = useUsers();

  const {
    invitations,
    isLoading: isLoadingInvitations,
    error: invitationsError,
    refetch: refetchInvitations,
  } = useInvitations();

  const { deleteInvitation } = useDeleteInvitation();

  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [deleteInvitationSelection, setDeleteInvitationSelection] = useState<
    string | null
  >(null);

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLocaleLowerCase().includes(normalizedSearch) ||
      user.email.toLocaleLowerCase().includes(normalizedSearch);
    const matchesRole = selectedRole === null || user.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  const pendingInvitations = invitations.filter(
    (invitation) => !invitation.accepted_at,
  );

  async function handleDeleteInvitation(invitationId: string) {
    try {
      await deleteInvitation(invitationId);
      notify.success("Convite cancelado.");
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  if (isLoadingUsers || isLoadingInvitations) {
    return <LoadingPage />;
  }

  if (usersError || invitationsError) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <p className="font-medium">
          Não foi possível carregar usuários e convites.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Verifique sua conexão e tente novamente.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-5"
          onClick={() => {
            void refetchUsers();
            void refetchInvitations();
          }}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        title="Usuários"
        description="Gerencie os acessos da equipe e convide novos usuários."
      />

      <section className="bg- rounded-2xl border border-border">
        <div className="border-b border-border">
          <div className="flex flex-wrap items-start justify-between gap-4 p-4">
            <h2 className="text-xl font-semibold">Convites pendentes</h2>

            <Button
              type="button"
              size="sm"
              onClick={() => setShowInviteForm(true)}
            >
              + Criar convite
            </Button>
          </div>
        </div>

        <div className="p-4">
          {pendingInvitations.length === 0 ? (
            <EmptyState
              title="Nenhum convite pendente."
              description="Os convites que ainda não foram aceitos aparecerão aqui."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pendingInvitations.map((invitation) => (
                <InvitationCard
                  key={invitation.id}
                  invitation={invitation}
                  onDelete={() => setDeleteInvitationSelection(invitation.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Usuários cadastrados</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pessoas com acesso à plataforma e a seus respectivos projetos.
          </p>
        </div>

        {users.length === 0 ? (
          <EmptyState
            title="Nenhum usuário cadastrado."
            description="Os usuários que aceitarem um convite aparecerão aqui."
          />
        ) : (
          <>
            <UserFilters
              selectedRole={selectedRole}
              onChangeSearch={setSearch}
              onChangeRole={setSelectedRole}
            />

            {filteredUsers.length === 0 ? (
              <EmptyState
                title="Nenhum usuário encontrado."
                description="Tente alterar os termos da pesquisa ou o perfil selecionado."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    onView={() => navigate(`/usuarios/${user.id}`)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <Modal isOpen={showInviteForm} onClose={() => setShowInviteForm(false)}>
        <InviteUserForm onSaved={() => setShowInviteForm(false)} />
      </Modal>

      <ConfirmDialog
        title="Deletar convite"
        description="Deseja deletar o convite, invalidando-o?"
        isOpen={deleteInvitationSelection != null}
        onClose={() => setDeleteInvitationSelection(null)}
        onConfirm={() => {
          if (deleteInvitationSelection != null)
            handleDeleteInvitation(deleteInvitationSelection);
        }}
      />
    </div>
  );
}
