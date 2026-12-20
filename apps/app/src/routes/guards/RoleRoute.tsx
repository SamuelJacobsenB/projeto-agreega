import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import type { UserRole } from "@/features/users";
import { useAuth } from "@/hooks";

import { paths } from "../paths";

type Props = {
  allowedRoles: UserRole[];
  children: ReactNode;
};

export function RoleRoute({ allowedRoles, children }: Props) {
  const { session } = useAuth();

  if (!session?.user || !allowedRoles.includes(session.user.role)) {
    return <Navigate to={paths.app.dashboard} replace />;
  }

  return children;
}
