# projeto-agreega
Criando projeto piloto full-stack para a empresa Agreega Engenharia e Arquitetura utilizando, React (Vite), TypeScript, Rust, Axum, PostgreSQL e Docker.

## Dados de demonstração

Ao iniciar a API com `APP_ENV=dev`, um conjunto idempotente de dados de demonstração é inserido no PostgreSQL: clientes, usuários, projetos, etapas, tarefas, arquivos de exemplo, documentos, conversas, pagamentos e demais registros relacionados. Os arquivos de exemplo são preparados em `apps/api/storage/dev/fixtures`.

As contas de demonstração usam a senha `Password#123`:

- Administrador: `admin@gmail.com`
- Engenharia: `marina.engenharia@agreega.test`
- Arquitetura: `rafael.arquitetura@agreega.test`
- Equipe técnica: `beatriz.tecnica@agreega.test`
- Clientes: `camila@atelierhorizonte.test`, `eduardo@construtoravale.test` e `fernanda@exemplo.test`

Sessões e tokens de recuperação de exemplo são expirados ou revogados; nenhum token ativo é criado pela carga de desenvolvimento.
