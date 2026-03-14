import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import ProtectedLayout from "@/components/layout/ProtectedLayout";
import Dashboard from "./pages/Dashboard";
import CandidatesResponsive from "./pages/CandidatesResponsive";
import VacanciesResponsive from "./pages/VacanciesResponsive";
import ApplicationsAndInterviews from "./pages/ApplicationsAndInterviews";
import Analytics from "./pages/Analytics";
import Calendar from "./pages/Calendar";
import Email from "./pages/Email";
import Settings from "./pages/Settings";
import UsersManagement from "./pages/UsersManagement";
import Clients from "./pages/Clients";
import Hired from "./pages/Hired";
import Conversations from "./pages/Conversations";
import ChatMobile from "./pages/ChatMobile";
import NotFound from "./pages/NotFound";
import TeamManagement from "./pages/TeamManagement"; // 🔐 MÓDULO F4
import { useAuth } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import React from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// 🔐 Fase 4: Guard de pestañas por acceso (usa AuthContext)
const TabGuard: React.FC<{ tabs: string | string[], children: React.ReactNode }> = ({ tabs, children }) => {
  const { hasTabAccess, user, isLoading, logout } = useAuth();
  const keys = Array.isArray(tabs) ? tabs : [tabs];

  // Solo mostrar loading durante la inicialización, no en cada navegación
  // Esto mejora la fluidez al navegar entre páginas
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin mx-auto mb-4 rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario después de la carga inicial, algo salió mal
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-2xl font-semibold leading-none tracking-tight">Error de Sesión</h3>
              <p className="text-sm text-muted-foreground">
                No se pudo cargar la información del usuario.
              </p>
            </div>
            <div className="p-6 pt-0">
              <button
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full"
                onClick={() => logout()}
              >
                Volver al Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const allowed = keys.some(k => hasTabAccess(k));

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-2xl font-semibold leading-none tracking-tight">Acceso Denegado</h3>
              <p className="text-sm text-muted-foreground">
                No tienes permisos para acceder a esta sección del sistema.
              </p>
            </div>
            <div className="p-6 pt-0 space-y-4">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <div className="flex gap-2">
                  <svg className="h-4 w-4 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-800">
                    Contacta al administrador si crees que deberías tener acceso a esta sección.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 flex-1"
                  onClick={() => window.location.href = '/#/'}
                >
                  Ir al Dashboard
                </button>
                <button
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2 flex-1"
                  onClick={() => logout()}
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              <Route path="/" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="dashboard">
                      <Dashboard />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/candidates" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="candidates">
                      <CandidatesResponsive />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/vacancies" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="vacancies">
                      <VacanciesResponsive />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/applications-interviews" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs={["applications", "interviews"]}>
                      <ApplicationsAndInterviews />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/conversations" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="conversations">
                      <Conversations />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="analytics">
                      <Analytics />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/calls" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <div>Página no disponible</div>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/email" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="email">
                      <Email />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/calendar" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="calendar">
                      <Calendar />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/reports" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <Analytics />
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/settings" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="settings">
                      <Settings />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="users">
                      <UsersManagement />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/teams" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TeamManagement />
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/clients" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="clients">
                      <Clients />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/hired" element={
                <ProtectedRoute>
                  <ProtectedLayout>
                    <TabGuard tabs="hired">
                      <Hired />
                    </TabGuard>
                  </ProtectedLayout>
                </ProtectedRoute>
              } />
              <Route path="/chat" element={
                <ProtectedRoute>
                  <ChatMobile />
                </ProtectedRoute>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </HashRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
