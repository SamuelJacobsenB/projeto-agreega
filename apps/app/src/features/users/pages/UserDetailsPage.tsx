import { Pencil } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { BackButton, Button, PageHeader } from "@/components";
import { LoadingPage } from "@/layouts";
import { formatCpf, formatPhone } from "@/lib/formatters";

import { UserForm } from "../components";
import { userRoleLabels } from "../constants";
import { useUser } from "../hooks";

function InfoField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="truncate text-sm font-medium">
        {value || (
          <span className="font-normal text-muted-foreground">
            Não informado
          </span>
        )}
      </p>
    </div>
  );
}

export function UserDetailsPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user, isLoading, error, refetch } = useUser(userId ?? "");
  const [editing, setEditing] = useState(false);

  if (isLoading) return <LoadingPage />;

  if (error || !user) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm font-medium">
          Não foi possível carregar o usuário.
        </p>
        <Button
          className="mt-4"
          size="sm"
          variant="outline"
          onClick={() => void refetch()}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <BackButton to="/usuarios" />

      <PageHeader
        title={user.name}
        description={userRoleLabels[user.role]}
        actions={
          !editing && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing(true)}
            >
              <Pencil size={14} />
              Editar
            </Button>
          )
        }
      />

      <section className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold">Informações</h2>
        </div>

        {editing ? (
          <UserForm
            key={user.id}
            user={user}
            onSaved={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField label="Nome" value={user.name} />
            <InfoField label="E-mail" value={user.email} />
            <InfoField label="Perfil" value={userRoleLabels[user.role]} />
            <InfoField
              label="Telefone"
              value={user.phone ? formatPhone(user.phone) : null}
            />
            <InfoField
              label="CPF"

              value={user.cpf ? formatCpf(user.cpf) : null}
            />
            <InfoField
              label="Cadastrado em"
              value={new Date(user.created_at).toLocaleDateString("pt-BR")}
            />
          </div>
        )}
      </section>
    </div>
  );
}
