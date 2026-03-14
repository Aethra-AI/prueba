import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface WhatsAppWebSocketMessage {
  type: 'qr_ready' | 'authenticated' | 'ready' | 'disconnected' | 'new_message' | 'message_sent' | 'session_closed' | 'initial_state' | 'qr' | 'status';
  tenantId?: string;
  qrCode?: string;
  message?: string;
  chatId?: string;
  timestamp: string;
  data?: string; // For QR code data
  sessions?: any[];
  totalSessions?: number;
}

interface UseWhatsAppWebSocketOptions {
  onQRReady?: (qrCode: string) => void;
  onAuthenticated?: () => void;
  onReady?: () => void;
  onDisconnected?: (reason: string) => void;
  onNewMessage?: (message: any, chatId: string) => void;
  onMessageSent?: (message: any, chatId: string) => void;
  onSessionClosed?: () => void;
}

export function useWhatsAppWebSocket(options: UseWhatsAppWebSocketOptions = {}) {
  const { user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = () => {
    try {
      // URL del WebSocket - ajustar según tu configuración
      const wsUrl = `ws://localhost:3000/ws`;
      
      console.log('[WhatsApp WebSocket] Conectando a:', wsUrl);
      
      wsRef.current = new WebSocket(wsUrl);
      
      wsRef.current.onopen = () => {
        console.log('[WhatsApp WebSocket] ✅ Conectado');
        setIsConnected(true);
        setConnectionError(null);
        reconnectAttempts.current = 0;
        
        // Enviar información del tenant
        if (user?.id) {
          wsRef.current?.send(JSON.stringify({
            type: 'register_tenant',
            tenantId: user.id,
            userId: user.id
          }));
        }
      };
      
      wsRef.current.onmessage = (event) => {
        try {
          const data: WhatsAppWebSocketMessage = JSON.parse(event.data);
          console.log('[WhatsApp WebSocket] 📨 Mensaje recibido:', data);
          
          // Solo procesar mensajes para este tenant
          if (data.tenantId && data.tenantId !== user?.id) {
            return;
          }
          
          switch (data.type) {
            case 'qr_ready':
              if (data.qrCode) {
                options.onQRReady?.(data.qrCode);
              }
              break;
              
            case 'authenticated':
              options.onAuthenticated?.();
              break;
              
            case 'ready':
              options.onReady?.();
              break;
              
            case 'disconnected':
              options.onDisconnected?.(data.message || 'Desconectado');
              break;
              
            case 'new_message':
              if (data.message && data.chatId) {
                options.onNewMessage?.(data.message, data.chatId);
              }
              break;
              
            case 'message_sent':
              if (data.message && data.chatId) {
                options.onMessageSent?.(data.message, data.chatId);
              }
              break;
              
            case 'session_closed':
              options.onSessionClosed?.();
              break;
              
            case 'initial_state':
              // Handle initial state message from backend
              console.log('[WhatsApp WebSocket] Estado inicial recibido:', data);
              break;
              
            case 'qr':
              // Handle QR code from old backend format
              if (data.data) {
                options.onQRReady?.(data.data);
              }
              break;
              
            case 'status':
              // Handle status updates from old backend format
              console.log('[WhatsApp WebSocket] Estado recibido:', data.message);
              if (data.message === 'Conectado') {
                options.onReady?.();
              } else if (data.message === 'Desconectado') {
                options.onDisconnected?.('Desconectado');
              }
              break;
              
            default:
              console.log('[WhatsApp WebSocket] Tipo de mensaje no reconocido:', data.type);
          }
        } catch (error) {
          console.error('[WhatsApp WebSocket] Error procesando mensaje:', error);
        }
      };
      
      wsRef.current.onclose = (event) => {
        console.log('[WhatsApp WebSocket] 🔌 Conexión cerrada:', event.code, event.reason);
        setIsConnected(false);
        
        // Intentar reconectar si no fue un cierre intencional
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          console.log(`[WhatsApp WebSocket] 🔄 Reintentando conexión en ${delay}ms...`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++;
            connect();
          }, delay);
        } else if (reconnectAttempts.current >= maxReconnectAttempts) {
          setConnectionError('No se pudo conectar después de varios intentos');
        }
      };
      
      wsRef.current.onerror = (error) => {
        console.error('[WhatsApp WebSocket] ❌ Error:', error);
        setConnectionError('Error de conexión WebSocket');
      };
      
    } catch (error) {
      console.error('[WhatsApp WebSocket] Error al conectar:', error);
      setConnectionError('Error al establecer conexión');
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'Desconexión intencional');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    reconnectAttempts.current = 0;
  };

  const sendMessage = (type: string, payload: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type,
        tenantId: user?.id,
        timestamp: new Date().toISOString(),
        ...payload
      };
      
      console.log('[WhatsApp WebSocket] 📤 Enviando mensaje:', message);
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('[WhatsApp WebSocket] No se puede enviar mensaje - WebSocket no conectado');
    }
  };

  useEffect(() => {
    if (user?.id) {
      connect();
    }
    
    return () => {
      disconnect();
    };
  }, [user?.id]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return {
    isConnected,
    connectionError,
    sendMessage,
    connect,
    disconnect
  };
}
