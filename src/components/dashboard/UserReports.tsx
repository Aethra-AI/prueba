import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  TrendingUp, 
  Target, 
  Activity,
  Calendar,
  Award,
  AlertCircle
} from "lucide-react";
import { useDashboardMetrics } from "@/hooks/useApiQueries";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function UserReports() {
  const { data: metricsData, isLoading, error } = useDashboardMetrics();

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        {[...Array(3)].map((_, index) => (
          <Card key={index}>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <p>Error al cargar los reportes de usuarios</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const data = metricsData?.data || {};
  const efectividadUsuario = data.efectividad_usuario || {};
  const topClientes = data.top_clientes || [];
  const tasaExitoVacantes = data.tasa_exito_vacantes || [];

  // Obtener datos reales de usuarios del backend
  const usuariosData = data.usuarios_efectividad || [];

  // Calcular métricas adicionales
  const totalPostulaciones = usuariosData.reduce((sum, user) => sum + user.postulaciones, 0);
  const totalContrataciones = usuariosData.reduce((sum, user) => sum + user.contrataciones, 0);
  const tasaGlobalConversion = totalPostulaciones > 0 ? (totalContrataciones / totalPostulaciones * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Métricas Generales de Usuarios */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Postulaciones</p>
                <p className="text-2xl font-bold">{totalPostulaciones}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Contrataciones</p>
                <p className="text-2xl font-bold">{totalContrataciones}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tasa Global</p>
                <p className="text-2xl font-bold">{tasaGlobalConversion.toFixed(1)}%</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Usuarios Activos</p>
                <p className="text-2xl font-bold">{usuariosData.length}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Activity className="w-6 h-6 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reportes Detallados */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Ranking de Usuarios */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-warning" />
              Ranking de Usuarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {usuariosData.map((usuario, index) => (
                <motion.div
                  key={usuario.nombre}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm",
                      index === 0 ? "bg-yellow-500" :
                      index === 1 ? "bg-gray-400" :
                      index === 2 ? "bg-orange-600" :
                      "bg-primary"
                    )}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{usuario.nombre}</p>
                      <p className="text-xs text-muted-foreground">
                        {usuario.actividad_semanal} actividades/semana
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{usuario.tasa_exito.toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">éxito</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Usuario con Mayor Índice de Contrataciones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-success" />
              Mayor Índice de Contrataciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {usuariosData
                .sort((a, b) => b.tasa_exito - a.tasa_exito)
                .slice(0, 3)
                .map((usuario, index) => (
                  <motion.div
                    key={usuario.nombre}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          #{index + 1}
                        </Badge>
                        <span className="text-sm font-medium">{usuario.nombre}</span>
                      </div>
                      <span className="text-sm font-bold text-success">
                        {usuario.tasa_exito.toFixed(1)}%
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Postulaciones: {usuario.postulaciones}</span>
                        <span>Contrataciones: {usuario.contrataciones}</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(usuario.tasa_exito, 100)}%` }}
                          transition={{ duration: 1, delay: index * 0.2 }}
                          className="bg-success h-2 rounded-full"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Actividad por Usuario */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              Actividad Semanal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {usuariosData
                .sort((a, b) => b.actividad_semanal - a.actividad_semanal)
                .map((usuario, index) => (
                  <motion.div
                    key={usuario.nombre}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                        <Activity className="w-4 h-4 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{usuario.nombre}</p>
                        <p className="text-xs text-muted-foreground">Esta semana</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{usuario.actividad_semanal}</p>
                      <p className="text-xs text-muted-foreground">actividades</p>
                    </div>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
