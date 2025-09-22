import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface ProximoVencimiento {
  tipo: string;
  nombre: string;
  fecha: string;
  estado: "proximo" | "urgente" | "completado";
}

interface Curso {
  id: string;
  nombre: string;
  docente: string;
  seccion: string;
  progreso: number;
  proximoVencimiento: ProximoVencimiento;
  portada: string;
}

interface TarjetaCursoProps {
  curso: Curso;
}

export const TarjetaCurso = ({ curso }: TarjetaCursoProps) => {
  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "completado":
        return "bg-success text-success-foreground";
      case "urgente":
        return "bg-destructive text-destructive-foreground";
      case "proximo":
        return "bg-warning text-warning-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case "completado":
        return <CheckCircle className="h-3 w-3" />;
      case "urgente":
        return <AlertTriangle className="h-3 w-3" />;
      case "proximo":
        return <Clock className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  return (
    <Card className="group hover:shadow-medium transition-all duration-300 overflow-hidden border-0 shadow-soft">
      {/* Portada con sello JFK */}
      <div className={cn(
        "h-32 relative flex items-center justify-center text-white",
        curso.portada
      )}>
        <div className="absolute inset-0 bg-gradient-to-br from-black/10 to-black/30" />
        <div className="relative text-center">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-2 mx-auto backdrop-blur-sm">
            <span className="font-heading font-bold text-sm">JFK</span>
          </div>
          <p className="font-body text-xs opacity-90">Colegio John F. Kennedy</p>
        </div>
      </div>

      <CardContent className="p-6 space-y-4">
        {/* Información del curso */}
        <div>
          <h3 className="font-heading font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">
            {curso.nombre}
          </h3>
          <p className="font-body text-sm text-muted-foreground">
            {curso.docente} • {curso.seccion}
          </p>
        </div>

        {/* Barra de progreso */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-body text-sm text-muted-foreground">Progreso</span>
            <span className="font-body text-sm font-medium text-foreground">{curso.progreso}%</span>
          </div>
          <Progress value={curso.progreso} className="h-2" />
        </div>

        {/* Próximo vencimiento */}
        <div className="space-y-2">
          <p className="font-body text-sm text-muted-foreground">Próximo vencimiento</p>
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="font-body text-sm font-medium text-foreground truncate">
                {curso.proximoVencimiento.nombre}
              </p>
              <p className="font-body text-xs text-muted-foreground">
                {curso.proximoVencimiento.tipo} • {new Date(curso.proximoVencimiento.fecha).toLocaleDateString('es-PE')}
              </p>
            </div>
            <Badge className={cn("ml-2 text-xs flex items-center gap-1", getEstadoColor(curso.proximoVencimiento.estado))}>
              {getEstadoIcon(curso.proximoVencimiento.estado)}
              {curso.proximoVencimiento.estado === "completado" ? "A tiempo" : 
               curso.proximoVencimiento.estado === "urgente" ? "Vence hoy" : "Próximo"}
            </Badge>
          </div>
        </div>

        {/* Botón de acción */}
        <Button 
          asChild 
          className="w-full bg-primary hover:bg-primary-hover text-primary-foreground group-hover:shadow-medium transition-all"
        >
          <Link to={`/app/cursos/${curso.id}`} className="flex items-center justify-center gap-2">
            Continuar
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};