import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Send, MessageSquare, Trash2, User, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CursoTablon = () => {
  const { cursoId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock data para el curso
  const curso = {
    id: cursoId,
    nombre: "Matemáticas",
    docente: "Prof. María García",
    seccion: "4to A"
  };

  // Mock data para mensajes del tablón
  const [mensajes, setMensajes] = useState([
    {
      id: "1",
      autor: "Prof. María García",
      rol: "docente",
      avatar: "/avatars/maria.jpg",
      mensaje: "¡Hola a todos! Recuerden que mañana tenemos la evaluación de ecuaciones cuadráticas. Estudien los ejemplos que subí la semana pasada.",
      fecha: "2024-01-24T08:30:00",
      eliminado: false
    },
    {
      id: "2",
      autor: "Ana Martínez",
      rol: "estudiante",
      avatar: "/avatars/ana.jpg",
      mensaje: "Profesora, ¿podría explicar nuevamente el método de completar el cuadrado? No entendí del todo el último ejemplo.",
      fecha: "2024-01-24T10:15:00",
      eliminado: false
    },
    {
      id: "3",
      autor: "Prof. María García",
      rol: "docente",
      avatar: "/avatars/maria.jpg",
      mensaje: "¡Claro Ana! Hoy en clase haré una explicación adicional. También subiré un video explicativo esta tarde.",
      fecha: "2024-01-24T10:45:00",
      eliminado: false
    },
    {
      id: "4",
      autor: "Carlos Rodríguez",
      rol: "estudiante",
      avatar: "/avatars/carlos.jpg",
      mensaje: "Gracias profesora. ¿Habrá tiempo extra para entregar la tarea de hoy?",
      fecha: "2024-01-24T14:20:00",
      eliminado: false
    },
    {
      id: "5",
      autor: "Prof. María García",
      rol: "docente",
      avatar: "/avatars/maria.jpg",
      mensaje: "Hola Carlos, sí tendrán hasta mañana al final del día para entregar. ¡Éxito en la evaluación!",
      fecha: "2024-01-24T15:30:00",
      eliminado: false
    },
    {
      id: "6",
      autor: "Luis Torres",
      rol: "estudiante",
      avatar: "/avatars/luis.jpg",
      mensaje: "¡Gracias profe! 😊",
      fecha: "2024-01-24T16:00:00",
      eliminado: false
    }
  ]);

  const handleEnviarMensaje = async () => {
    if (!nuevoMensaje.trim()) return;

    if (nuevoMensaje.length > 500) {
      toast({
        title: "Mensaje demasiado largo",
        description: "El mensaje no puede exceder los 500 caracteres.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Simular envío
      await new Promise(resolve => setTimeout(resolve, 1000));

      const nuevoMensajeObj = {
        id: Date.now().toString(),
        autor: user?.nombre || "Usuario",
        rol: user?.rol || "estudiante",
        avatar: user?.avatar || "/avatars/default.jpg",
        mensaje: nuevoMensaje.trim(),
        fecha: new Date().toISOString(),
        eliminado: false
      };

      setMensajes(prev => [nuevoMensajeObj, ...prev]);
      setNuevoMensaje("");

      toast({
        title: "Mensaje enviado",
        description: "Tu mensaje ha sido publicado en el tablón.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEliminarMensaje = (mensajeId: string) => {
    setMensajes(prev =>
      prev.map(msg =>
        msg.id === mensajeId ? { ...msg, eliminado: true } : msg
      )
    );

    toast({
      title: "Mensaje eliminado",
      description: "El mensaje ha sido marcado como eliminado.",
    });
  };

  const formatFecha = (fechaString: string) => {
    const fecha = new Date(fechaString);
    const ahora = new Date();
    const diferencia = ahora.getTime() - fecha.getTime();

    const minutos = Math.floor(diferencia / (1000 * 60));
    const horas = Math.floor(diferencia / (1000 * 60 * 60));
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));

    if (minutos < 1) return "Ahora mismo";
    if (minutos < 60) return `Hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    if (horas < 24) return `Hace ${horas} hora${horas > 1 ? 's' : ''}`;
    if (dias < 7) return `Hace ${dias} día${dias > 1 ? 's' : ''}`;

    return fecha.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRolBadge = (rol: string) => {
    return rol === 'docente' ? (
      <Badge className="bg-primary text-primary-foreground text-xs">Docente</Badge>
    ) : (
      <Badge variant="secondary" className="text-xs">Estudiante</Badge>
    );
  };

  const mensajesVisibles = mensajes.filter(msg => !msg.eliminado);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Tablón - {curso.nombre}
          </h1>
          <p className="font-body text-muted-foreground">
            {curso.docente} • {curso.seccion}
          </p>
        </div>
      </div>

      {/* Nuevo mensaje */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Escribe un mensaje
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              placeholder="Comparte algo con tu clase..."
              value={nuevoMensaje}
              onChange={(e) => setNuevoMensaje(e.target.value)}
              className="font-body min-h-20 resize-none"
              maxLength={500}
            />
            <div className="flex justify-between items-center text-sm text-muted-foreground">
              <span>Máximo 500 caracteres</span>
              <span>{nuevoMensaje.length}/500</span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleEnviarMensaje}
              disabled={!nuevoMensaje.trim() || isSubmitting}
              className="bg-primary hover:bg-primary-hover text-primary-foreground"
            >
              <Send className="h-4 w-4 mr-2" />
              {isSubmitting ? "Enviando..." : "Enviar mensaje"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de mensajes */}
      <div className="space-y-4">
        <h2 className="font-heading font-medium text-xl text-foreground">
          Mensajes del tablón ({mensajesVisibles.length})
        </h2>

        {mensajesVisibles.length > 0 ? (
          mensajesVisibles.map((mensaje) => (
            <Card key={mensaje.id} className="hover:shadow-medium transition-shadow">
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={mensaje.avatar} alt={mensaje.autor} />
                    <AvatarFallback className="bg-primary text-primary-foreground font-heading font-medium">
                      {mensaje.autor.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-body font-medium text-foreground">
                          {mensaje.autor}
                        </span>
                        {getRolBadge(mensaje.rol)}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-body text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatFecha(mensaje.fecha)}
                        </span>

                        {user?.rol === 'docente' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEliminarMensaje(mensaje.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 h-6 w-6 p-0"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <p className="font-body text-foreground leading-relaxed">
                      {mensaje.mensaje}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading font-medium text-lg text-foreground mb-2">
                No hay mensajes aún
              </h3>
              <p className="font-body text-muted-foreground">
                Sé el primero en escribir en el tablón de la clase.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Información sobre el tablón */}
      <Card className="bg-background-soft">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 rounded-full p-2 flex-shrink-0">
              <MessageSquare className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-2">
              <h4 className="font-body font-medium text-foreground">
                Sobre el tablón de la clase
              </h4>
              <ul className="font-body text-sm text-muted-foreground space-y-1">
                <li>• Comparte mensajes cortos con tu clase</li>
                <li>• Máximo 500 caracteres por mensaje</li>
                <li>• Los docentes pueden eliminar mensajes inapropiados</li>
                <li>• No se permiten respuestas anidadas</li>
                <li>• Mantén un ambiente respetuoso y educativo</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CursoTablon;