import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { UserReports } from "@/components/dashboard/UserReports";
import { ClientReports } from "@/components/dashboard/ClientReports";
import { CandidateAnalytics } from "@/components/dashboard/CandidateAnalytics";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, FileText, Building, UserCheck, Shield, Info } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext"; // 🔐 MÓDULO F5
import { Badge } from "@/components/ui/badge"; // 🔐 MÓDULO F5
import { Alert, AlertDescription } from "@/components/ui/alert"; // 🔐 MÓDULO F5
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function Dashboard() {
  const { user, isAdmin, isSupervisor } = useAuth(); // 🔐 MÓDULO F5
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, duration: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <ErrorBoundary>
      <Layout>
        {/* Hero Section */}
        <ErrorBoundary fallback={<div className="p-4">Error cargando Hero Section</div>}>
          <HeroSection />
        </ErrorBoundary>
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="p-6 space-y-6"
        >
          {/* Header */}
          <motion.div variants={itemVariants}>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                <Badge 
                  variant={isAdmin() ? "default" : isSupervisor() ? "secondary" : "outline"}
                  className="flex items-center gap-1"
                >
                  <Shield className="w-3 h-3" />
                  {user?.role || 'Usuario'}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Bienvenido de vuelta al panel de control de Zenno CRM
              </p>
              {!isAdmin() && (
                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    {isSupervisor() 
                      ? "Estás viendo métricas de tu equipo + recursos propios" 
                      : "Estás viendo solo tus métricas y recursos"}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </motion.div>


          {/* Tabs para diferentes vistas del dashboard */}
          <motion.div variants={itemVariants}>
            <Tabs defaultValue="users" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Usuarios</span>
                </TabsTrigger>
                <TabsTrigger value="clients" className="flex items-center gap-2">
                  <Building className="w-4 h-4" />
                  <span className="hidden sm:inline">Clientes</span>
                </TabsTrigger>
                <TabsTrigger value="candidates" className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  <span className="hidden sm:inline">Candidatos</span>
                </TabsTrigger>
                <TabsTrigger value="activity" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Actividad</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="users" className="space-y-6">
                <ErrorBoundary fallback={<div className="p-4">Error cargando UserReports</div>}>
                  <motion.div variants={itemVariants}>
                    <UserReports />
                  </motion.div>
                </ErrorBoundary>
              </TabsContent>

              <TabsContent value="clients" className="space-y-6">
                <ErrorBoundary fallback={<div className="p-4">Error cargando ClientReports</div>}>
                  <motion.div variants={itemVariants}>
                    <ClientReports />
                  </motion.div>
                </ErrorBoundary>
              </TabsContent>

              <TabsContent value="candidates" className="space-y-6">
                <ErrorBoundary fallback={<div className="p-4">Error cargando CandidateAnalytics</div>}>
                  <motion.div variants={itemVariants}>
                    <CandidateAnalytics />
                  </motion.div>
                </ErrorBoundary>
              </TabsContent>

              <TabsContent value="activity" className="space-y-6">
                <ErrorBoundary fallback={<div className="p-4">Error cargando RecentActivity</div>}>
                  <motion.div variants={itemVariants}>
                    <RecentActivity />
                  </motion.div>
                </ErrorBoundary>
              </TabsContent>
            </Tabs>
          </motion.div>
        </motion.div>
      </Layout>
    </ErrorBoundary>
  );
}