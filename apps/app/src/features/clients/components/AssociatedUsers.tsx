import { useUsersByClient } from "@/features/users";

type Props = {
  clientId: string;
};

export function AssociatedUsers({ clientId }: Props) {
  const { users } = useUsersByClient(clientId);

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">Usuários associados</h2>

        <p className="mt-0.5 text-xs text-muted-foreground">
          Usuários com acesso vinculado a este cliente, que podem acessar
          projetos associados.
        </p>
      </div>

      {users.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-5 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhum usuário associado a este cliente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <article
              key={user.id}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user.name}</p>

                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {user.role}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
