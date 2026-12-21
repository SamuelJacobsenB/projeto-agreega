import { useQuery } from "@tanstack/react-query";

import { auditService } from "../audit.service";
import { auditQueryKeys } from "../query-keys";
import type { AuditLogQuery } from "../types";

export function useAuditLogs(params: AuditLogQuery = {}) {
  const { data, ...query } = useQuery({
    queryKey: auditQueryKeys.list(params),
    queryFn: () => auditService.list(params),
  });

  return { auditLogs: data?.data || [], ...query };
}
