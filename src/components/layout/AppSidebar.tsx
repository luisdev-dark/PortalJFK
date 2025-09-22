import { Home, BookOpen, HeadphonesIcon, Settings, Users, FileText, MessageSquare } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

// Items para estudiantes
const studentItems = [
  { title: "Inicio", url: "/app/inicio", icon: Home },
  { title: "Mis Cursos", url: "/app/cursos", icon: BookOpen },
  { title: "Soporte", url: "/soporte", icon: HeadphonesIcon },
];

// Items para docentes
const teacherItems = [
  { title: "Panel Docente", url: "/app/cursos", icon: Settings },
  { title: "Mis Cursos", url: "/app/cursos", icon: BookOpen },
  { title: "Soporte", url: "/soporte", icon: HeadphonesIcon },
];

// Items para administradores
const adminItems = [
  { title: "Usuarios", url: "/admin/usuarios", icon: Users },
  { title: "Cursos", url: "/admin/cursos", icon: BookOpen },
  { title: "Matrículas", url: "/admin/matriculas", icon: FileText },
  { title: "Reportes", url: "/admin/reportes", icon: MessageSquare },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const { user } = useAuth();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" : "hover:bg-muted/50 text-foreground";

  const isCollapsed = state === "collapsed";

  // Seleccionar items según el rol del usuario
  const items = user?.rol === 'docente' ? teacherItems : user?.rol === 'admin' ? adminItems : studentItems;

  return (
    <Sidebar
      collapsible="icon"
    >
      <SidebarContent className="bg-background border-r border-border">
        {/* Logo/Branding */}
        <div className="p-6 border-b border-border">
          {!isCollapsed ? (
            <div className="text-center">
              <h2 className="font-heading font-bold text-lg text-primary">JFK</h2>
              <p className="font-body text-xs text-muted-foreground">Portal Escolar</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mx-auto">
                <span className="font-heading font-bold text-xs text-primary-foreground">JFK</span>
              </div>
            </div>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="font-body font-medium text-muted-foreground">
            Navegación
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => `font-body ${getNavCls({ isActive })}`}
                    >
                      <item.icon className="h-5 w-5" />
                      {!isCollapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}