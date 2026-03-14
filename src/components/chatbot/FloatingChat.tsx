import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, X, Minimize2, Send, Bot, User, Trash2, RefreshCw } from 'lucide-react';
import { useFloatingChat } from './useFloatingChat';
import './FloatingChat.css';

interface ChatConfig {
  maxMessages?: number;
  enableDrag?: boolean;
  enableNotifications?: boolean;
  autoOpen?: boolean;
}

interface FloatingChatProps {
  apiBaseUrl?: string;
  initialPosition?: { x: number; y: number };
  welcomeMessage?: string;
  config?: ChatConfig;
  authToken?: string;
}

const FloatingChat: React.FC<FloatingChatProps> = ({ 
  apiBaseUrl = 'https://149.130.160.182.sslip.io',
  initialPosition = { x: 20, y: 20 },
  welcomeMessage,
  config = {} as ChatConfig,
  authToken
}) => {
  console.log('💬 FloatingChat component mounted!', { apiBaseUrl, initialPosition, config, hasAuthToken: !!authToken });
  // Hook personalizado para el chat
  const { messages, isLoading, error, sendMessage, clearChat, getStats } = useFloatingChat({
    apiBaseUrl,
    maxMessages: config?.maxMessages,
    welcomeMessage,
    authToken
  });

  // Estados de UI
  const [isOpen, setIsOpen] = useState(config?.autoOpen || false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Estados de posición (solo para desktop)
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Referencias
  const bubbleRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Detectar si es móvil
  const isMobile = window.innerWidth <= 768;

  // Cargar posición guardada al iniciar
  useEffect(() => {
    const savedPosition = localStorage.getItem('chatBubblePosition');
    if (savedPosition && !isMobile) {
      setPosition(JSON.parse(savedPosition));
    }
  }, [isMobile]);

  // Event listeners para control programático
  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    const handleCloseChat = () => setIsOpen(false);
    const handleClearChat = () => clearChat();
    const handleSendMessage = (event: any) => {
      if (event.detail?.message) {
        sendMessage(event.detail.message);
      }
    };
    const handleGetStats = () => {
      const stats = getStats();
      const event = new CustomEvent('chatStatsResponse', { detail: stats });
      window.dispatchEvent(event);
    };

    window.addEventListener('openChat', handleOpenChat);
    window.addEventListener('closeChat', handleCloseChat);
    window.addEventListener('clearChat', handleClearChat);
    window.addEventListener('sendChatMessage', handleSendMessage);
    window.addEventListener('getChatStats', handleGetStats);

    return () => {
      window.removeEventListener('openChat', handleOpenChat);
      window.removeEventListener('closeChat', handleCloseChat);
      window.removeEventListener('clearChat', handleClearChat);
      window.removeEventListener('sendChatMessage', handleSendMessage);
      window.removeEventListener('getChatStats', handleGetStats);
    };
  }, [clearChat, sendMessage, getStats]);

  // Scroll automático al final
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Funciones de arrastre (solo desktop)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMobile || isOpen) return;
    
    setIsDragging(true);
    const rect = bubbleRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || isMobile) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Limitar a los bordes de la pantalla
    const maxX = window.innerWidth - 60;
    const maxY = window.innerHeight - 60;
    
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY))
    });
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      // Guardar posición
      localStorage.setItem('chatBubblePosition', JSON.stringify(position));
    }
  };

  // Event listeners para arrastre
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset, position]);

  // Enviar mensaje usando el hook
  const handleSendMessage = useCallback(async () => {
    if (!inputMessage.trim() || isLoading) return;

    const messageToSend = inputMessage;
    setInputMessage('');
    
    const success = await sendMessage(messageToSend);
    
    // Incrementar contador si el chat está cerrado y el mensaje fue exitoso
    if (success && !isOpen) {
      setUnreadCount(prev => prev + 1);
    }
  }, [inputMessage, isLoading, sendMessage, isOpen]);

  // Manejar Enter en el input
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Abrir/cerrar chat
  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0);
      setIsMinimized(false);
    }
  };

  // Minimizar chat
  const minimizeChat = () => {
    setIsMinimized(true);
  };

  // Formatear timestamp
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      {/* Burbuja flotante */}
      <div
        ref={bubbleRef}
        className={`floating-chat-bubble ${isDragging ? 'dragging' : ''} ${isMobile ? 'mobile' : ''}`}
        style={!isMobile ? { 
          left: position.x, 
          top: position.y,
          position: 'fixed',
          // Estilos inline para debug
          backgroundColor: '#667eea',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer'
        } : {
          // Estilos móvil inline para debug
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: '#667eea',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer'
        }}
        onMouseDown={handleMouseDown}
        onClick={toggleChat}
      >
        <div className="bubble-content">
          <Bot size={24} />
          {unreadCount > 0 && (
            <div className="unread-badge">{unreadCount}</div>
          )}
        </div>
      </div>

      {/* Overlay para móvil */}
      {isOpen && isMobile && (
        <div className="chat-overlay" onClick={toggleChat} />
      )}

      {/* Ventana de chat */}
      {isOpen && (
        <div
          ref={chatRef}
          className={`floating-chat-window ${isMobile ? 'mobile' : ''} ${isMinimized ? 'minimized' : ''}`}
          style={!isMobile ? {
            right: 20,
            bottom: 80,
            position: 'fixed'
          } : {}}
        >
          {/* Header del chat */}
          <div className="chat-header">
            <div className="chat-title">
              <Bot size={20} />
              <span>Asistente IA</span>
              <div className="status-dot"></div>
            </div>
            <div className="chat-controls">
              <button 
                onClick={clearChat} 
                className="control-btn"
                title="Limpiar chat"
              >
                <Trash2 size={16} />
              </button>
              {!isMobile && (
                <button onClick={minimizeChat} className="control-btn">
                  <Minimize2 size={16} />
                </button>
              )}
              <button onClick={toggleChat} className="control-btn">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Área de mensajes */}
          {!isMinimized && (
            <>
              <div className="chat-messages">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.type}`}
                  >
                    <div className="message-avatar">
                      {message.type === 'bot' ? <Bot size={16} /> : <User size={16} />}
                    </div>
                    <div className="message-content">
                      <div className="message-text">
                        {message.content.split('\n').map((line, index) => (
                          <React.Fragment key={index}>
                            {line}
                            {index < message.content.split('\n').length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </div>
                      <div className="message-time">
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Indicador de carga */}
                {isLoading && (
                  <div className="message bot">
                    <div className="message-avatar">
                      <Bot size={16} />
                    </div>
                    <div className="message-content">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Input de mensaje */}
              <div className="chat-input">
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Escribe tu mensaje..."
                  disabled={isLoading}
                  rows={1}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="send-button"
                >
                  <Send size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default FloatingChat;
