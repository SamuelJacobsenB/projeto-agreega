import { ShieldCheck } from "lucide-react";

import { userRoleLabels } from "../constants";
import type { UserRole } from "../types";

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <ShieldCheck size={14} />
      {userRoleLabels[role]}
    </span>
  );
}
