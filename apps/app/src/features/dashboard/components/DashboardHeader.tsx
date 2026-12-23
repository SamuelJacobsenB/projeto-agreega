import { useState } from "react";

import { PageHeader } from "@/components";

type Props = {
  userName: string;
  isClient: boolean;
};

export function DashboardHeader({ userName, isClient }: Props) {
  const [now] = useState(() => new Date());
  const hour = now.getHours();

  const greeting =
    hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const firstName = userName.trim().split(/\s+/)[0];

  const description = isClient
    ? "Acompanhe o andamento dos seus projetos e suas próximas entregas."
    : "Acompanhe seus projetos, atividades e pendências.";

  return (
    <PageHeader
      title={`${greeting}${firstName ? `, ${firstName}` : ""}`}
      description={description}
    />
  );
}
