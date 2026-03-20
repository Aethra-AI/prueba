// Exportaciones principales del ChatBot
export { default as ChatButton } from './ChatButton';
export { useFloatingChat } from './useFloatingChat';
export { AgentControlPanel } from './AgentControlPanel';

// Exportar tipos
export type { AgentStatus, AgentResponse } from '@/lib/agent-client';

// Exportar estilos (para bundlers que lo soporten)
import './FloatingChat.css';

// Versión del componente
export const CHATBOT_VERSION = '1.1.0';
