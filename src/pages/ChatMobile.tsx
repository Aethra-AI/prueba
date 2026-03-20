import React, { useState, useEffect, useRef } from 'react';
import { Bot, ArrowLeft, Send, Trash2, User, Settings as SettingsIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFloatingChat } from '@/components/chatbot/useFloatingChat';
import { AgentControlPanel } from '@/components/chatbot/AgentControlPanel';
import { useResponsive } from '@/hooks/useResponsive';
import logoImg from '@/assets/Logo.jpeg';
import '@/components/chatbot/FloatingChat.css';

// Componente de efecto de ceniza (Unificado para móvil)
const AshEffect = () => {
  const particles = Array.from({ length: 40 });
  return (
    <div className="ash-container">
      {particles.map((_, i) => (
        <motion.div
          key={i}
          className="ash-particle"
          initial={{ 
            top: -10, 
            left: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.5 + 0.2,
            scale: Math.random() * 0.5 + 0.5
          }}
          animate={{ 
            top: '110%',
            left: `${(Math.random() * 20 - 10) + (parseFloat(`${Math.random() * 100}`))}%`,
            rotate: 360
          }}
          transition={{ 
            duration: Math.random() * 5 + 5, 
            repeat: Infinity, 
            ease: "linear",
            delay: Math.random() * 2
          }}
        />
      ))}
    </div>
  );
};

export default function ChatMobile() {
  const { token, isAuthenticated } = useAuth();
  const { isMobile } = useResponsive();
  const [inputMessage, setInputMessage] = useState('');
  const [activeView, setActiveView] = useState<'chat' | 'settings'>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Hook del chat
  const { messages, isLoading, sendMessage, clearChat } = useFloatingChat({
    apiBaseUrl: 'https://149.130.160.182.sslip.io',
    maxMessages: 50,
    authToken: token
  });

  // Scroll automático al final
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage;
    setInputMessage('');
    
    await sendMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const goBack = () => {
    window.history.back();
  };

  // Solo mostrar en móvil
  if (!isMobile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Esta página solo está disponible en dispositivos móviles</p>
      </div>
    );
  }

  // Verificar autenticación
  if (!isAuthenticated || !token) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Debes iniciar sesión para usar el chat</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#050505] flex flex-col overflow-hidden">
      {/* Header móvil */}
      <div className="bg-black border-b border-white/10 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={goBack}
          className="p-2 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-white">Asistente IA</h1>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-zinc-600 rounded-full animate-pulse" />
              <span className="text-xs text-zinc-500">En línea</span>
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveView(activeView === 'chat' ? 'settings' : 'chat')}
          className={`p-2 ${activeView === 'settings' ? 'text-primary' : 'text-zinc-500 hover:text-zinc-300'}`}
          title="Configuración de Clawdbot"
        >
          <SettingsIcon className="w-5 h-5" />
        </Button>

        {activeView === 'chat' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            className="p-2 text-zinc-500 hover:text-zinc-300"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* Área central con fondo fijo */}
      <div className="flex-1 relative overflow-hidden bg-[#050505]">
        {activeView === 'chat' ? (
          <>
            <AshEffect />
            <div className="logo-watermark">
              <img src={logoImg} alt="Watermark" />
            </div>

            {/* Área de mensajes con scroll */}
            <div className="absolute inset-0 overflow-y-auto p-4 space-y-4 z-10 custom-scrollbar">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 relative z-10 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'bot' 
                      ? 'bg-zinc-800 text-white' 
                      : 'bg-zinc-700 text-white'
                  }`}>
                    {message.type === 'bot' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  
                  <div className={`max-w-[85%] ${message.type === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block p-4 rounded-2xl text-sm ${
                      message.type === 'bot'
                        ? 'bg-zinc-900 border border-white/5 text-zinc-300 shadow-sm'
                        : 'bg-zinc-800 border border-white/10 text-white'
                    }`}>
                      {message.content.split('\n').map((line, index) => (
                        <React.Fragment key={index}>
                          {line}
                          {index < message.content.split('\n').length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className={`text-xs text-gray-500 mt-1 px-2 ${
                      message.type === 'user' ? 'text-right' : ''
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Indicador de carga */}
              {isLoading && (
                <div className="flex gap-3 relative z-10">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 text-white flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-zinc-900 border border-white/5 shadow-sm p-4 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-zinc-600 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </>
        ) : (
          <div className="absolute inset-0 z-20">
            <AgentControlPanel />
          </div>
        )}
      </div>

      {/* Input de mensaje */}
      {activeView === 'chat' && (
        <div className="bg-black border-t border-white/10 p-4 sticky bottom-0">
          <div className="flex gap-3">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe tu mensaje..."
              disabled={isLoading}
              className="flex-1 min-h-[44px] max-h-[120px] p-3 border border-white/10 bg-zinc-900 text-white rounded-2xl resize-none focus:ring-1 focus:ring-zinc-700 focus:border-transparent text-base"
              rows={1}
            />
            <Button
              onClick={handleSend}
              disabled={!inputMessage.trim() || isLoading}
              className="w-12 h-12 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl p-0"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <div className="text-xs text-zinc-600 mt-2 text-center">
            Presiona Enter para enviar, Shift+Enter para nueva línea
          </div>
        </div>
      )}
    </div>
  );
}
