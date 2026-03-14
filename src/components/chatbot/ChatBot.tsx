import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import FloatingChat from './FloatingChat';

interface ChatBotProps {
  /**
   * URL base de la API del backend
   * @default 'https://149.130.160.182.sslip.io'
   */
  apiBaseUrl?: string;
  
  /**
   * Posición inicial de la burbuja (solo desktop)
   * @default { x: 20, y: 20 }
   */
  initialPosition?: { x: number; y: number };
  
  /**
   * Tema del chat
   * @default 'default'
   */
  theme?: 'default' | 'dark' | 'light';
  
  /**
   * Mensaje de bienvenida personalizado
   */
  welcomeMessage?: string;
  
  /**
   * Configuración adicional
   */
  config?: {
    maxMessages?: number;
    enableDrag?: boolean;
    enableNotifications?: boolean;
    autoOpen?: boolean;
  };
}

/**
 * Componente principal del ChatBot flotante
 * 
 * Características:
 * - Burbuja flotante arrastrable (desktop)
 * - Chat responsivo (móvil = pantalla completa)
 * - Integración completa con el backend del CRM
 * - Soporte para todas las funcionalidades del bot IA
 * - Persistencia de posición y estado
 * 
 * @example
 * ```tsx
 * // Uso básico
 * <ChatBot />
 * 
 * // Con configuración personalizada
 * <ChatBot 
 *   apiBaseUrl="https://mi-backend.com"
 *   theme="dark"
 *   config={{
 *     maxMessages: 100,
 *     enableNotifications: true,
 *     autoOpen: false
 *   }}
 * />
 * ```
 */
const ChatBot: React.FC<ChatBotProps> = ({
  apiBaseUrl = 'https://149.130.160.182.sslip.io',
  initialPosition = { x: 20, y: 20 },
  theme = 'default',
  welcomeMessage,
  config = {}
}) => {
  const { token, isAuthenticated } = useAuth();
  console.log('🤖 ChatBot component mounted!', { apiBaseUrl, initialPosition, theme, isAuthenticated, hasToken: !!token });
  // Aplicar tema si se especifica
  React.useEffect(() => {
    if (theme !== 'default') {
      document.documentElement.setAttribute('data-chat-theme', theme);
    }
    
    return () => {
      document.documentElement.removeAttribute('data-chat-theme');
    };
  }, [theme]);

  // Auto-abrir si está configurado
  React.useEffect(() => {
    if (config.autoOpen) {
      // Pequeño delay para permitir que el componente se monte
      const timer = setTimeout(() => {
        const event = new CustomEvent('openChat');
        window.dispatchEvent(event);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [config.autoOpen]);

  // Solo renderizar si está autenticado
  if (!isAuthenticated || !token) {
    return null;
  }

  return (
    <FloatingChat
      apiBaseUrl={apiBaseUrl}
      initialPosition={initialPosition}
      welcomeMessage={welcomeMessage}
      config={config}
      authToken={token}
    />
  );
};

export default ChatBot;

// Exportar también el hook para uso avanzado
export { useFloatingChat } from './useFloatingChat';

// Tipos para uso externo
export type { ChatBotProps };

/**
 * Funciones de utilidad para integración
 */
export const ChatBotUtils = {
  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated: (): boolean => {
    return !!sessionStorage.getItem('auth_token');
  },

  /**
   * Abre el chat programáticamente
   */
  openChat: (): void => {
    const event = new CustomEvent('openChat');
    window.dispatchEvent(event);
  },

  /**
   * Cierra el chat programáticamente
   */
  closeChat: (): void => {
    const event = new CustomEvent('closeChat');
    window.dispatchEvent(event);
  },

  /**
   * Envía un mensaje programáticamente
   */
  sendMessage: (message: string): void => {
    const event = new CustomEvent('sendChatMessage', { 
      detail: { message } 
    });
    window.dispatchEvent(event);
  },

  /**
   * Limpia el historial del chat
   */
  clearChat: (): void => {
    const event = new CustomEvent('clearChat');
    window.dispatchEvent(event);
  },

  /**
   * Obtiene estadísticas del chat
   */
  getChatStats: (): Promise<any> => {
    return new Promise((resolve) => {
      const handler = (event: any) => {
        window.removeEventListener('chatStatsResponse', handler);
        resolve(event.detail);
      };
      
      window.addEventListener('chatStatsResponse', handler);
      
      const event = new CustomEvent('getChatStats');
      window.dispatchEvent(event);
    });
  }
};
