export const paths = {
  app: {
    dashboard: "/dashboard",
    projects: {
      main: "/projetos",
      details: "/projetos/:projectId",
      stage: "/projetos/:projectId/etapas/:stageId",
      task: "/projetos/:projectId/etapas/:stageId/tarefas/:taskId",
      new: "/projetos/novo",
    },
    messages: "/mensagens",
    notifications: "/notificacoes",
    clients: {
      main: "/clientes",
      new: "/clientes/novo",
      details: "/clientes/:clientId",
    },
    users: {
      main: "/usuarios",
      new: "/usuarios/novo",
      details: "/usuarios/:userId",
      edit: "/usuarios/:userId/editar",
    },
    audit: "/auditoria",
  },
  auth: {
    login: "/login",
    requestPasswordReset: "/redefinir-senha/solicitar",
    confirmPasswordReset: "/redefinir-senha/confirmar",
    acceptInvitation: "/convite/aceitar",
  },
};
