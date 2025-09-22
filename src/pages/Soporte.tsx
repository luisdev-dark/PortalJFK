import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { HeadphonesIcon, Mail, Phone, Clock, Send, MessageCircle, CheckCircle, AlertCircle } from "lucide-react";
import { useState } from "react";

const Soporte = () => {
  const [formulario, setFormulario] = useState({
    nombre: "Ana Martínez",
    email: "ana.martinez@jfk.edu.pe",
    categoria: "",
    asunto: "",
    descripcion: ""
  });

  const [enviado, setEnviado] = useState(false);
  const [ticket, setTicket] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí iría la lógica para enviar el formulario de soporte
    console.log("Enviando solicitud de soporte...", formulario);

    // Simulación de generación de ticket
    const ticketNumber = `TKT-${Math.floor(Math.random() * 10000)}`;
    setTicket(ticketNumber);
    setEnviado(true);
  };

  const resetForm = () => {
    setFormulario({
      nombre: "Ana Martínez",
      email: "ana.martinez@jfk.edu.pe",
      categoria: "",
      asunto: "",
      descripcion: ""
    });
    setEnviado(false);
    setTicket("");
  };

  const faqItems = [
    {
      pregunta: "¿Cómo puedo cambiar mi contraseña?",
      respuesta: "Ve a tu perfil y selecciona la pestaña 'Seguridad' para cambiar tu contraseña. Si la política institucional no lo permite, contacta con el departamento de sistemas."
    },
    {
      pregunta: "¿Dónde puedo ver mis calificaciones?",
      respuesta: "Las calificaciones están disponibles en cada curso, en la sección 'Notas'. Allí podrás ver todas tus evaluaciones calificadas por los docentes."
    },
    {
      pregunta: "¿Cómo subo mis tareas?",
      respuesta: "Ingresa al curso correspondiente, ve a 'Tareas' y haz clic en 'Entregar' junto a la tarea. Recuerda que solo se permiten tareas presenciales, no exámenes en línea."
    },
    {
      pregunta: "¿Por qué no puedo acceder a un curso?",
      respuesta: "Verifica que estés inscrito en el curso. Si persiste el problema, contacta con Secretaría o envía una solicitud de soporte técnico."
    },
    {
      pregunta: "¿Cómo funcionan los tablones por curso?",
      respuesta: "Los tablones por curso son espacios donde los docentes publican mensajes breves sin hilos de conversación. Los encontrarás en la sección de cada curso."
    },
    {
      pregunta: "¿Qué navegadores son compatibles con el portal?",
      respuesta: "El portal es compatible con los navegadores modernos como Chrome, Firefox, Safari y Edge. Recomendamos mantener tu navegador actualizado."
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-light rounded-full mb-4">
          <HeadphonesIcon className="h-8 w-8 text-primary" />
        </div>
        <h1 className="font-heading font-semibold text-3xl text-foreground">
          Centro de Soporte
        </h1>
        <p className="font-body text-muted-foreground max-w-2xl mx-auto">
          ¿Necesitas ayuda? Estamos aquí para asistirte con cualquier pregunta o problema
          que puedas tener con el Portal Escolar John F. Kennedy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Formulario de contacto */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading font-medium text-xl flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              Enviar solicitud de soporte
            </CardTitle>
          </CardHeader>
          <CardContent>
            {enviado ? (
              <div className="text-center py-8 space-y-4">
                <CheckCircle className="h-16 w-16 text-success mx-auto" />
                <h3 className="font-heading font-medium text-xl text-foreground">
                  ¡Solicitud enviada con éxito!
                </h3>
                <p className="font-body text-muted-foreground">
                  Hemos recibido tu solicitud de soporte. Nuestro equipo la revisará y te responderá a la brevedad.
                </p>
                <div className="bg-background-soft rounded-lg p-4 max-w-xs mx-auto">
                  <p className="font-body text-sm text-muted-foreground mb-1">Tu número de ticket es:</p>
                  <p className="font-heading font-medium text-lg text-primary">{ticket}</p>
                  <p className="font-body text-xs text-muted-foreground mt-2">
                    Guarda este número para futuras referencias
                  </p>
                </div>
                <Button onClick={resetForm} className="mt-4">
                  Enviar otra solicitud
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre" className="font-body font-medium">Nombre completo *</Label>
                    <Input
                      id="nombre"
                      value={formulario.nombre}
                      onChange={(e) => setFormulario({...formulario, nombre: e.target.value})}
                      className="font-body"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-body font-medium">Correo electrónico institucional *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formulario.email}
                      onChange={(e) => setFormulario({...formulario, email: e.target.value})}
                      className="font-body"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="font-body font-medium">Categoría del problema *</Label>
                  <Select onValueChange={(value) => setFormulario({...formulario, categoria: value})} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="acceso">Problemas de acceso</SelectItem>
                      <SelectItem value="cursos">Gestión de cursos</SelectItem>
                      <SelectItem value="notas">Notas y calificaciones</SelectItem>
                      <SelectItem value="tablones">Tablones por curso</SelectItem>
                      <SelectItem value="perfil">Gestión de perfil</SelectItem>
                      <SelectItem value="tecnico">Problema técnico</SelectItem>
                      <SelectItem value="otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="asunto" className="font-body font-medium">Asunto *</Label>
                  <Input
                    id="asunto"
                    value={formulario.asunto}
                    onChange={(e) => setFormulario({...formulario, asunto: e.target.value})}
                    placeholder="Describe brevemente tu problema"
                    className="font-body"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="descripcion" className="font-body font-medium">Descripción detallada *</Label>
                  <Textarea
                    id="descripcion"
                    value={formulario.descripcion}
                    onChange={(e) => setFormulario({...formulario, descripcion: e.target.value})}
                    placeholder="Proporciona todos los detalles posibles sobre tu problema..."
                    className="font-body min-h-32"
                    required
                  />
                </div>

                <div className="bg-background-soft rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
                    <div>
                      <h4 className="font-body font-medium text-foreground mb-1">Información importante</h4>
                      <p className="font-body text-sm text-muted-foreground">
                        Todos los campos marcados con (*) son obligatorios. Proporciona la mayor cantidad
                        de información posible para ayudarnos a resolver tu problema más rápidamente.
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-hover text-primary-foreground"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Enviar solicitud
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Información de contacto y FAQ */}
        <div className="space-y-6">
          {/* Información de contacto */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl">
                Información de contacto
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-background-soft rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-body font-medium text-foreground">Correo electrónico</p>
                  <p className="font-body text-sm text-muted-foreground">soporte@jfk.edu.pe</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-background-soft rounded-lg">
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-body font-medium text-foreground">Teléfono</p>
                  <p className="font-body text-sm text-muted-foreground">+51 1 234-5678</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-background-soft rounded-lg">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-body font-medium text-foreground">Horario de atención</p>
                  <p className="font-body text-sm text-muted-foreground">Lunes a Viernes: 8:00 AM - 5:00 PM</p>
                </div>
              </div>

              <div className="bg-primary-light rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-success text-success-foreground">Respuesta rápida</Badge>
                </div>
                <p className="font-body text-sm text-foreground">
                  Tiempo promedio de respuesta: <strong>2-4 horas</strong> en horario laboral
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Preguntas frecuentes */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl">
                Preguntas frecuentes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {faqItems.map((item, index) => (
                <div key={index} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                  <h4 className="font-body font-medium text-foreground mb-2">
                    {item.pregunta}
                  </h4>
                  <p className="font-body text-sm text-muted-foreground">
                    {item.respuesta}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Soporte;