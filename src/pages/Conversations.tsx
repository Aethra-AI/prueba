import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MessageCircle, 
  Send, 
  Smartphone, 
  QrCode, 
  CheckCircle, 
  XCircle, 
  Clock,
  Users,
  Settings,
  Power,
  PowerOff,
  RefreshCw,
  MoreVertical,
  Search,
  Phone,
  Video,
  Info,
  Tag,
  Archive,
  VolumeX,
  Delete,
  ArrowLeft,
  Paperclip,
  Smile,
  Mic
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useWhatsAppSession,
  useWhatsAppChats,
  useWhatsAppMessages,
  useInitWhatsAppSession,
  useCloseWhatsAppSession,
  useSendWhatsAppMessage
} from '@/hooks/useApiQueries';
import { useWhatsAppWebSocket } from '@/hooks/useWhatsAppWebSocket';
import { 
  WhatsAppModeSelector,
  ChatOptionsMenu,
  MessageInput,
  MessageBubble
} from '@/components/whatsapp';
import { useResponsive } from '@/hooks/useResponsive';

interface WhatsAppSession {
  sessionId: string;
  status: 'initializing' | 'qr_ready' | 'authenticated' | 'ready' | 'disconnected' | 'error';
  isReady: boolean;
  qrCode?: string;
  lastActivity: string;
  createdAt: string;
  totalChats: number;
}

interface Chat {
  chatId: string;
  lastMessage?: {
    body: string;
    timestamp: number;
    fromMe: boolean;
  };
  messageCount: number;
}

interface Message {
  id: string;
  chatId: string;
  body: string;
  timestamp: number;
  fromMe: boolean;
  hasMedia: boolean;
  type: string;
  sender: string;
}

