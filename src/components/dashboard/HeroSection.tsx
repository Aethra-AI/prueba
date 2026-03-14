import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Zap, Users, TrendingUp } from "lucide-react";
import dashboardHero from "@/assets/dashboard-hero.jpg";
import { useDashboardStats } from "@/hooks/useApiQueries";

export function HeroSection() {
  const { data: statsData, isLoading: statsLoading, error: statsError } = useDashboardStats();
  
  // 🔧 LOGGING
  console.log('📊 HeroSection - Renderizando, datos:', {
    hasData: !!statsData,
    isLoading: statsLoading,
    hasError: !!statsError,
    dataKeys: statsData?.data ? Object.keys(statsData.data) : []
  });
  
  // Datos por defecto mientras cargan los datos reales
  const defaultStats = [
    { label: "Candidatos Activos", value: "0", change: "+0%" },
    { label: "Tasa de Conversión", value: "0%", change: "+0%" },
    { label: "IA Automatizada", value: "94%", change: "+8%" },
    { label: "Tiempo de Respuesta", value: "1.5min", change: "-15%" },
  ];
  
  // Usar datos reales si están disponibles, sino usar los por defecto
  let stats = defaultStats;
  if (statsData?.data) {
    try {
      stats = [
        {
          label: statsData.data.candidatos_activos?.label || "Candidatos Activos",
          value: String(statsData.data.candidatos_activos?.valor ?? 0),
          change: statsData.data.candidatos_activos?.cambio || "+0%"
        },
        {
          label: statsData.data.tasa_conversion?.label || "Tasa de Conversión",
          value: String(statsData.data.tasa_conversion?.valor ?? "0%"),
          change: statsData.data.tasa_conversion?.cambio || "+0%"
        },
        {
          label: statsData.data.automatizacion?.label || "IA Automatizada",
          value: String(statsData.data.automatizacion?.valor ?? "94%"),
          change: statsData.data.automatizacion?.cambio || "+8%"
        },
        {
          label: statsData.data.tiempo_respuesta?.label || "Tiempo de Respuesta",
          value: String(statsData.data.tiempo_respuesta?.valor ?? "1.5min"),
          change: statsData.data.tiempo_respuesta?.cambio || "-15%"
        }
      ];
    } catch (e) {
      console.error('❌ Error procesando statsData en HeroSection:', e);
      stats = defaultStats;
    }
  }
  
  return renderHeroContent(stats);
}

function renderHeroContent(stats: Array<{label: string, value: string, change: string}>) {

  return (
    <div className="relative overflow-hidden bg-gradient-hero text-primary-foreground">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-grid-pattern" />
      </div>
      
      {/* Hero Content */}
      <div className="relative px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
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
                  className="text-4xl font-bold tracking-tight sm:text-6xl"
                >
                  Gestión Inteligente de{" "}
                  <span className="bg-gradient-to-r from-primary-light to-white bg-clip-text text-transparent">
                    Talento
                  </span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="text-xl text-primary-light/90 leading-relaxed max-w-2xl"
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
                >
                  <Zap className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                  Explorar Dashboard
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                <Button 
                  size="xl" 
                  variant="outline"
                  className="border-primary-light/30 text-primary-light hover:bg-primary-light/10"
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
                className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8"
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
            
            {/* Right Content - Hero Image */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10"
              >
                <img
                  src={dashboardHero}
                  alt="Zenno CRM Dashboard"
                  className="w-full h-auto rounded-2xl shadow-2xl ring-1 ring-white/10"
                />
              </motion.div>
              
              {/* Floating Elements */}
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, 0] 
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-accent rounded-full opacity-20 blur-xl"
              />
              
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, -3, 0] 
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-12 -left-8 w-32 h-32 bg-gradient-primary rounded-full opacity-15 blur-2xl"
              />
            </motion.div>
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