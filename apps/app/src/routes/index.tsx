import { Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import {
  ConfirmPasswordResetPage,
  LoginPage,
  RequestPasswordResetPage,
} from "@/features/auth";
import { DashboardPage } from "@/features/dashboard";
import { AcceptInvitationPage } from "@/features/invitations/pages";
import type { UserRole } from "@/features/users";
import { AppLayout, AuthLayout, LoadingPage } from "@/layouts";

import { ClientDetailsPage } from "@/features/clients/pages/ClientDetailsPage";
import { CreateClientFormPage } from "@/features/clients/pages/CreateClientFormPage";
import { ProtectedRoute, RoleRoute } from "./guards";
import {
  AuditPage,
  ClientsPage,
  CreateProjectFormPage,
  MessagesPage,
  NotificationsPage,
  ProjectDetailsPage,
  ProjectsPage,
  StageDetailsPage,
  TaskDetailsPage,
  UserDetailsPage,
  UsersPage,
} from "./lazy-pages";
import { paths } from "./paths";

const staffRoles: UserRole[] = ["admin", "engineer", "architect", "technical"];

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<LoadingPage />}>{element}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to={paths.app.dashboard} replace />,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: paths.auth.login,
        element: <LoginPage />,
      },
      {
        path: paths.auth.requestPasswordReset,
        element: <RequestPasswordResetPage />,
      },
      {
        path: paths.auth.confirmPasswordReset,
        element: <ConfirmPasswordResetPage />,
      },
      {
        path: paths.auth.acceptInvitation,
        element: <AcceptInvitationPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: paths.app.dashboard,
            element: <DashboardPage />,
          },
          {
            path: paths.app.projects.main,
            element: withSuspense(<ProjectsPage />),
          },
          {
            path: paths.app.projects.new,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<CreateProjectFormPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.projects.details,
            element: withSuspense(<ProjectDetailsPage />),
          },
          {
            path: paths.app.projects.stage,
            element: withSuspense(<StageDetailsPage />),
          },
          {
            path: paths.app.projects.task,
            element: withSuspense(<TaskDetailsPage />),
          },
          {
            path: paths.app.messages,
            element: withSuspense(<MessagesPage />),
          },
          {
            path: paths.app.notifications,
            element: withSuspense(<NotificationsPage />),
          },
          {
            path: paths.app.clients.main,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<ClientsPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.clients.new,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<CreateClientFormPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.clients.details,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<ClientDetailsPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.users.main,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<UsersPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.users.details,
            element: (
              <RoleRoute allowedRoles={staffRoles}>
                {withSuspense(<UserDetailsPage />)}
              </RoleRoute>
            ),
          },
          {
            path: paths.app.audit,
            element: (
              <RoleRoute allowedRoles={["admin"]}>
                {withSuspense(<AuditPage />)}
              </RoleRoute>
            ),
          },
        ],
      },
    ],
  },
]);
