import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

// Guards & Utilities
import PrivateRoute from "@/components/PrivateRoute";
import PublicRoute from "@/components/PublicRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import token from "@/lib/utilities";
import Notification from "@/components/ui/Notification";
import Spinner from "@/components/ui/Spinner";

// The first page most people see, so it stays in the main file
import LoginPage from "@/pages/auth/LoginPage";

// Auth
const ChangePasswordPage = lazy(() => import("@/pages/auth/ChangePasswordPage"));

// Dashboards
const SalesDashboard = lazy(() => import("@/pages/dashboard/SalesDashboard"));
const AdminDashboard = lazy(() => import("@/pages/dashboard/AdminDashboard"));
const ManagerDashboard = lazy(() => import("@/pages/dashboard/ManagerDashboard"));

// Users
const ManageUsers = lazy(() => import("@/pages/users/ManageUsers"));

// Teams
const ManageTeams = lazy(() => import("@/pages/teams/ManageTeams"));
const ViewTeamPage = lazy(() => import("@/pages/teams/ViewTeamPage"));
const ManagerTeam = lazy(() => import("@/pages/teams/ManagerTeam"));

// Leads
const ManageLeads = lazy(() => import("@/pages/leads/ManageLeads"));
const LeadsImport = lazy(() => import("@/pages/leads/LeadsImport"));
const SalesLeads = lazy(() => import("@/pages/leads/SalesLeads"));
const LeadExport = lazy(() => import("@/pages/leadexport"));

// Reports
const AdminReports = lazy(() => import("@/pages/reports/AdminReports"));

// Profile
const ProfilePage = lazy(() => import("@/pages/profile/ProfilePage"));

// Settings
const AdminSettings = lazy(() => import("@/pages/settings/AdminSettings"));

// Shared
const NotFound = lazy(() => import("@/pages/NotFound"));

const protectedRoutes = [
  // Any role
  { path: "/change-password", element: ChangePasswordPage },

  // Dashboards
  { path: "/dashboard", element: SalesDashboard, roles: ["sales_rep"] },
  { path: "/admin/dashboard", element: AdminDashboard, roles: ["admin"] },
  { path: "/manager/dashboard", element: ManagerDashboard, roles: ["manager"] },

  // Users
  { path: "/admin/users", element: ManageUsers, roles: ["admin"] },

  // Teams
  { path: "/admin/teams", element: ManageTeams, roles: ["admin"] },
  { path: "/admin/teams/:id", element: ViewTeamPage, roles: ["admin"] },
  { path: "/manager/team", element: ManagerTeam, roles: ["manager"] },

  // Leads
  { path: "/admin/leads", element: ManageLeads, roles: ["admin"] },
  { path: "/admin/leads/import", element: LeadsImport, roles: ["admin"] },
  { path: "/admin/leads/export", element: LeadExport, roles: ["admin"] },
  { path: "/manager/leads", element: ManageLeads, roles: ["manager"] },
  { path: "/leads", element: SalesLeads, roles: ["sales_rep"] },

  // Reports
  { path: "/admin/reports", element: AdminReports, roles: ["admin"] },

  // Profile
  { path: "/manager/profile", element: ProfilePage, roles: ["manager"] },
  { path: "/profile", element: ProfilePage, roles: ["sales_rep"] },

  // Settings
  { path: "/admin/settings", element: AdminSettings, roles: ["admin"] },
];

const publicRoutes = [
  { path: "/login", element: LoginPage },
];

function AppShell() {
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize session (schedule auto-logout, handle immediate expiry)
    token.initAuthSession(() => {
      Notification.error("Your session expired. Please log in again.");
      navigate("/login", { replace: true });
    });
  }, [navigate]);

  const getDashboardRedirect = () => {
    if (!token.isAuthenticated() || token.isExpired()) return "/login";

    const user = token.getUserData();
    const role = user?.role?.value;

    if (role === "admin") return "/admin/dashboard";
    if (role === "manager") return "/manager/dashboard";
    return "/dashboard"; // default for sales_rep or fallback
  };

  return (
    <>
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center">
              <Spinner message="Loading..." />
            </div>
          }
        >
          <Routes>
            {/* Root redirect by role */}
            <Route path="/" element={<Navigate to={getDashboardRedirect()} replace />} />

            {/* Protected routes */}
            {protectedRoutes.map((route, idx) => (
              <Route
                key={idx}
                path={route.path}
                element={
                  <PrivateRoute allowedRoles={route.roles}>
                    <route.element />
                  </PrivateRoute>
                }
              />
            ))}

            {/* Public routes */}
            {publicRoutes.map((route, idx) => (
              <Route
                key={idx}
                path={route.path}
                element={
                  <PublicRoute>
                    <route.element />
                  </PublicRoute>
                }
              />
            ))}

            {/* Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>

      {/* Toasts */}
      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={true}
        closeOnClick={true}
        draggable={false}
        pauseOnHover={true}
        theme="light"
      />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
