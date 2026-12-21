import { useState, type FormEvent } from "react";

import { Button, Input, Loader, Select } from "@/components";
import { useClients } from "@/features/clients";
import { useCreateInvitation } from "@/features/invitations";
import { useAuth, useToast } from "@/hooks";
import { getApiError } from "@/lib";

import { userRoleLabels } from "../constants";
import type { UserRole } from "../types";

type Props = {
  onSaved: () => void;
};

export function InviteUserForm({ onSaved }: Props) {
  const { session } = useAuth();

  const { clients } = useClients();

  const { createInvitation, isPending } = useCreateInvitation();
  const { notify } = useToast();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("client");
  const [clientId, setClientId] = useState("");

  async function handlerCreateInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (role === "client" && !clientId) {
      notify.error("Selecione o cliente vinculado ao convite.");
      return;
    }

    try {
      await createInvitation({
        email: email.trim(),
        role,
        client_id: role === "client" ? clientId : null,
      });

      notify.success("Convite criado.");
      setEmail("");
      setClientId("");
      onSaved();
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <form onSubmit={handlerCreateInvitation}>
      <div>
        <h2 className="text-lg font-semibold">Convidar usuário</h2>
        <p className="text-xs text-muted-foreground">
          Envie um convite para acessar a plataforma.
        </p>
      </div>

      <div className="mt-4 mb-4 grid gap-4 border-y border-border py-4 sm:grid-cols-2">
        <Input
          label="E-mail"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="usuario@email.com"
        />

        <Select
          label="Perfil"
          value={role}
          onChange={(event) => {
            const nextRole = event.target.value as UserRole;
            setRole(nextRole);
            if (nextRole !== "client") setClientId("");
          }}
        >
          {(Object.keys(userRoleLabels) as UserRole[])
            .filter(
              (value) => value !== "admin" || session?.user?.role === "admin",
            )
            .map((value) => (
              <option key={value} value={value}>
                {userRoleLabels[value]}
              </option>
            ))}
        </Select>

        {role === "client" && (
          <Select
            label="Cliente vinculado"
            required
            containerClassName="col-span-full"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
          >
            <option value="">Selecione um cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.company_name || client.user?.name || client.email}
              </option>
            ))}
          </Select>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? <Loader /> : "Criar convite"}
        </Button>
      </div>
    </form>
  );
}
