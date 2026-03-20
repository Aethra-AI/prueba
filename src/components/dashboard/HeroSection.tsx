import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Zap, Users, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import dashboardHero from "@/assets/baner.png";
import { useDashboardMetrics } from "@/hooks/useApiQueries";

export function HeroSection() {
  const navigate = useNavigate();
  const { data: statsData, isLoading: statsLoading, error: statsError } = useDashboardMetrics();
  
  // Datos por defecto mientras cargan los datos reales
  const defaultStats = [
    { label: "Candidatos Activos", value: "0", change: "+0 hoy" },
    { label: "Tasa de Éxito", value: "0%", change: "Conversión de vacantes" },
  ];
  
  // Usar datos reales si están disponibles, sino usar los por defecto
  let stats = defaultStats;
  if (statsData?.data) {
    try {
      stats = [
        {
          label: "Candidatos Activos", 
          value: String(statsData.data.total_candidatos ?? 0),
          change: `+${statsData.data.candidatos_hoy ?? 0} hoy`
        },
        {
          label: "Tasa de Éxito",
          value: `${statsData.data.tasa_conversion ?? 0}%`,
          change: "Postulaciones → Contrataciones"
        }
      ];
    } catch (e) {
      console.error('❌ Error procesando statsData en HeroSection:', e);
      stats = defaultStats;
    }
  }
  
  return renderHeroContent(stats, navigate);
}

function renderHeroContent(stats: Array<{label: string, value: string, change: string}>, navigate: any) {

  return (
    <div className="relative overflow-hidden bg-background text-foreground min-h-[500px] flex flex-col justify-center">
      {/* Background Image / Pattern */}
      <div className="absolute inset-0 z-0">
        <img
          src={dashboardHero}
          alt="Zenno CRM Background"
          className="w-full h-full object-cover object-[center_25%]"
        />
      </div>
      
      {/* Hero Content */}
      <div className="relative z-10 px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-1 items-center max-w-3xl">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="flex items-center gap-2 text-primary-light"
                >
                  <Sparkles className="w-5 h-5" />
                  <span className="text-sm font-medium">Powered by Advanced AI</span>
                </motion.div>
                
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                  className="text-4xl font-bold tracking-tight sm:text-6xl text-white drop-shadow-lg"
                >
                  Gestión Inteligente de{" "}
                  <span className="text-white drop-shadow-md">
                    Talento
                  </span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="text-xl text-gray-300 drop-shadow-md leading-relaxed max-w-2xl"
                >
                  Automatiza tu proceso de reclutamiento con IA avanzada, chatbots inteligentes 
                  y análisis predictivo para encontrar el talento perfecto.
                </motion.p>
              </div>
              
              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button 
                  size="xl" 
                  variant="glass"
                  className="group"
                  // onClick={() => navigate('/esc-flow')} // Descomentar cuando la ruta ESC Flow exista
                >
                  <Zap className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                  ESC Flow
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                <Button 
                  size="xl" 
                  variant="outline"
                  className="border-primary-light/30 text-primary-light hover:bg-primary-light/10"
                  onClick={() => navigate('/candidates')}
                >
                  <Users className="w-5 h-5 mr-2" />
                  Ver Candidatos
                </Button>
              </motion.div>
              
              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="flex gap-12 pt-8"
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + index * 0.1, duration: 0.5 }}
                    className="text-center space-y-2"
                  >
                    <div className="text-3xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-primary-light/80">{stat.label}</div>
                    <div className="flex items-center justify-center gap-1 text-xs text-success">
                      <TrendingUp className="w-3 h-3" />
                      {stat.change}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
            
            {/* (Columna derecha removida porque la imagen ahora es el hero background) */}
          </div>
        </div>
      </div>
      
      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          className="w-full h-12 text-background"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </div>
  );
}