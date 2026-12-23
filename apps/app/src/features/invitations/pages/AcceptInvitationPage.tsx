import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Button, Input, Loader } from "@/components";
import { useToast } from "@/hooks";
import { getApiError } from "@/lib";
import { formatCpf, formatPhone, onlyDigits } from "@/lib/formatters";
import { paths } from "@/routes/paths";
import type { ApiError } from "@/types";

import { useAcceptInvitation } from "../hooks";

export function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const navigate = useNavigate();

  const { notify } = useToast();

  const { acceptInvitation, isPending } = useAcceptInvitation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<ApiError | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await acceptInvitation({
        token,
        name: name.trim(),
        phone: phone.replace(/\D/g, ""),
        cpf: cpf.replace(/\D/g, "") || null,
        password,
      });

      notify.success("Convite aceito. Agora você já pode entrar.");

      navigate(paths.auth.login, { replace: true });
    } catch (error) {
      const err = getApiError(error);
      setError(err);
      notify.error(err.message);
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Aceitar convite
        </h1>

        <p className="mt-4 text-sm text-muted-foreground">
          Insira seus dados e aceite o convite para acessar mais informações.
        </p>
      </div>

      {!token ? (
        <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p>O link de convite está incompleto ou inválido.</p>
          <Link
            to={paths.auth.login}
            className="mt-3 inline-block font-medium text-primary hover:underline"
          >
            Ir para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Nome completo"
            id="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="Seu nome completo"
            error={error?.fields?.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Input
            label="Telefone"
            id="phone"
            required
            inputMode="numeric"
            pattern="[0-9 ()+-]{10,18}"
            placeholder="(00) 00000-0000"
            error={error?.fields?.phone}
            value={formatPhone(phone)}
            onChange={(event) =>
              setPhone(onlyDigits(event.target.value).slice(0, 11))
            }
          />
          <Input
            label="CPF"
            id="cpf"
            inputMode="numeric"
            placeholder="000.000.000-00"
            error={error?.fields?.cpf}
            value={formatCpf(cpf)}
            onChange={(event) =>
              setCpf(onlyDigits(event.target.value).slice(0, 11))
            }
          />
          <Input
            label="Senha"
            type="password"
            id="password"
            required
            minLength={8}
            maxLength={32}
            placeholder="Sua senha"
            pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,32}"
            error={error?.fields?.password}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p className="-mt-2 text-xs text-muted-foreground">
            Use de 8 a 32 caracteres, com maiúscula, minúscula, número e
            símbolo.
          </p>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? <Loader /> : "Aceitar convite"}
          </Button>
        </form>
      )}
    </>
  );
}
