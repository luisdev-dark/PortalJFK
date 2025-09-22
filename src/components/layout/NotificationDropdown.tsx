import { Bell, Check, CheckCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const notificaciones = [
  {
    id: "1",
    titulo: "Nueva tarea en Matemáticas",
    descripcion: "Ecuaciones cuadráticas - Vence en 2 días",
    tiempo: "Hace 1 hora",
    leida: false,
    tipo: "tarea"
  },
  {
    id: "2",
    titulo: "Calificación disponible",
    descripcion: "Tu ensayo de Literatura ha sido calificado con 18/20",
    tiempo: "Hace 3 horas",
    leida: false,
    tipo: "nota"
  },
  {
    id: "3",
    titulo: "Comunicado importante",
    descripcion: "Reunión de padres de familia el próximo viernes",
    tiempo: "Hace 1 día",
    leida: true,
    tipo: "comunicado"
  },
  {
    id: "4",
    titulo: "Nuevo material disponible",
    descripcion: "Se ha subido el material para la clase de Ciencias",
    tiempo: "Hace 2 días",
    leida: true,
    tipo: "material"
  }
];

export const NotificationDropdown = () => {
  const [notifications, setNotifications] = useState(notificaciones);
  const notificacionesNoLeidas = notifications.filter(n => !n.leida).length;

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, leida: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, leida: true })));
  };

  const getIconByType = (type: string) => {
    switch(type) {
      case 'tarea': return '📝';
      case 'nota': return '📊';
      case 'comunicado': return '📢';
      case 'material': return '📚';
      default: return '📌';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {notificacionesNoLeidas > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 text-xs flex items-center justify-center p-0"
            >
              {notificacionesNoLeidas}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="font-heading font-medium flex items-center justify-between">
          <span>Notificaciones</span>
          {notificacionesNoLeidas > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="text-xs h-auto p-1"
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Marcar todas como leídas
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length > 0 ? (
          <>
            {notifications.map((notificacion) => (
              <DropdownMenuItem key={notificacion.id} className="p-3 cursor-pointer">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getIconByType(notificacion.tipo)}</span>
                    <p className="font-body font-medium text-sm text-foreground">
                      {notificacion.titulo}
                    </p>
                    {!notificacion.leida && (
                      <div className="w-2 h-2 bg-primary rounded-full" />
                    )}
                  </div>
                  <p className="font-body text-xs text-muted-foreground">
                    {notificacion.descripcion}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="font-body text-xs text-muted-foreground">
                      {notificacion.tiempo}
                    </p>
                    {!notificacion.leida && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0"
                        onClick={() => markAsRead(notificacion.id)}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="p-2 cursor-pointer justify-center">
              <Button variant="ghost" size="sm" className="text-primary">
                Ver todas las notificaciones
              </Button>
            </DropdownMenuItem>
          </>
        ) : (
          <DropdownMenuItem disabled className="p-3">
            <p className="font-body text-sm text-muted-foreground">
              No tienes notificaciones
            </p>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};