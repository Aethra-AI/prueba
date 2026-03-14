import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Send, 
  Paperclip, 
  Smile, 
  Mic,
  Image,
  File,
  Camera
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function MessageInput({
  value,
  onChange,
  onSend,
  onKeyPress,
  disabled = false,
  placeholder = "Escribe un mensaje...",
  className = ""
}: MessageInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (type: 'image' | 'file') => {
    const input = document.createElement('input');
    input.type = 'file';
    
    if (type === 'image') {
      input.accept = 'image/*';
    } else {
      input.accept = '*/*';
    }
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        console.log(`Archivo seleccionado (${type}):`, file.name);
        // Aquí implementarías la lógica para enviar archivos
      }
    };
    
    input.click();
  };

  const handleCamera = () => {
    // Implementar cámara si está disponible
    console.log('Abrir cámara');
  };

  const handleVoiceRecording = () => {
    if (isRecording) {
      // Detener grabación
      setIsRecording(false);
      console.log('Grabación detenida');
    } else {
      // Iniciar grabación
      setIsRecording(true);
      console.log('Grabación iniciada');
    }
  };

  return (
    <div className={`flex gap-2 ${className}`}>
      {/* Attachment Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={disabled}>
            <Paperclip className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuItem onClick={() => handleFileUpload('image')}>
            <Image className="w-4 h-4 mr-2" />
            Imagen
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCamera}>
            <Camera className="w-4 h-4 mr-2" />
            Cámara
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => handleFileUpload('file')}>
            <File className="w-4 h-4 mr-2" />
            Documento
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Message Input */}
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={onKeyPress}
        placeholder={placeholder}
        disabled={disabled}
        className="flex-1"
      />

      {/* Emoji Button */}
      <Button variant="ghost" size="icon" disabled={disabled}>
        <Smile className="w-4 h-4" />
      </Button>

      {/* Voice Recording Button */}
      <Button 
        variant="ghost" 
        size="icon" 
        disabled={disabled}
        onClick={handleVoiceRecording}
        className={isRecording ? 'text-red-500' : ''}
      >
        <Mic className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
      </Button>

      {/* Send Button */}
      <Button
        onClick={onSend}
        disabled={!value.trim() || disabled}
        size="icon"
      >
        <Send className="w-4 h-4" />
      </Button>
    </div>
  );
}
