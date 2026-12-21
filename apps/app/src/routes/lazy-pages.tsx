import { lazy } from "react";

export const AuditPage = lazy(() =>
  import("@/features/audit/pages").then((module) => ({
    default: module.AuditPage,
  })),
);
export const ClientsPage = lazy(() =>
  import("@/features/clients/pages").then((module) => ({
    default: module.ClientsPage,
  })),
);
export const MessagesPage = lazy(() =>
  import("@/features/messages/pages").then((module) => ({
    default: module.MessagesPage,
  })),
);
export const NotificationsPage = lazy(() =>
  import("@/features/notifications/pages").then((module) => ({
    default: module.NotificationsPage,
  })),
);
export const ProjectDetailsPage = lazy(() =>
  import("@/features/projects/pages").then((module) => ({
    default: module.ProjectDetailsPage,
  })),
);
export const ProjectsPage = lazy(() =>
  import("@/features/projects/pages").then((module) => ({
    default: module.ProjectsPage,
  })),
);
export const UsersPage = lazy(() =>
  import("@/features/users/pages").then((module) => ({
    default: module.UsersPage,
  })),
);
export const UserDetailsPage = lazy(() =>
  import("@/features/users/pages").then((module) => ({
    default: module.UserDetailsPage,
  })),
);
