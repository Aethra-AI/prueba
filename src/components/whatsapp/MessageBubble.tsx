import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Check,
  CheckCheck,
  Clock,
  Download,
  Play
} from 'lucide-react';
import { isValidDate, safeFormatDateTime } from '@/lib/date';

interface MessageBubbleProps {
  message: {
    id: string;
    body: string;
    timestamp: number | Date | string;
    fromMe: boolean;
    hasMedia?: boolean;
    type?: string;
  };
  showAvatar?: boolean;
  avatarInitials?: string;
  className?: string;
}

export function MessageBubble({ 
  message, 
  showAvatar = false, 
  avatarInitials = '',
  className = ''
}: MessageBubbleProps) {
  
  const formatTimestamp = (ts: number | Date | string) => {
    let d: Date;
    if (typeof ts === 'number') {
      // WhatsApp epoch seconds
      d = new Date(ts * 1000);
    } else if (ts instanceof Date) {
      d = ts;
    } else {
      d = new Date(ts);
    }
    if (!isValidDate(d)) return '—';
    try {
      return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return safeFormatDateTime(d);
    }
  };

  const getMessageStatus = () => {
    // Simular estados de entrega (esto vendría del backend)
    const statuses = ['sent', 'delivered', 'read'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    switch (randomStatus) {
      case 'sent':
        return <Check className="w-3 h-3 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-muted-foreground" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return <Clock className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const isMediaMessage = message.hasMedia || message.type === 'image' || message.type === 'document';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${message.fromMe ? 'justify-end' : 'justify-start'} ${className}`}
    >
      <div className={`flex items-end space-x-2 max-w-[70%] ${message.fromMe ? 'flex-row-reverse space-x-reverse' : ''}`}>
        
        {/* Avatar (solo para mensajes recibidos y si showAvatar es true) */}
        {!message.fromMe && showAvatar && (
          <Avatar className="w-6 h-6 mb-1">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {avatarInitials}
            </AvatarFallback>
          </Avatar>
        )}

        {/* Message Bubble */}
        <div
          className={`px-4 py-2 rounded-lg relative group ${
            message.fromMe
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-background border rounded-bl-sm'
          }`}
        >
          {/* Media Content */}
          {isMediaMessage ? (
            <div className="space-y-2">
              <div className="bg-muted/20 rounded-lg p-4 text-center">
                <Download className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {message.type === 'image' ? 'Imagen' : 'Documento'}
                </p>
              </div>
              {message.body && (
                <p className="text-sm">{message.body}</p>
              )}
            </div>
          ) : (
            /* Text Content */
            <p className="text-sm whitespace-pre-wrap">{message.body}</p>
          )}

          {/* Timestamp and Status */}
          <div className={`flex items-center justify-end mt-1 space-x-1 ${
            message.fromMe ? 'text-primary-foreground/70' : 'text-muted-foreground'
          }`}>
            <span className="text-xs">
              {formatTimestamp(message.timestamp)}
            </span>
            {message.fromMe && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                {getMessageStatus()}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
