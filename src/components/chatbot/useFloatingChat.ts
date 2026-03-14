import { useState, useEffect, useCallback } from 'react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

interface UseChatOptions {
  apiBaseUrl?: string;
  maxMessages?: number;
  welcomeMessage?: string;
  authToken?: string;
}

export const useFloatingChat = (options: UseChatOptions = {}) => {
  const {
    apiBaseUrl = 'https://149.130.160.182.sslip.io',
    maxMessages = 50,
    welcomeMessage = '¡Hola! Soy tu asistente de reclutamiento inteligente. Puedo ayudarte con:\n\n• Buscar candidatos\n• Gestionar postulaciones\n• Programar entrevistas\n• Crear campañas de WhatsApp\n• Análisis predictivo\n• Y mucho más...\n\n¿En qué puedo ayudarte hoy?',
    authToken
  } = options;

  // Estados
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clave para localStorage - agregar timestamp para evitar caché
  const STORAGE_KEY = 'chatbot_messages_v2';

  // Cargar mensajes desde localStorage al inicializar
  useEffect(() => {
    console.log('🔍 Cargando mensajes desde localStorage...');
    try {
      const savedMessages = localStorage.getItem(STORAGE_KEY);
      console.log('📦 Mensajes guardados encontrados:', savedMessages ? 'Sí' : 'No');
      
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        console.log('📝 Mensajes parseados:', parsedMessages.length);
        
        // Convertir timestamps de string a Date
        const messagesWithDates = parsedMessages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(messagesWithDates);
        console.log('✅ Mensajes cargados desde localStorage');
      } else {
        // Si no hay mensajes guardados, inicializar con mensaje de bienvenida
        const welcomeMsg = {
          id: 'welcome',
          type: 'bot',
          content: welcomeMessage,
          timestamp: new Date()
        };
        setMessages([welcomeMsg]);
        console.log('🆕 Inicializando con mensaje de bienvenida');
      }
    } catch (error) {
      console.error('❌ Error loading messages from localStorage:', error);
      // En caso de error, inicializar con mensaje de bienvenida
      setMessages([{
        id: 'welcome',
        type: 'bot',
        content: welcomeMessage,
        timestamp: new Date()
      }]);
    }
  }, [welcomeMessage, STORAGE_KEY]);

  // Guardar mensajes en localStorage cuando cambien
  useEffect(() => {
    if (messages.length > 0) {
      try {
        console.log('💾 Guardando mensajes en localStorage:', messages.length, 'mensajes');
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        console.log('✅ Mensajes guardados exitosamente');
      } catch (error) {
        console.error('❌ Error saving messages to localStorage:', error);
      }
    }
  }, [messages, STORAGE_KEY]);

  // Función para enviar mensaje
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return false;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: content.trim(),
      timestamp: new Date()
    };

    // Agregar mensaje del usuario
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      // Usar el token pasado como parámetro o como fallback el localStorage
      const token = authToken || sessionStorage.getItem('auth_token');
      
      if (!token) {
        throw new Error('No hay sesión activa. Por favor, inicia sesión.');
      }

      // Preparar historial para el contexto
      const recentMessages = messages.slice(-10);
      const history = recentMessages.map(msg => ({
        [msg.type]: msg.content
      }));

      const response = await fetch(`${apiBaseUrl}/api/assistant/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: content.trim(),
          history: history
        })
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        }
        throw new Error(`Error del servidor: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success === false) {
        throw new Error(data.error || 'Error desconocido del servidor');
      }

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        type: 'bot',
        content: data.data || data.response || 'Lo siento, no pude procesar tu solicitud.',
        timestamp: new Date()
      };

      // Agregar respuesta del bot
      setMessages(prev => {
        const newMessages = [...prev, botMessage];
        // Limitar número de mensajes
        return newMessages.length > maxMessages 
          ? newMessages.slice(-maxMessages) 
          : newMessages;
      });

      return true;

    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setError(errorMessage);

      const botErrorMessage: Message = {
        id: `error-${Date.now()}`,
        type: 'bot',
        content: `❌ ${errorMessage}`,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botErrorMessage]);
      return false;

    } finally {
      setIsLoading(false);
    }
  }, [apiBaseUrl, isLoading, messages, maxMessages]);

  // Función para limpiar chat
  const clearChat = useCallback(() => {
    const welcomeMsg = {
      id: 'welcome',
      type: 'bot',
      content: welcomeMessage,
      timestamp: new Date()
    };
    setMessages([welcomeMsg]);
    setError(null);
    // Limpiar localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([welcomeMsg]));
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }, [welcomeMessage, STORAGE_KEY]);

  // Función para obtener estadísticas
  const getStats = useCallback(() => {
    const userMessages = messages.filter(msg => msg.type === 'user').length;
    const botMessages = messages.filter(msg => msg.type === 'bot').length;
    const totalMessages = messages.length;
    
    return {
      userMessages,
      botMessages,
      totalMessages,
      hasMessages: totalMessages > 1 // Excluyendo mensaje de bienvenida
    };
  }, [messages]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    getStats
  };
};
