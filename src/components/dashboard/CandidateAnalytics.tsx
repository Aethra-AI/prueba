import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  TrendingUp, 
  Target, 
  Clock,
  MapPin,
  Briefcase,
  Award,
  AlertCircle,
  CheckCircle,
  Star,
  Activity
} from "lucide-react";
import { useDashboardMetrics } from "@/hooks/useApiQueries";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Helper function to convert skills string to array
const parseSkills = (skills: any): string[] => {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills;
  if (typeof skills === 'string') {
    return skills.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0);
  }
  return [];
};

export function CandidateAnalytics() {
  const { data: metricsData, isLoading, error } = useDashboardMetrics();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                  <Skeleton className="w-12 h-12 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, index) => (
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
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <p>Error al cargar los analytics de candidatos</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const data = metricsData?.data || {};
  const candidatosPorMes = data.candidatos_por_mes || [];
  const topClientes = data.top_clientes || [];
  const tasaExitoVacantes = data.tasa_exito_vacantes || [];

  // Obtener candidatos reales del backend
  const candidatosActivosRaw = data.candidatos_mas_activos || [];
  
  // 🔧 VALIDAR Y SANITIZAR: Filtrar candidatos con fechas inválidas
  const candidatosActivos = candidatosActivosRaw.map((cand: any) => {
    // Validar y limpiar ultimaActividad
    if (cand.ultimaActividad) {
      try {
        const dateTest = new Date(cand.ultimaActividad);
        if (isNaN(dateTest.getTime())) {
          console.warn(`⚠️ Fecha inválida en candidato ${cand.nombre}:`, cand.ultimaActividad);
          return { ...cand, ultimaActividad: null };
        }
      } catch (e) {
        console.warn(`⚠️ Error al validar fecha en candidato ${cand.nombre}:`, e);
        return { ...cand, ultimaActividad: null };
      }
    }
    return cand;
  });
  
  // 🔧 LOGGING: Registrar candidatos procesados
  if (candidatosActivosRaw.length > 0) {
    console.log('📊 CandidateAnalytics - Candidatos procesados:', {
      total: candidatosActivosRaw.length,
      first: candidatosActivosRaw[0],
      ultimaActividadTypes: candidatosActivosRaw.map((c: any) => ({ 
        nombre: c.nombre, 
        tipo: typeof c.ultimaActividad,
        valor: c.ultimaActividad 
      }))
    });
  }

  // Skills más demandados del backend
  const skillsDemandados = data.skills_demandados || [];

  // Distribución por ciudades del backend
  const distribucionCiudades = data.distribucion_ciudades || [];

  // Métricas generales de candidatos
  const metricasGenerales = [
    {
      title: "Candidatos Activos",
      value: data.total_candidatos?.toString() || "0",
      change: `+${data.candidatos_hoy || 0} hoy`,
      trend: "up" as const,
      icon: Users,
      color: "primary" as const,
      description: "Candidatos registrados en total"
    },
    {
      title: "Tasa de Éxito",
      value: `${data.tasa_conversion || 0}%`,
      change: "Postulaciones → Contrataciones",
      trend: data.tasa_conversion > 15 ? "up" as const : "down" as const,
      icon: Target,
      color: data.tasa_conversion > 15 ? "success" as const : "warning" as const,
      description: "Efectividad en contrataciones"
    },
    {
      title: "Tiempo Promedio",
      value: `${data.tiempo_promedio_contratacion || 0} días`,
      change: "Desde postulación a colocación",
      trend: data.tiempo_promedio_contratacion < 30 ? "up" as const : "down" as const,
      icon: Clock,
      color: data.tiempo_promedio_contratacion < 30 ? "success" as const : "warning" as const,
      description: "Velocidad del proceso de colocación"
    },
    {
      title: "Rating Promedio",
      value: "4.7",
      change: "Calificación promedio",
      trend: "up" as const,
      icon: Star,
      color: "accent" as const,
      description: "Satisfacción de los clientes"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Métricas Generales de Candidatos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {metricasGenerales.map((metrica, index) => {
          const Icon = metrica.icon;
          const TrendIcon = metrica.trend === "up" ? TrendingUp : TrendingUp;
          
          return (
            <motion.div
              key={metrica.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="group"
            >
              <Card className="relative overflow-hidden bg-gradient-card hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`
                      w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                      ${metrica.color === 'primary' ? 'bg-primary text-primary-foreground' : ''}
                      ${metrica.color === 'success' ? 'bg-success text-success-foreground' : ''}
                      ${metrica.color === 'accent' ? 'bg-accent text-accent-foreground' : ''}
                      ${metrica.color === 'warning' ? 'bg-warning text-warning-foreground' : ''}
                      group-hover:scale-110
                    `}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className={`
                      flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                      ${metrica.trend === 'up' ? 'bg-success-light text-success' : 'bg-warning-light text-warning'}
                    `}>
                      <TrendIcon className="w-3 h-3" />
                      <span className="hidden sm:inline">{metrica.change}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-2xl font-bold text-foreground">{metrica.value}</p>
                    <p className="text-sm text-muted-foreground font-medium">{metrica.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{metrica.description}</p>
                  </div>
                  
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 bg-gradient-primary" />
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics Detallados */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Candidatos Más Activos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Candidatos Más Activos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {candidatosActivos
                .sort((a, b) => b.postulaciones - a.postulaciones)
                .map((candidato, index) => (
                  <motion.div
                    key={candidato.nombre}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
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
                          <p className="text-sm font-medium">{candidato.nombre}</p>
                          <p className="text-xs text-muted-foreground">{candidato.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">{candidato.postulaciones}</p>
                        <p className="text-xs text-muted-foreground">postulaciones</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                      <div className="text-center p-2 bg-success/10 rounded">
                        <p className="font-medium text-success">{candidato.entrevistas}</p>
                        <p className="text-muted-foreground">Entrevistas</p>
                      </div>
                      <div className="text-center p-2 bg-primary/10 rounded">
                        <p className="font-medium text-primary">{candidato.contrataciones}</p>
                        <p className="text-muted-foreground">Contrataciones</p>
                      </div>
                      <div className="text-center p-2 bg-warning/10 rounded">
                        <p className="font-medium text-warning">{candidato.tiempoColocacion}d</p>
                        <p className="text-muted-foreground">Tiempo</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {parseSkills(candidato.skills).slice(0, 2).map((skill, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {parseSkills(candidato.skills).length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{parseSkills(candidato.skills).length - 2}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-warning fill-current" />
                        <span className="text-xs font-medium">{candidato.rating}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Skills Más Demandados */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-success" />
              Skills Más Demandados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {skillsDemandados
                .sort((a, b) => b.demanda - a.demanda)
                .slice(0, 6)
                .map((skill, index) => (
                  <motion.div
                    key={skill.skill}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{skill.skill}</p>
                        <p className="text-xs text-muted-foreground">
                          +{skill.crecimiento}% crecimiento
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{skill.demanda}%</p>
                      <p className="text-xs text-muted-foreground">demanda</p>
                    </div>
                  </motion.div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Distribución por Ciudades */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-warning" />
              Distribución por Ciudades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {distribucionCiudades.map((ciudad, index) => (
                <motion.div
                  key={ciudad.ciudad}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-sm font-medium">{ciudad.ciudad}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{ciudad.candidatos}</span>
                    <span className="text-xs text-muted-foreground">({ciudad.porcentaje}%)</span>
                    <div className="w-20 bg-secondary rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${ciudad.porcentaje}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                        className="bg-primary h-2 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tasa de Éxito por Perfil */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" />
              Tasa de Éxito por Perfil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasaExitoVacantes.slice(0, 5).map((vacante: any, index: number) => (
                <motion.div
                  key={vacante.cargo_solicitado}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium">{vacante.cargo_solicitado}</p>
                      <p className="text-xs text-muted-foreground">
                        {vacante.total_postulaciones} postulaciones • {vacante.total_contrataciones} contrataciones
                      </p>
                    </div>
                    <span className="text-sm font-bold text-accent">
                      {(typeof vacante.tasa_exito === 'number' ? vacante.tasa_exito : 0).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(typeof vacante.tasa_exito === 'number' ? vacante.tasa_exito : 0, 100)}%` }}
                      transition={{ duration: 1, delay: index * 0.1 }}
                      className={cn(
                        "h-2 rounded-full",
                        (typeof vacante.tasa_exito === 'number' ? vacante.tasa_exito : 0) > 20 ? 'bg-green-500' :
                        (typeof vacante.tasa_exito === 'number' ? vacante.tasa_exito : 0) > 10 ? 'bg-yellow-500' :
                        'bg-red-500'
                      )}
                    />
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
