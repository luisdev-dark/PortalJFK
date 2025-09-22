import { useParams, useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Calendar, FileText, Video, Link as LinkIcon, CheckCircle, Clock, AlertCircle, BarChart3, MessageSquare } from "lucide-react";

const CursoDetalle = () => {
  const { cursoId } = useParams();
  const navigate = useNavigate();
  
  // Mock data para el curso
  const curso = {
    id: cursoId,
    nombre: "Matemáticas",
    docente: "Prof. María García",
    seccion: "4to A",
    progreso: 75
  };

  // Mock data para las semanas
  const semanas = [
    {
      numero: 1,
      titulo: "Introducción al Álgebra",
      materiales: 5,
      tareas: 2,
      completado: true
    },
    {
      numero: 2,
      titulo: "Ecuaciones Lineales",
      materiales: 4,
      tareas: 3,
      completado: true
    },
    {
      numero: 3,
      titulo: "Ecuaciones Cuadráticas",
      materiales: 6,
      tareas: 2,
      completado: false
    }
  ];

  // Mock data para materiales
  const materiales = [
    {
      id: "m1",
      titulo: "Introducción a las Ecuaciones",
      tipo: "PDF",
      icon: FileText,
      semana: 1
    },
    {
      id: "m2",
      titulo: "Video: Resolución de Ecuaciones",
      tipo: "Video",
      icon: Video,
      semana: 2
    },
    {
      id: "m3",
      titulo: "Calculadora Online",
      tipo: "Enlace",
      icon: LinkIcon,
      semana: 1
    }
  ];

  // Mock data para tareas
  const tareas = [
    {
      id: "t1",
      titulo: "Ejercicios de Álgebra Básica",
      fechaLimite: "2024-01-20",
      estado: "completado",
      nota: 18
    },
    {
      id: "t2",
      titulo: "Ecuaciones Cuadráticas",
      fechaLimite: "2024-01-25",
      estado: "pendiente",
      nota: null
    },
    {
      id: "t3",
      titulo: "Examen Parcial",
      fechaLimite: "2024-01-30",
      estado: "proximo",
      nota: null
    }
  ];

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "completado":
        return <Badge className="bg-success text-success-foreground">Completado</Badge>;
      case "pendiente":
        return <Badge variant="destructive">Pendiente</Badge>;
      case "proximo":
        return <Badge className="bg-warning text-warning-foreground">Próximo</Badge>;
      default:
        return <Badge variant="secondary">{estado}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header del curso */}
      <div className="bg-background rounded-lg p-6 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
              {curso.nombre}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <span className="font-body">{curso.docente}</span>
              <span className="font-body">•</span>
              <span className="font-body">{curso.seccion}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-body text-sm text-muted-foreground">Progreso</p>
              <p className="font-heading font-semibold text-lg text-foreground">{curso.progreso}%</p>
            </div>
            <Progress value={curso.progreso} className="w-24" />
          </div>
        </div>
      </div>

      {/* Tabs del curso */}
      <Tabs defaultValue="resumen" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:grid-cols-6">
          <TabsTrigger value="resumen" className="font-body">Resumen</TabsTrigger>
          <TabsTrigger value="semanas" className="font-body">Semanas</TabsTrigger>
          <TabsTrigger value="materiales" className="font-body">Materiales</TabsTrigger>
          <TabsTrigger value="tareas" className="font-body">Tareas</TabsTrigger>
          <TabsTrigger value="notas" className="font-body">Notas</TabsTrigger>
          <TabsTrigger value="tablon" className="font-body">Tablón</TabsTrigger>
        </TabsList>

        {/* Tab: Resumen */}
        <TabsContent value="resumen" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Próximos vencimientos */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading font-medium text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-warning" />
                  Próximos vencimientos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-accent-light rounded-lg">
                  <div>
                    <p className="font-body font-medium text-foreground">Ecuaciones Cuadráticas</p>
                    <p className="font-body text-sm text-muted-foreground">Tarea • Vence en 2 días</p>
                  </div>
                  <Badge variant="destructive">Pendiente</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Último material visto */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading font-medium text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Último material visto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 bg-primary-light rounded-lg">
                  <div>
                    <p className="font-body font-medium text-foreground">Video: Resolución de Ecuaciones</p>
                    <p className="font-body text-sm text-muted-foreground">Semana 2</p>
                  </div>
                  <Button variant="outline" size="sm">Ver</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Anuncios del docente */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-lg">
                Anuncios del docente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-background-soft rounded-lg border-l-4 border-primary">
                  <p className="font-body font-medium text-foreground mb-1">
                    Recordatorio: Examen Parcial
                  </p>
                  <p className="font-body text-sm text-muted-foreground mb-2">
                    El examen parcial será el 30 de enero. Repasen los temas de las semanas 1-3.
                  </p>
                  <p className="font-body text-xs text-muted-foreground">Hace 2 días</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Semanas */}
        <TabsContent value="semanas" className="space-y-4">
          {semanas.map((semana) => (
            <Card key={semana.numero}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading font-medium text-lg flex items-center gap-3">
                    {semana.completado ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-warning" />
                    )}
                    Semana {semana.numero}: {semana.titulo}
                  </CardTitle>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="font-body">{semana.materiales} materiales</span>
                    <span className="font-body">{semana.tareas} tareas</span>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </TabsContent>

        {/* Tab: Materiales */}
        <TabsContent value="materiales" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Materiales del curso
            </h2>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" />
              Crear material
            </Button>
          </div>

          <div className="space-y-3">
            {materiales.map((material) => {
              const IconComponent = material.icon;
              return (
                <Card key={material.id} className="hover:shadow-medium transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-body font-medium text-foreground">{material.titulo}</p>
                          <p className="font-body text-sm text-muted-foreground">
                            {material.tipo} • Semana {material.semana}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Ver</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab: Tareas */}
        <TabsContent value="tareas" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Tareas y evaluaciones
            </h2>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" />
              Crear tarea
            </Button>
          </div>

          <div className="space-y-3">
            {tareas.map((tarea) => (
              <Card key={tarea.id} className="hover:shadow-medium transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-body font-medium text-foreground">{tarea.titulo}</p>
                        {getEstadoBadge(tarea.estado)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="font-body flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Vence: {new Date(tarea.fechaLimite).toLocaleDateString('es-PE')}
                        </span>
                        {tarea.nota && (
                          <span className="font-body font-medium text-success">
                            Nota: {tarea.nota}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      {tarea.estado === "completado" ? "Ver entrega" : "Entregar"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tab: Notas */}
        <TabsContent value="notas" className="space-y-6">
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="font-heading font-medium text-2xl text-foreground mb-2">
              Consulta tus calificaciones
            </h2>
            <p className="font-body text-muted-foreground mb-6 max-w-md mx-auto">
              Accede a todas tus evaluaciones publicadas, comentarios del docente y descarga tu boleta de calificaciones.
            </p>
            <Button
              onClick={() => navigate(`/app/cursos/${cursoId}/notas`)}
              className="bg-primary hover:bg-primary-hover text-primary-foreground"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Ver mis notas
            </Button>
          </div>
        </TabsContent>

        {/* Tab: Tablón */}
        <TabsContent value="tablon" className="space-y-6">
          <div className="text-center py-12">
            <MessageSquare className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="font-heading font-medium text-2xl text-foreground mb-2">
              Tablón de la clase
            </h2>
            <p className="font-body text-muted-foreground mb-6 max-w-md mx-auto">
              Comunícate con tus compañeros y docente. Comparte mensajes importantes y mantén la conversación educativa.
            </p>
            <Button
              onClick={() => navigate(`/app/cursos/${cursoId}/tablon`)}
              className="bg-primary hover:bg-primary-hover text-primary-foreground"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Ir al tablón
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CursoDetalle;