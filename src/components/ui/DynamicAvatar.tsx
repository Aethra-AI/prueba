import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DynamicAvatarProps {
  name: string;
  email?: string;
  src?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function DynamicAvatar({ name, email, src, className = "", size = 'md' }: DynamicAvatarProps) {
  // Generar iniciales del nombre
  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generar color de fondo basado en el nombre/email
  const getBackgroundColor = (name: string, email?: string) => {
    const seed = email || name;
    const colors = [
      'bg-red-500',
      'bg-blue-500', 
      'bg-green-500',
      'bg-yellow-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-teal-500',
      'bg-orange-500',
      'bg-cyan-500'
    ];
    
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  // Tamaños
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base'
  };

  const initials = getInitials(name);
  const backgroundColor = getBackgroundColor(name, email);

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`}>
      {src && (
        <AvatarImage 
          src={src} 
          alt={name}
          onError={(e) => {
            // Si la imagen falla, ocultar y mostrar solo las iniciales
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
      <AvatarFallback className={`${backgroundColor} text-white font-medium`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
