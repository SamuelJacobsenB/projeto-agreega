import { useState, type FormEvent } from "react";

import { Button, Input, Loader } from "@/components";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { formatCpf, formatPhone, onlyDigits } from "@/lib/formatters";

import { userRoleLabels } from "../constants";
import { useUpdateUser } from "../hooks";
import type { User } from "../types";

type Props = {
  user: User;
  onSaved: () => void;
  onCancel: () => void;
};

export function UserForm({ user, onSaved, onCancel }: Props) {
  const { notify } = useToast();

  const { updateUser, isPending } = useUpdateUser();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [cpf, setCpf] = useState(user.cpf ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await updateUser({
        id: user.id,
        dto: {
          name: name.trim(),
          phone: onlyDigits(phone) || null,
          cpf: onlyDigits(cpf) || null,
        },
      });
      notify.success("Usuário atualizado.");
      onSaved();
    } catch (error) {
      notify.error(getApiError(error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nome"
          placeholder="Nome do usuário"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          label="Telefone"
          placeholder="(00) 00000-0000"
          value={formatPhone(phone)}
          onChange={(event) => setPhone(event.target.value)}
        />
        <Input
          label="CPF"
          placeholder="000.000.000-00"
          value={formatCpf(cpf)}
          onChange={(event) => setCpf(event.target.value)}
        />
        <Input label="E-mail" value={user.email} disabled />
        <Input label="Perfil" value={userRoleLabels[user.role]} disabled />
        <Input
          label="Cadastrado em"
          value={new Date(user.created_at).toLocaleDateString("pt-BR")}
          disabled
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" disabled={isPending || !name.trim()}>
          {isPending ? <Loader /> : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
