import { useState, useEffect, useCallback, useRef } from 'react';

export interface Message {
  id: string;
  type: 'user' | 'bot';
  content: any;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
}

interface PendingFile {
  name: string;
  url: string;
  type: string;
}

interface UseChatOptions {
  apiBaseUrl?: string;
  maxMessages?: number;
  authToken?: string;
}

export const useFloatingChat = (options: UseChatOptions = {}) => {
  const {
    apiBaseUrl = 'https://149.130.160.182.sslip.io',
    authToken
  } = options;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  
  const lastMessagesHash = useRef<string>('');
  const messagesRef = useRef<Message[]>([]);
  const activeRequests = useRef<Set<string>>(new Set());

  // Sincronizar ref para acceso en callbacks
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const loadHistory = useCallback(async (isLoadMore = false, silent = false) => {
    const token = authToken || sessionStorage.getItem('auth_token');
    if (!token) return;

    const currentOffset = isLoadMore ? offset + 200 : 0;
    
    try {
      const response = await fetch(`${apiBaseUrl}/api/agents/sessions/default-persistent/messages?limit=200&offset=${currentOffset}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        const currentHash = JSON.stringify(data);
        if (silent && currentHash === lastMessagesHash.current) return;
        lastMessagesHash.current = currentHash;

        const formatted: Message[] = data.map((msg: any) => {
           let content = msg.contenido;
           try {
             if (typeof content === 'string' && (content.startsWith('[') || content.startsWith('{'))) {
               content = JSON.parse(content);
             }
           } catch(e) {}
           
           return {
            id: `msg-${msg.id_mensaje}`,
            type: msg.rol === 'assistant' ? 'bot' : 'user',
            content: content,
            timestamp: new Date(msg.fecha),
            status: 'sent'
          };
        });

        setHasMore(formatted.length === 200);
        
        setMessages(prev => {
          if (isLoadMore) return [...formatted, ...prev];

          // RECONCILIACIÓN MEJORADA
          const serverMessages = formatted.filter(m => m.type === 'user');
          const serverContentSet = new Set(serverMessages.map(m => 
            typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
          ));

          // Mantener solo los pendientes que NO están en el servidor aún
          const stillPending = prev.filter(m => 
            m.status === 'sending' && 
            !serverContentSet.has(typeof m.content === 'string' ? m.content : JSON.stringify(m.content))
          );
          
          return [...formatted, ...stillPending];
        });

        if (isLoadMore) setOffset(currentOffset);
      }
    } catch (err) {
      if (!silent) console.error('Error loading history:', err);
    }
  }, [apiBaseUrl, authToken, offset]);

  // Polling (1 segundo)
  useEffect(() => {
    if (authToken) {
      loadHistory();
      const interval = setInterval(() => {
        // Solo hacer polling si no hay peticiones activas de envío para evitar conflictos de estado
        if (activeRequests.current.size === 0) {
           loadHistory(false, true);
        }
      }, 1500); // Un poco más relajado para evitar saturación
      return () => clearInterval(interval);
    }
  }, [authToken, loadHistory]);

  const sendMessage = useCallback(async (text: string) => {
    if ((!text.trim() && pendingFiles.length === 0)) return false;

    const token = authToken || sessionStorage.getItem('auth_token');
    const tempId = `temp-${Date.now()}`;
    activeRequests.current.add(tempId);
    
    let finalContent: any;
    if (pendingFiles.length > 0) {
      finalContent = [];
      if (text.trim()) finalContent.push({ type: "text", text });
      pendingFiles.forEach(file => {
        if (file.type.startsWith('image/')) {
          finalContent.push({ type: "image_url", image_url: { url: file.url } });
        } else {
          finalContent.push({ type: "file", file: { url: file.url, name: file.name, type: file.type } });
        }
      });
    } else {
      finalContent = text;
    }

    const optimisticMsg: Message = {
      id: tempId,
      type: 'user',
      content: finalContent,
      timestamp: new Date(),
      status: 'sending'
    };

    setMessages(prev => [...prev, optimisticMsg]);
    setPendingFiles([]); 

    try {
      const response = await fetch(`${apiBaseUrl}/api/agents/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          message: finalContent,
          session_id: 'default-persistent' 
        })
      });

      if (!response.ok) throw new Error('Error');
      const data = await response.json();
      
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempId);
        return [...filtered, {
          id: `bot-${Date.now()}`,
          type: 'bot',
          content: data.response,
          timestamp: new Date(),
          status: 'sent'
        }];
      });

      return true;
    } catch (err) {
      console.error("Send failed:", err);
      setMessages(prev => prev.map(m => m.id === tempId ? { ...m, status: 'error' } : m));
      // Auto-limpiar el error después de 5 segundos si se desea, o dejarlo para que el usuario sepa
      return false;
    } finally {
      activeRequests.current.delete(tempId);
      loadHistory(false, true);
    }
  }, [apiBaseUrl, authToken, pendingFiles, loadHistory]);

  return { 
    messages, 
    isLoading: activeRequests.current.size > 0, 
    sendMessage, 
    loadMore: () => loadHistory(true), 
    hasMore,
    pendingFiles,
    addPendingFile: (f: PendingFile) => setPendingFiles(p => [...p, f]),
    removePendingFile: (idx: number) => setPendingFiles(p => p.filter((_, i) => i !== idx))
  };
};
