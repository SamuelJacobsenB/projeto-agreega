import type { UserRole } from "./types";

export const userRoleLabels: Record<UserRole, string> = {
  client: "Cliente",
  technical: "Técnico",
  architect: "Arquiteto",
  engineer: "Engenheiro",
  admin: "Administrador",
};
