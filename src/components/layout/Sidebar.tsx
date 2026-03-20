import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  User,
  Briefcase,
  Building,
  UserCheck,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bot,
  BarChart3,
  Mail,
  Calendar,
  FileText,
  ClipboardList,
  UsersRound, // 🔐 MÓDULO F4: Icono para Teams
  ShieldCheck, // 🔐 Icono para Permisos
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLayoutState } from "@/hooks/useLayoutState";
import { useResponsive } from "@/hooks/useResponsive";
import { useAuth, UserRole } from "@/contexts/AuthContext"; // 🔐 MÓDULO F4

import crmLogo from "@/assets/Logo.jpeg";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, tab: 'dashboard' },
  { name: "Candidatos", href: "/candidates", icon: Users, tab: 'candidates' },
  { name: "Vacantes", href: "/vacancies", icon: Briefcase, tab: 'vacancies' },
  { name: "Postulaciones", href: "/applications-interviews", icon: ClipboardList, tabAny: ['applications','interviews'] },
  { name: "Conversaciones", href: "/conversations", icon: MessageSquare, tab: 'conversations' },
  { name: "Analytics", href: "/analytics", icon: BarChart3, tab: 'analytics' },
  { name: "Email", href: "/email", icon: Mail, tab: 'email' },
  { name: "Calendario", href: "/calendar", icon: Calendar, tab: 'calendar' },
  { name: "Usuarios", href: "/users", icon: User, tab: 'users' },
  { name: "Equipos", href: "/teams", icon: UsersRound, roles: ['Administrador', 'Supervisor'] }, // 🔐 MÓDULO F4
  { name: "Clientes", href: "/clients", icon: Building, tab: 'clients' },
  { name: "Contratados", href: "/hired", icon: UserCheck, tab: 'hired' },
  { name: "Configuración", href: "/settings", icon: Settings, tab: 'settings' },
];

export function Sidebar() {
  const { layoutState, toggleSidebar } = useLayoutState();
  const { isMobile } = useResponsive();
  const { user, hasTabAccess } = useAuth(); // 🔐 MÓDULO F4
  const location = useLocation();

  // 🔐 MÓDULO F4: Filtrar navegación según rol y acceso por pestaña
  const filteredNavigation = navigation.filter(item => {
    // Filtro por roles (si aplica)
    if (item.roles && !(user?.role && item.roles.includes(user.role as UserRole))) {
      return false;
    }
    // Filtro por pestaña (si está mapeado)
    if ((item as any).tab) {
      return hasTabAccess((item as any).tab);
    }
    if ((item as any).tabAny) {
      const tabs = (item as any).tabAny as string[];
      return tabs.some(t => hasTabAccess(t));
    }
    return true;
  });

  const textVariants = {
    expanded: { opacity: 1, x: 0 },
    collapsed: { opacity: 0, x: -10 }
  };

  return (
    <div
      className={cn(
        "relative bg-gradient-card border-r border-border shadow-lg h-full",
        // En desktop, usar ancho fijo según el estado
        !isMobile && !layoutState.sidebarCollapsed && "w-80",
        !isMobile && layoutState.sidebarCollapsed && "w-20",
        // En móvil, usar ancho completo
        isMobile && "w-full fixed inset-y-0 left-0 z-50"
      )}
    >
      {/* Header */}
      <div className={cn(
        "flex h-16 items-center border-b border-border",
        layoutState.sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"
      )}>
        <motion.div
          variants={textVariants}
          animate={layoutState.sidebarCollapsed ? "collapsed" : "expanded"}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 flex items-center justify-center overflow-hidden rounded-md bg-black">
            <img src={crmLogo} alt="Zenno CRM Logo" className="w-full h-full object-cover" />
          </div>
          {!layoutState.sidebarCollapsed && (
            <div>
              <h1 className="text-lg font-semibold text-foreground">Zenno CRM</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Recruitment</p>
            </div>
          )}
        </motion.div>
        
        {!isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="p-1.5 h-auto hover:bg-secondary"
          >
            {layoutState.sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className={cn(
        "flex-1 space-y-2",
        layoutState.sidebarCollapsed ? "p-2" : "p-4"
      )}>
        {filteredNavigation.map((item) => {
          const isActive = location.pathname === item.href;
          
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                "group flex items-center rounded-lg transition-all duration-200",
                layoutState.sidebarCollapsed 
                  ? "justify-center px-2 py-2.5" 
                  : "gap-3 px-3 py-2.5",
                "text-sm font-medium",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
              title={layoutState.sidebarCollapsed ? item.name : undefined}
            >
              <item.icon className={cn(
                "w-5 h-5 shrink-0 transition-colors",
                isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
              )} />
              
              {!layoutState.sidebarCollapsed && (
                <motion.span
                  variants={textVariants}
                  animate={layoutState.sidebarCollapsed ? "collapsed" : "expanded"}
                  className="truncate"
                >
                  {item.name}
                </motion.span>
              )}

              {isActive && !layoutState.sidebarCollapsed && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-2 h-2 bg-primary-foreground rounded-full"
                />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className={cn(
        "border-t border-border",
        layoutState.sidebarCollapsed ? "p-2" : "p-4"
      )}>
        <div className={cn(
          "flex items-center",
          layoutState.sidebarCollapsed ? "justify-center" : "gap-3"
        )}>
          <div className="w-8 h-8 bg-gradient-secondary rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-secondary-foreground">U</span>
          </div>
          
          {!layoutState.sidebarCollapsed && (
            <motion.div
              variants={textVariants}
              animate={layoutState.sidebarCollapsed ? "collapsed" : "expanded"}
              className="flex-1 min-w-0"
            >
              <p className="text-sm font-medium text-foreground truncate">Usuario Admin</p>
              <p className="text-xs text-muted-foreground truncate">admin@zennocrm.com</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}