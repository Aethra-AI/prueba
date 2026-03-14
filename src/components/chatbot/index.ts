import React from 'react';

// Exportaciones principales del ChatBot
export { default } from './ChatBot';
export { default as ChatBot } from './ChatBot';
export { default as FloatingChat } from './FloatingChat';
export { default as ChatButton } from './ChatButton';
export { useFloatingChat } from './useFloatingChat';

// Exportar tipos
export type { ChatBotProps } from './ChatBot';

// Exportar utilidades
export { ChatBotUtils } from './ChatBot';

// Exportar estilos (para bundlers que lo soporten)
import './FloatingChat.css';

// Versión del componente
export const CHATBOT_VERSION = '1.0.0';

// Configuración por defecto
export const DEFAULT_CONFIG = {
  apiBaseUrl: 'https://149.130.160.182.sslip.io',
  theme: 'default' as const,
  initialPosition: { x: 20, y: 20 },
  config: {
    maxMessages: 50,
    enableDrag: true,
    enableNotifications: true,
    autoOpen: false
  }
};

// Hook de conveniencia para verificar compatibilidad
export const useChatBotCompatibility = () => {
  const isReactSupported = typeof React !== 'undefined';
  const isLucideSupported = typeof import('lucide-react') !== 'undefined';
  const isBrowserSupported = typeof window !== 'undefined';
  
  return {
    isReactSupported,
    isLucideSupported,
    isBrowserSupported,
    isFullyCompatible: isReactSupported && isBrowserSupported
  };
};
