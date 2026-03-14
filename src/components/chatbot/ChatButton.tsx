import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bot, MessageSquare, Send, ArrowLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useFloatingChat } from './useFloatingChat';
import { useResponsive } from '@/hooks/useResponsive';

interface ChatButtonProps {
  apiBaseUrl?: string;
  welcomeMessage?: string;
  maxMessages?: number;
}

/**
 * Botón del chatbot para la navbar superior
 * En móvil: navega a una página completa
 * En PC: abre un modal en la esquina inferior derecha
 */
export const ChatButton: React.FC<ChatButtonProps> = ({
  apiBaseUrl = 'https://149.130.160.182.sslip.io',
  welcomeMessage,
  maxMessages = 50
}) => {
  const { token, isAuthenticated } = useAuth();
  const { isMobile } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Hook del chat
  const { messages, isLoading, sendMessage, clearChat } = useFloatingChat({
    apiBaseUrl,
    maxMessages,
    welcomeMessage,
    authToken: token
  });

  // Contar mensajes no leídos
  React.useEffect(() => {
    if (!isOpen) {
      const userMessages = messages.filter(msg => msg.type === 'user').length;
      setUnreadCount(userMessages);
    } else {
      setUnreadCount(0);
    }
  }, [messages, isOpen]);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    if (messagesEndRef.current && isOpen) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Solo renderizar si está autenticado
  if (!isAuthenticated || !token) {
    return null;
  }

  const handleSendMessage = async (content: string) => {
    const success = await sendMessage(content);
    return success;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleChatOpen = () => {
    if (isMobile) {
      // En móvil, navegar a la página de chat móvil
      window.location.hash = '#/chat';
    } else {
      // En PC, abrir modal
      setIsOpen(true);
    }
  };

  return (
    <>
      {/* Botón en la navbar */}
      <Button 
        variant="ghost" 
        size="sm" 
        className="relative"
        onClick={handleChatOpen}
      >
        <MessageSquare className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-destructive text-destructive-foreground text-xs">
            {unreadCount}
          </Badge>
        )}
      </Button>

      {/* Modal del chat - Solo para PC - Usando Portal */}
      {!isMobile && isOpen && createPortal(
        <div className="fixed inset-0 z-[9999] pointer-events-none">
          <div className="fixed bottom-4 right-4 w-96 h-[500px] bg-white border border-gray-200 rounded-lg shadow-2xl flex flex-col pointer-events-auto animate-in slide-in-from-bottom-2 fade-in duration-300">
            {/* Header del chat */}
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <span className="font-semibold">Asistente IA</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 w-8 h-8 p-0"
              >
                ×
              </Button>
            </div>

            {/* Área de mensajes */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'bot' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-300 text-gray-700'
                  }`}>
                    {message.type === 'bot' ? <Bot className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                  </div>
                  
                  <div className={`max-w-[80%] ${message.type === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block p-3 rounded-lg text-sm ${
                      message.type === 'bot'
                        ? 'bg-white border shadow-sm'
                        : 'bg-blue-500 text-white'
                    }`}>
                      {message.content.split('\n').map((line, index) => (
                        <React.Fragment key={index}>
                          {line}
                          {index < message.content.split('\n').length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className={`text-xs text-gray-500 mt-1 ${
                      message.type === 'user' ? 'text-right' : ''
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Indicador de carga */}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white border shadow-sm p-3 rounded-lg">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input de mensaje */}
            <ChatInput 
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              onClear={clearChat}
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

interface ChatInputProps {
  onSendMessage: (message: string) => Promise<boolean>;
  isLoading: boolean;
  onClear: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, onClear }) => {
  const [inputMessage, setInputMessage] = useState('');

  const handleSend = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage;
    setInputMessage('');
    
    await onSendMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t bg-white">
      <div className="flex gap-2">
        <textarea
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escribe tu mensaje..."
          disabled={isLoading}
          className="flex-1 min-h-[40px] max-h-[120px] p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={1}
        />
        <Button
          onClick={handleSend}
          disabled={!inputMessage.trim() || isLoading}
          className="px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex justify-between items-center mt-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" />
          Limpiar chat
        </Button>
        <div className="text-xs text-gray-400">
          Presiona Enter para enviar
        </div>
      </div>
    </div>
  );
};

export default ChatButton;
