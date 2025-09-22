import { TarjetaCurso } from "@/components/TarjetaCurso";

// Mock data para los cursos
const cursosMock = [
  {
    id: "1",
    nombre: "Matemáticas",
    docente: "Prof. María García",
    seccion: "4to A",
    progreso: 75,
    proximoVencimiento: {
      tipo: "Tarea",
      nombre: "Ecuaciones cuadráticas",
      fecha: "2024-01-25",
      estado: "proximo" as const
    },
    portada: "bg-primary"
  },
  {
    id: "2", 
    nombre: "Historia del Perú",
    docente: "Prof. Carlos Mendoza",
    seccion: "4to A",
    progreso: 60,
    proximoVencimiento: {
      tipo: "Examen",
      nombre: "República Aristocrática",
      fecha: "2024-01-24",
      estado: "urgente" as const
    },
    portada: "bg-accent"
  },
  {
    id: "3",
    nombre: "Química",
    docente: "Prof. Ana Rodríguez",
    seccion: "4to A", 
    progreso: 90,
    proximoVencimiento: {
      tipo: "Laboratorio",
      nombre: "Reacciones químicas",
      fecha: "2024-01-28",
      estado: "completado" as const
    },
    portada: "bg-success"
  },
  {
    id: "4",
    nombre: "Literatura",
    docente: "Prof. Luis Torres",
    seccion: "4to A",
    progreso: 45,
    proximoVencimiento: {
      tipo: "Ensayo",
      nombre: "Análisis de 'El Quijote'",
      fecha: "2024-01-30",
      estado: "proximo" as const
    },
    portada: "bg-warning"
  }
];

const Inicio = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Mis cursos
          </h1>
          <p className="font-body text-muted-foreground">
            Bienvenido de vuelta. Aquí tienes un resumen de tus cursos actuales.
          </p>
        </div>
      </div>

      {/* Cursos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cursosMock.map((curso) => (
          <TarjetaCurso key={curso.id} curso={curso} />
        ))}
      </div>

      {/* Stats o información adicional */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-border">
        <div className="bg-background rounded-lg p-6 shadow-soft">
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            Tareas pendientes
          </h3>
          <p className="font-body text-2xl font-semibold text-accent">3</p>
          <p className="font-body text-sm text-muted-foreground">
            2 vencen esta semana
          </p>
        </div>

        <div className="bg-background rounded-lg p-6 shadow-soft">
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            Promedio general
          </h3>
          <p className="font-body text-2xl font-semibold text-success">16.8</p>
          <p className="font-body text-sm text-muted-foreground">
            Buen rendimiento
          </p>
        </div>

        <div className="bg-background rounded-lg p-6 shadow-soft">
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            Progreso total
          </h3>
          <p className="font-body text-2xl font-semibold text-primary">67%</p>
          <p className="font-body text-sm text-muted-foreground">
            Del semestre actual
          </p>
        </div>
      </div>
    </div>
  );
};

export default Inicio;