export default function Conversations() {
  const { user } = useAuth();
  const { isMobile, isTablet } = useResponsive();
  const [session, setSession] = useState<WhatsAppSession | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showChatList, setShowChatList] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  // API hooks para WhatsApp
  const { 
    data: sessionData, 
    isLoading: sessionLoading, 
    error: sessionError,
    refetch: refetchSession
  } = useWhatsAppSession();

  const { 
    data: chatsData, 
    isLoading: chatsLoading, 
    refetch: refetchChats
  } = useWhatsAppChats();

  const { 
    data: messagesData, 
    isLoading: messagesLoading, 
    refetch: refetchMessages
  } = useWhatsAppMessages(selectedChat);

  const { mutate: initSession } = useInitWhatsAppSession();
  const { mutate: closeSession } = useCloseWhatsAppSession();
  const { mutate: sendMessage } = useSendWhatsAppMessage();

  // WebSocket para mensajes en tiempo real
  const { isConnected: wsConnected, connectionError: wsError } = useWhatsAppWebSocket({
    onQRReady: (qrCode) => {
      if (session) {
        setSession({ ...session, status: 'qr_ready', qrCode });
      }
    },
    onAuthenticated: () => {
      if (session) {
        setSession({ ...session, status: 'authenticated' });
      }
    },
    onReady: () => {
      if (session) {
        setSession({ ...session, status: 'ready', isReady: true });
      }
      refetchChats();
    },
    onDisconnected: (reason) => {
      if (session) {
        setSession({ ...session, status: 'disconnected', isReady: false });
      }
      setError(`WhatsApp desconectado: ${reason}`);
    },
    onNewMessage: (message, chatId) => {
      setMessages(prev => [...prev, message]);
      setChats(prev => prev.map(chat => 
        chat.chatId === chatId 
          ? { ...chat, lastMessage: message, messageCount: chat.messageCount + 1 }
          : chat
      ));
      
      if (selectedChat === chatId) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    },
    onMessageSent: (message, chatId) => {
      setMessages(prev => [...prev, message]);
      setChats(prev => prev.map(chat => 
        chat.chatId === chatId 
          ? { ...chat, lastMessage: message, messageCount: chat.messageCount + 1 }
          : chat
      ));
    },
    onSessionClosed: () => {
      setSession(null);
      setChats([]);
      setMessages([]);
      setSelectedChat(null);
    }
  });

  // Efectos
  useEffect(() => {
    if (sessionData?.session) {
      setSession(sessionData.session);
    }
  }, [sessionData]);

  useEffect(() => {
    if (chatsData?.chats) {
      setChats(chatsData.chats);
    }
  }, [chatsData]);

  useEffect(() => {
    if (messagesData?.messages) {
      setMessages(messagesData.messages);
    }
  }, [messagesData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-focus en input cuando se selecciona un chat
  useEffect(() => {
    if (selectedChat && messageInputRef.current) {
      messageInputRef.current.focus();
    }
  }, [selectedChat]);

  // Handlers
  const handleInitSession = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await initSession();
      if (result?.success) {
        setTimeout(() => {
          refetchSession();
        }, 1000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al inicializar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseSession = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await closeSession();
      setSession(null);
      setChats([]);
      setMessages([]);
      setSelectedChat(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cerrar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || !session?.isReady) return;

    try {
      setIsLoading(true);
      await sendMessage({
        chatId: selectedChat,
        message: newMessage.trim()
      });
      setNewMessage('');
      setTimeout(() => {
        refetchMessages();
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar mensaje');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleChatSelect = (chatId: string) => {
    setSelectedChat(chatId);
    if (isMobile) {
      setShowChatList(false);
    }
  };

  const handleBackToChats = () => {
    setShowChatList(true);
    setSelectedChat(null);
  };

  // Utilidades
  const formatChatId = (chatId: string) => {
    const phoneNumber = chatId.replace('@c.us', '');
    return phoneNumber.length > 10 
      ? `${phoneNumber.slice(0, -4)}****${phoneNumber.slice(-4)}`
      : phoneNumber;
  };

  // Filtros y utilidades
  const filteredChats = chats.filter(chat => {
    const phoneNumber = formatChatId(chat.chatId);
    return phoneNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
           chat.lastMessage?.body.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'qr_ready': return <QrCode className="w-4 h-4 text-blue-500" />;
      case 'authenticated': return <CheckCircle className="w-4 h-4 text-yellow-500" />;
      case 'disconnected': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ready': return 'Conectado';
      case 'qr_ready': return 'Esperando QR';
      case 'authenticated': return 'Autenticado';
      case 'disconnected': return 'Desconectado';
      case 'initializing': return 'Inicializando...';
      default: return 'Desconocido';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return safeFormatDateTime(new Date(timestamp * 1000), 'es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (chatId: string) => {
    const phoneNumber = formatChatId(chatId);
    return phoneNumber.slice(-2);
  };

  // Chat Menu Actions
  const handleChatMenuAction = (action: string, chatId: string) => {
    console.log(`${action} para chat: ${chatId}`);
    // Aquí implementarías las acciones específicas
    switch (action) {
      case 'tag':
        // Abrir modal de etiquetas
        break;
      case 'archive':
        // Archivar chat
        break;
      case 'mute':
        // Silenciar chat
        break;
      case 'delete':
        // Eliminar chat
        break;
      case 'info':
        // Ver información del chat
        break;
    }
  };

  // Render Mobile Layout
  if (isMobile) {
    return (
      <Layout>
        <div className="h-screen flex flex-col bg-background">
          {/* Mobile Header */}
          <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
            {showChatList ? (
              <>
                <div>
                  <h1 className="text-lg font-semibold">WhatsApp</h1>
                  <p className="text-sm opacity-80">{chats.length} conversaciones</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={wsConnected ? 'secondary' : 'destructive'} className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                    {wsConnected ? 'Conectado' : 'Desconectado'}
                  </Badge>
                  {!session ? (
                    <Button onClick={handleInitSession} disabled={isLoading} size="sm">
                      <Power className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button onClick={handleCloseSession} disabled={isLoading} variant="secondary" size="sm">
                      <PowerOff className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={handleBackToChats}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-1 text-center">
                  <h2 className="font-medium">{selectedChat ? formatChatId(selectedChat) : 'Chat'}</h2>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Info className="w-4 h-4 mr-2" />
                      Información
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Tag className="w-4 h-4 mr-2" />
                      Etiquetar
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <VolumeX className="w-4 h-4 mr-2" />
                      Silenciar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600">
                      <Delete className="w-4 h-4 mr-2" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>

          {/* Mobile Content */}
          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              {showChatList ? (
                // Mobile Chat List
                <motion.div
                  key="chat-list"
                  initial={{ x: 0 }}
                  exit={{ x: -300 }}
                  transition={{ duration: 0.3 }}
                  className="h-full flex flex-col"
                >
                  {/* Search */}
                  <div className="p-4 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Buscar conversaciones..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Chats */}
                  <div className="flex-1 overflow-y-auto">
                    {chatsLoading ? (
                      <div className="p-4 space-y-3">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="flex items-center space-x-3">
                            <Skeleton className="w-12 h-12 rounded-full" />
                            <div className="space-y-2 flex-1">
                              <Skeleton className="h-4 w-3/4" />
                              <Skeleton className="h-3 w-1/2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : filteredChats.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No hay conversaciones</p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {filteredChats.map((chat) => (
                          <div
                            key={chat.chatId}
                            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => handleChatSelect(chat.chatId)}
                          >
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-12 h-12">
                                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                                  {getInitials(chat.chatId)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium truncate">
                                    {formatChatId(chat.chatId)}
                                  </p>
                                  {chat.lastMessage && (
                                    <p className="text-xs text-muted-foreground">
                                      {formatTimestamp(chat.lastMessage.timestamp)}
                                    </p>
                                  )}
                                </div>
                                {chat.lastMessage && (
                                  <p className="text-sm text-muted-foreground truncate">
                                    {chat.lastMessage.fromMe ? 'Tú: ' : ''}
                                    {chat.lastMessage.body}
                                  </p>
                                )}
                              </div>
                              {chat.messageCount > 0 && (
                                <Badge variant="default" className="ml-2">
                                  {chat.messageCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                // Mobile Chat View
                <motion.div
                  key="chat-view"
                  initial={{ x: 300 }}
                  animate={{ x: 0 }}
                  exit={{ x: 300 }}
                  transition={{ duration: 0.3 }}
                  className="h-full flex flex-col"
                >
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
                    {messagesLoading ? (
                      <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                            <Skeleton className="h-12 w-48 rounded-lg" />
                          </div>
                        ))}
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No hay mensajes en esta conversación</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          message={message}
                          showAvatar={false}
                        />
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t bg-background">
                    <MessageInput
                      value={newMessage}
                      onChange={setNewMessage}
                      onSend={handleSendMessage}
                      onKeyPress={handleKeyPress}
                      disabled={isLoading || !session?.isReady}
                      placeholder="Escribe un mensaje..."
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Layout>
    );
  }

  // Desktop Layout
  return (
    <Layout>
      <div className="h-screen flex flex-col bg-background">
        {/* Desktop Header */}
        <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">WhatsApp CRM</h1>
            <p className="text-sm opacity-80">
              {session?.isReady ? `${chats.length} conversaciones activas` : 'Conecta tu WhatsApp'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={wsConnected ? 'secondary' : 'destructive'} className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              {wsConnected ? 'Conectado' : 'Desconectado'}
            </Badge>
            {session?.status && (
              <Badge variant={session.isReady ? 'secondary' : 'outline'} className="flex items-center gap-1">
                {getStatusIcon(session.status)}
                {getStatusText(session.status)}
              </Badge>
            )}
            {!session ? (
              <Button onClick={handleInitSession} disabled={isLoading}>
                <Power className="w-4 h-4 mr-2" />
                {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
              </Button>
            ) : (
              <Button onClick={handleCloseSession} disabled={isLoading} variant="secondary">
                <PowerOff className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            )}
          </div>
        </div>

        {/* Desktop Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Chat List */}
          <div className="w-1/3 border-r bg-background flex flex-col">
            {/* Search */}
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Buscar conversaciones..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Chats List */}
            <div className="flex-1 overflow-y-auto">
              {chatsLoading ? (
                <div className="p-4 space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredChats.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No hay conversaciones disponibles</p>
          </div>
              ) : (
                <div className="divide-y">
                  {filteredChats.map((chat) => (
              <motion.div
                      key={chat.chatId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                      className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors group ${
                        selectedChat === chat.chatId ? 'bg-muted border-r-2 border-primary' : ''
                      }`}
                      onClick={() => setSelectedChat(chat.chatId)}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-primary/10 text-primary font-medium">
                            {getInitials(chat.chatId)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">
                              {formatChatId(chat.chatId)}
                            </p>
                      <div className="flex items-center gap-2">
                              {chat.lastMessage && (
                                <p className="text-xs text-muted-foreground">
                                  {formatTimestamp(chat.lastMessage.timestamp)}
                                </p>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleChatMenuAction('info', chat.chatId)}>
                                    <Info className="w-4 h-4 mr-2" />
                                    Información
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChatMenuAction('tag', chat.chatId)}>
                                    <Tag className="w-4 h-4 mr-2" />
                                    Etiquetar
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChatMenuAction('archive', chat.chatId)}>
                                    <Archive className="w-4 h-4 mr-2" />
                                    Archivar
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleChatMenuAction('mute', chat.chatId)}>
                                    <VolumeX className="w-4 h-4 mr-2" />
                                    Silenciar
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    className="text-red-600"
                                    onClick={() => handleChatMenuAction('delete', chat.chatId)}
                                  >
                                    <Delete className="w-4 h-4 mr-2" />
                                    Eliminar
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                          {chat.lastMessage && (
                            <p className="text-sm text-muted-foreground truncate">
                              {chat.lastMessage.fromMe ? 'Tú: ' : ''}
                              {chat.lastMessage.body}
                            </p>
                          )}
                        </div>
                        {chat.messageCount > 0 && (
                          <Badge variant="default" className="ml-2">
                            {chat.messageCount}
                          </Badge>
                        )}
                </div>
              </motion.div>
            ))}
                </div>
              )}
          </div>
        </div>

          {/* Right Side - Chat Area */}
        <div className="flex-1 flex flex-col">
            {selectedChat ? (
              <>
              {/* Chat Header */}
                <div className="p-4 border-b bg-background flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/10 text-primary font-medium">
                        {getInitials(selectedChat)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{formatChatId(selectedChat)}</h3>
                      <p className="text-sm text-muted-foreground">Última vez visto recientemente</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Video className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleChatMenuAction('info', selectedChat)}>
                          <Info className="w-4 h-4 mr-2" />
                          Información
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleChatMenuAction('tag', selectedChat)}>
                          <Tag className="w-4 h-4 mr-2" />
                          Etiquetar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleChatMenuAction('mute', selectedChat)}>
                          <VolumeX className="w-4 h-4 mr-2" />
                          Silenciar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
                  {messagesLoading ? (
                    <div className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                          <Skeleton className="h-12 w-48 rounded-lg" />
                        </div>
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No hay mensajes en esta conversación</p>
              </div>
                  ) : (
                    messages.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        showAvatar={false}
                      />
                    ))
                  )}
                  <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
                  <div className="p-4 border-t bg-background">
                    <MessageInput
                      value={newMessage}
                      onChange={setNewMessage}
                      onSend={handleSendMessage}
                      onKeyPress={handleKeyPress}
                      disabled={isLoading || !session?.isReady}
                      placeholder="Escribe un mensaje..."
                    />
                  </div>
              </>
            ) : (
              // No Chat Selected
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">Selecciona una conversación</h3>
                  <p>Elige un chat de la lista para comenzar a conversar</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Alerts */}
        {error && (
          <Alert variant="destructive" className="m-4">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {wsError && (
          <Alert variant="destructive" className="m-4">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              Error de conexión WebSocket: {wsError}
            </AlertDescription>
          </Alert>
        )}

        {/* QR Code Modal */}
        {session?.status === 'qr_ready' && session.qrCode && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="w-5 h-5" />
                  Escanea el Código QR
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="bg-white p-4 rounded-lg inline-block">
                  <img 
                    src={session.qrCode} 
                    alt="Código QR de WhatsApp"
                    className="mx-auto"
                  />
            </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Abre WhatsApp en tu teléfono y escanea este código QR
                </p>
              </CardContent>
            </Card>
            </div>
          )}
      </div>
    </Layout>
  );
}