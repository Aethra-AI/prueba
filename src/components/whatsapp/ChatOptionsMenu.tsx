import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { 
  MoreVertical,
  Info,
  Tag,
  Archive,
  VolumeX,
  Delete,
  Phone,
  Video,
  Star,
  MapPin
} from 'lucide-react';

interface ChatOptionsMenuProps {
  chatId: string;
  onAction: (action: string, chatId: string) => void;
  variant?: 'chat-list' | 'chat-header';
  className?: string;
}

export function ChatOptionsMenu({ 
  chatId, 
  onAction, 
  variant = 'chat-list',
  className = ''
}: ChatOptionsMenuProps) {
  
  const handleAction = (action: string) => {
    onAction(action, chatId);
  };

  const getIconSize = () => {
    return variant === 'chat-header' ? 'w-5 h-5' : 'w-4 h-4';
  };

  const getButtonSize = () => {
    return variant === 'chat-header' ? 'icon' : 'icon';
  };

  if (variant === 'chat-header') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size={getButtonSize()} className={className}>
            <MoreVertical className={getIconSize()} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => handleAction('info')}>
            <Info className="w-4 h-4 mr-2" />
            Información del chat
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction('star')}>
            <Star className="w-4 h-4 mr-2" />
            Marcar como favorito
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction('pin')}>
            <MapPin className="w-4 h-4 mr-2" />
            Fijar conversación
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction('tag')}>
            <Tag className="w-4 h-4 mr-2" />
            Etiquetar chat
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => handleAction('mute')}>
            <VolumeX className="w-4 h-4 mr-2" />
            Silenciar notificaciones
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleAction('archive')}>
            <Archive className="w-4 h-4 mr-2" />
            Archivar chat
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            className="text-red-600"
            onClick={() => handleAction('delete')}
          >
            <Delete className="w-4 h-4 mr-2" />
            Eliminar chat
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Variant: chat-list (para la lista de chats)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size={getButtonSize()} 
          className={`opacity-0 group-hover:opacity-100 transition-opacity ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className={getIconSize()} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => handleAction('info')}>
          <Info className="w-4 h-4 mr-2" />
          Información
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAction('tag')}>
          <Tag className="w-4 h-4 mr-2" />
          Etiquetar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAction('star')}>
          <Star className="w-4 h-4 mr-2" />
          Favorito
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAction('pin')}>
          <MapPin className="w-4 h-4 mr-2" />
          Fijar
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleAction('mute')}>
          <VolumeX className="w-4 h-4 mr-2" />
          Silenciar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAction('archive')}>
          <Archive className="w-4 h-4 mr-2" />
          Archivar
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="text-red-600"
          onClick={() => handleAction('delete')}
        >
          <Delete className="w-4 h-4 mr-2" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
