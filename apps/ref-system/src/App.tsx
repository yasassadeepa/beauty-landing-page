import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PwaInstallProvider } from "./context/PwaInstallContext";
import { PwaInstallModal } from "./components/PwaInstallModal";
import { LoginPage } from "./pages/LoginPage";
import { DistributorDashboard } from "./pages/distributor/DistributorDashboard";
import { BrandAdminDashboard } from "./pages/site/BrandAdminDashboard";
import { SuperAdminDashboard } from "./pages/admin/SuperAdminDashboard";
import { UserRole } from "@kiyona/shared-types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

const getRolePath = (role: UserRole): string | null => {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "SITE_OWNER") return "/site";
  if (role === "DISTRIBUTOR") return "/distributor";
  return null;
};

const ProtectedRoute: React.FC<{
  allowedRoles: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
        Loading session...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRolePath(user.role) || "/login"} replace />;
  }
  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getRolePath(user.role) || "/login"} replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <PwaInstallProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/distributor"
                element={
                  <ProtectedRoute allowedRoles={["DISTRIBUTOR"]}>
                    <DistributorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/site"
                element={
                  <ProtectedRoute allowedRoles={["SITE_OWNER", "SUPER_ADMIN"]}>
                    <BrandAdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                    <SuperAdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </BrowserRouter>
          <PwaInstallModal />
        </AuthProvider>
      </PwaInstallProvider>
    </QueryClientProvider>
  );
};

export default App;

