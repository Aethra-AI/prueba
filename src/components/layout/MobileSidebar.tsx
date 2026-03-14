import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  User,
  Briefcase,
  Building,
  UserCheck,
  MessageSquare,
  Settings,
  Bot,
  BarChart3,
  Mail,
  Calendar,
  ClipboardList,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLayoutState } from '@/hooks/useLayoutState';

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Candidatos", href: "/candidates", icon: Users },
  { name: "Vacantes", href: "/vacancies", icon: Briefcase },
  { name: "Postulaciones", href: "/applications-interviews", icon: ClipboardList },
  { name: "Conversaciones", href: "/conversations", icon: MessageSquare },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Email", href: "/email", icon: Mail },
  { name: "Calendario", href: "/calendar", icon: Calendar },
  { name: "Usuarios", href: "/users", icon: User },
  { name: "Clientes", href: "/clients", icon: Building },
  { name: "Contratados", href: "/hired", icon: UserCheck },
  { name: "Configuración", href: "/settings", icon: Settings },
];

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  const { layoutState } = useLayoutState();
  const location = useLocation();

  // Cerrar sidebar al cambiar de ruta (solo si está abierto)
  useEffect(() => {
    if (isOpen) {
      onClose();
    }
  }, [location.pathname]);

  // Cerrar sidebar con Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevenir scroll del body cuando el sidebar está abierto
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-50 w-80 bg-gradient-card border-r border-border shadow-lg lg:hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex h-16 items-center justify-between px-4 border-b border-border flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-foreground">Zenno CRM</h1>
                  <p className="text-xs text-muted-foreground">AI-Powered Recruitment</p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto overscroll-contain">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "group flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    )}
                  >
                    <item.icon className={cn(
                      "w-5 h-5 shrink-0 transition-colors",
                      isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                    )} />
                    <span className="truncate">{item.name}</span>

                    {isActive && (
                      <motion.div
                        layoutId="mobileActiveIndicator"
                        className="ml-auto w-2 h-2 bg-primary-foreground rounded-full"
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-border flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-secondary rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-secondary-foreground">U</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Usuario Admin</p>
                  <p className="text-xs text-muted-foreground truncate">admin@zennocrm.com</p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
