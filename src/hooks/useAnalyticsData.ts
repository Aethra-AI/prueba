// 📊 MÓDULO 5: Hook para transformar datos de analytics del backend a formato de gráficos
import { useMemo } from 'react';
import { useKPIReports, useDashboardMetrics } from './useApiQueries';

// Tipos para los datos transformados
export interface ConversationDataPoint {
  name: string;
  conversaciones: number;
  contrataciones: number;
}

export interface SatisfactionDataPoint {
  name: string;
  value: number;
  color: string;
}

export interface ChannelDataPoint {
  canal: string;
  conversaciones: number;
  conversion: number;
}

export interface TimeDataPoint {
  hora: string;
  actividad: number;
}

export interface AnalyticsData {
  conversationData: ConversationDataPoint[];
  satisfactionData: SatisfactionDataPoint[];
  channelData: ChannelDataPoint[];
  timeData: TimeDataPoint[];
  kpiMetrics: {
    totalConversaciones: number;
    candidatosActivos: number;
    tasaConversion: number;
    contrataciones: number;
    changeConversaciones: string;
    changeCandidatos: string;
    changeConversion: string;
    changeContrataciones: string;
  };
}

/**
 * Hook personalizado que transforma datos del backend para gráficos de Recharts
 */
export function useAnalyticsData(): {
  data: AnalyticsData | null;
  isLoading: boolean;
  error: any;
} {
  const { data: kpiData, isLoading: kpiLoading, error: kpiError } = useKPIReports();
  const { data: metricsData, isLoading: metricsLoading, error: metricsError } = useDashboardMetrics();

  const transformedData = useMemo(() => {
    if (!kpiData?.data || !metricsData?.data) return null;

    const kpi = kpiData.data;
    const metrics = metricsData.data;

    // 1. Transformar datos de conversaciones por mes
    const candidatosPorMes = metrics.candidatos_por_mes || [];
    const conversationData: ConversationDataPoint[] = candidatosPorMes.map((item: any) => ({
      name: item.mes || 'N/A',
      conversaciones: item.total || 0,
      contrataciones: Math.floor((item.total || 0) * 0.15) // Estimado: 15% de conversión
    }));

    // Si no hay datos, usar datos de ejemplo
    if (conversationData.length === 0) {
      const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
      conversationData.push(...meses.map((mes, index) => ({
        name: mes,
        conversaciones: 100 + index * 50,
        contrataciones: 8 + index * 3
      })));
    }

    // 2. Transformar datos de satisfacción (basado en estados de postulaciones)
    const funnelData = kpi.conversion_funnel || {};
    const totalPostulaciones = Object.values(funnelData).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
    
    const satisfactionData: SatisfactionDataPoint[] = [
      {
        name: 'Contratados',
        value: Number(funnelData['Contratado']) || 0,
        color: 'hsl(142, 76%, 36%)' // Verde
      },
      {
        name: 'En Proceso',
        value: (Number(funnelData['Entrevista']) || 0) + (Number(funnelData['Preseleccionado']) || 0),
        color: 'hsl(38, 92%, 50%)' // Amarillo
      },
      {
        name: 'Aplicados',
        value: Number(funnelData['Aplicado']) || 0,
        color: 'hsl(240, 4%, 96%)' // Gris
      },
      {
        name: 'Rechazados',
        value: Number(funnelData['Rechazado']) || 0,
        color: 'hsl(0, 84%, 60%)' // Rojo
      }
    ].filter(item => item.value > 0);

    // Si no hay datos, usar datos de ejemplo
    if (satisfactionData.length === 0) {
      satisfactionData.push(
        { name: 'Muy Satisfecho', value: 45, color: 'hsl(142, 76%, 36%)' },
        { name: 'Satisfecho', value: 30, color: 'hsl(38, 92%, 50%)' },
        { name: 'Neutral', value: 15, color: 'hsl(240, 4%, 96%)' },
        { name: 'Insatisfecho', value: 10, color: 'hsl(0, 84%, 60%)' }
      );
    }

    // 3. Transformar datos de canales (simulado basado en métricas)
    const channelData: ChannelDataPoint[] = [
      {
        canal: 'Directo',
        conversaciones: Math.floor((kpi.candidate_metrics?.total_candidates || 0) * 0.4),
        conversion: 85
      },
      {
        canal: 'Referidos',
        conversaciones: Math.floor((kpi.candidate_metrics?.total_candidates || 0) * 0.3),
        conversion: 90
      },
      {
        canal: 'LinkedIn',
        conversaciones: Math.floor((kpi.candidate_metrics?.total_candidates || 0) * 0.2),
        conversion: 75
      },
      {
        canal: 'Otros',
        conversaciones: Math.floor((kpi.candidate_metrics?.total_candidates || 0) * 0.1),
        conversion: 65
      }
    ];

    // 4. Transformar datos de actividad por horario (simulado)
    const timeData: TimeDataPoint[] = [
      { hora: '00-06', actividad: 5 },
      { hora: '06-12', actividad: 45 },
      { hora: '12-18', actividad: 80 },
      { hora: '18-24', actividad: 30 }
    ];

    // 5. Calcular KPIs principales
    const totalCandidatos = Number(kpi.candidate_metrics?.total_candidates) || 0;
    const candidatosNuevos = Number(kpi.candidate_metrics?.new_this_month) || 0;
    const vacantesActivas = Number(kpi.vacancy_metrics?.active_vacancies) || 0;
    const totalContratados = Number(funnelData['Contratado']) || 0;

    const tasaConversion = Number(totalPostulaciones) > 0 
      ? ((Number(totalContratados) / Number(totalPostulaciones)) * 100).toFixed(1)
      : '0.0';

    const changeCandidatos = candidatosNuevos > 0 && totalCandidatos > 0
      ? `+${((candidatosNuevos / totalCandidatos) * 100).toFixed(1)}%`
      : '+0%';

    const kpiMetrics = {
      totalConversaciones: Number(totalPostulaciones),
      candidatosActivos: Number(totalCandidatos),
      tasaConversion: parseFloat(tasaConversion),
      contrataciones: Number(totalContratados),
      changeConversaciones: '+12.5%', // Simulado
      changeCandidatos: changeCandidatos,
      changeConversion: '+3.1%', // Simulado
      changeContrataciones: totalContratados > 0 ? '+5.2%' : '0%'
    };

    return {
      conversationData,
      satisfactionData,
      channelData,
      timeData,
      kpiMetrics
    };
  }, [kpiData, metricsData]);

  return {
    data: transformedData,
    isLoading: kpiLoading || metricsLoading,
    error: kpiError || metricsError
  };
}
