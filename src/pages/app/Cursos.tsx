import { TarjetaCurso } from "@/components/TarjetaCurso";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Settings, Users, BookOpen, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";

interface Curso {
  id: string;
  titulo_visible?: string;
  docente_id: string;
  materia_id: string;
  seccion_id: string;
  periodo_id: string;
  created_at: string;
  materias?: {
    nombre: string;
  };
  usuarios?: {
    nombres: string;
    apellidos: string;
  };
  secciones?: {
    nombre: string;
    grados?: {
      nivel: string;
      grado: number;
    };
  };
  periodos?: {
    nombre: string;
  };
}

interface CursoFormateado {
  id: string;
  nombre: string;
  docente: string;
  seccion: string;
  periodo: string;
  grado: string;
  portada: string;
  progreso?: number;
  proximoVencimiento?: {
    tipo: string;
    nombre: string;
    fecha: string;
    estado: 'urgente' | 'proximo' | 'completado';
  };
}

// Mock data ampliado (temporal mientras se implementa BD)
const cursosMock = [
  {
    id: "1",
    nombre: "Matemáticas",
    docente: "Prof. María García",
    seccion: "4to A",
    progreso: 75,
    periodo: "2024-I",
    grado: "4to",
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
    periodo: "2024-I",
    grado: "4to",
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
    periodo: "2024-I",
    grado: "4to",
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
    periodo: "2024-I",
    grado: "4to",
    proximoVencimiento: {
      tipo: "Ensayo",
      nombre: "Análisis de 'El Quijote'",
      fecha: "2024-01-30",
      estado: "proximo" as const
    },
    portada: "bg-warning"
  },
  {
    id: "5",
    nombre: "Inglés",
    docente: "Prof. Sarah Johnson",
    seccion: "4to A",
    progreso: 82,
    periodo: "2024-I",
    grado: "4to",
    proximoVencimiento: {
      tipo: "Speaking Test",
      nombre: "Presentación oral",
      fecha: "2024-01-26",
      estado: "proximo" as const
    },
    portada: "bg-blue-500"
  },
  {
    id: "6",
    nombre: "Educación Física",
    docente: "Prof. Roberto Silva",
    seccion: "4to A",
    progreso: 100,
    periodo: "2024-I", 
    grado: "4to",
    proximoVencimiento: {
      tipo: "Evaluación",
      nombre: "Test de resistencia",
      fecha: "2024-01-23",
      estado: "completado" as const
    },
    portada: "bg-green-500"
  }
];

const Cursos = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState<string>("todos");
  const [gradoSeleccionado, setGradoSeleccionado] = useState<string>("todos");
  const [cursos, setCursos] = useState<CursoFormateado[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateCurso, setShowCreateCurso] = useState(false);
  const [materias, setMaterias] = useState<any[]>([]);
  const [periodos, setPeriodos] = useState<any[]>([]);
  const [secciones, setSecciones] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    materia_id: "",
    periodo_id: "",
    seccion_id: ""
  });

  useEffect(() => {
    fetchCursos();
    if (user?.rol === 'docente') {
      fetchFormData();
    }
  }, [user]);

  const fetchCursos = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('cursos')
        .select(`
          *,
          materias!inner(nombre),
          usuarios!inner(nombres, apellidos),
          secciones!inner(nombre, grados!inner(nivel, grado)),
          periodos!inner(nombre)
        `);

      // Filtrar según el rol del usuario
      if (user.rol === 'docente') {
        query = query.eq('docente_id', user.id);
      } else if (user.rol === 'alumno') {
        // Para alumnos, obtener cursos donde están matriculados
        const { data: matriculas } = await supabase
          .from('matriculas')
          .select('curso_id')
          .eq('alumno_id', user.id)
          .eq('estado', 'activo');

        if (matriculas && matriculas.length > 0) {
          const cursoIds = matriculas.map(m => m.curso_id);
          query = query.in('id', cursoIds);
        } else {
          setCursos([]);
          setLoading(false);
          return;
        }
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      // Formatear los datos para el componente
      const cursosFormateados: CursoFormateado[] = (data || []).map((curso: Curso) => ({
        id: curso.id,
        nombre: curso.materias?.nombre || 'Sin nombre',
        docente: `${curso.usuarios?.nombres} ${curso.usuarios?.apellidos}`,
        seccion: `${curso.secciones?.grados?.grado}to ${curso.secciones?.nombre}`,
        periodo: curso.periodos?.nombre || '',
        grado: `${curso.secciones?.grados?.nivel} ${curso.secciones?.grados?.grado}`,
        portada: 'bg-primary', // Por ahora usar color fijo, se puede mejorar
        progreso: 0 // Valor por defecto, se puede calcular después
      }));

      setCursos(cursosFormateados);
    } catch (error) {
      console.error('Error fetching cursos:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los cursos.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchFormData = async () => {
    if (user?.rol !== 'docente') return;

    try {
      // Cargar materias disponibles
      const { data: materiasData } = await supabase
        .from('materias')
        .select('*')
        .order('nombre');
      setMaterias(materiasData || []);

      // Cargar periodos activos
      const { data: periodosData } = await supabase
        .from('periodos')
        .select('*')
        .order('fecha_inicio', { ascending: false });
      setPeriodos(periodosData || []);

      // Para docentes, solo mostrar secciones donde podrían tener cursos
      // Por simplicidad, mostrar todas las secciones por ahora
      const { data: seccionesData } = await supabase
        .from('secciones')
        .select(`
          *,
          grados!inner(nivel, grado)
        `)
        .order('grados(grado), nombre');
      setSecciones(seccionesData || []);

    } catch (error) {
      console.error('Error fetching form data:', error);
    }
  };

  const handleCreateCurso = async () => {
    if (!user || user.rol !== 'docente') {
      toast({
        title: "Error",
        description: "No tienes permisos para crear cursos.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.materia_id || !formData.periodo_id || !formData.seccion_id) {
      toast({
        title: "Error",
        description: "Completa todos los campos.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Verificar si ya existe un curso con esta combinación
      const { data: existingCurso } = await supabase
        .from('cursos')
        .select('id')
        .eq('materia_id', formData.materia_id)
        .eq('seccion_id', formData.seccion_id)
        .eq('periodo_id', formData.periodo_id)
        .single();

      if (existingCurso) {
        toast({
          title: "Error",
          description: "Ya existe un curso con esta combinación.",
          variant: "destructive",
        });
        return;
      }

      // Crear el curso
      const { data: nuevoCurso, error: errorCurso } = await supabase
        .from('cursos')
        .insert([{
          ...formData,
          docente_id: user.id,
          titulo_visible: `Curso creado por docente`
        }])
        .select()
        .single();

      if (errorCurso) throw errorCurso;

      // Matricular automáticamente a todos los alumnos de la sección
      const { data: alumnosSeccion, error: errorAlumnos } = await supabase
        .from('usuarios')
        .select('id')
        .eq('rol', 'alumno')
        .eq('seccion_id', formData.seccion_id);

      if (errorAlumnos) {
        console.error('Error fetching alumnos:', errorAlumnos);
      } else if (alumnosSeccion && alumnosSeccion.length > 0) {
        const matriculas = alumnosSeccion.map(alumno => ({
          alumno_id: alumno.id,
          curso_id: nuevoCurso.id,
          estado: 'activo'
        }));

        const { error: errorMatriculas } = await supabase
          .from('matriculas')
          .insert(matriculas);

        if (errorMatriculas) {
          console.error('Error creating matriculas:', errorMatriculas);
        }
      }

      toast({
        title: "Éxito",
        description: "Curso creado correctamente.",
      });

      setShowCreateCurso(false);
      setFormData({ materia_id: "", periodo_id: "", seccion_id: "" });
      fetchCursos();

    } catch (error) {
      console.error('Error creating curso:', error);
      toast({
        title: "Error",
        description: "No se pudo crear el curso.",
        variant: "destructive",
      });
    }
  };

  // Filtrar cursos según los selectores
  const cursosFiltrados = cursos.filter((curso) => {
    const cumplePeriodo = periodoSeleccionado === "todos" || curso.periodo === periodoSeleccionado;
    const cumpleGrado = gradoSeleccionado === "todos" || curso.grado.includes(gradoSeleccionado);

    return cumplePeriodo && cumpleGrado;
  });

  const handleGestionarCurso = (cursoId: string) => {
    navigate(`/app/cursos/${cursoId}/gestionar`);
  };

  const handleVerCurso = (cursoId: string) => {
    navigate(`/app/cursos/${cursoId}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            {user?.rol === 'docente' ? 'Mis Cursos - Panel Docente' : 'Mis Cursos'}
          </h1>
          <p className="font-body text-muted-foreground">
            {loading ? 'Cargando...' : `${cursosFiltrados.length} ${user?.rol === 'docente' ? 'cursos asignados' : 'cursos matriculados'}`}
          </p>
        </div>

        {/* Acciones según rol */}
        <div className="flex flex-col sm:flex-row gap-3">
          {user?.rol === 'docente' && (
            <Dialog open={showCreateCurso} onOpenChange={setShowCreateCurso}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Crear curso
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nuevo curso</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Crea un curso para una materia específica. Los alumnos de la sección seleccionada serán matriculados automáticamente.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="materia" className="font-body font-medium">Materia</Label>
                    <Select value={formData.materia_id} onValueChange={(value) => setFormData({ ...formData, materia_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una materia" />
                      </SelectTrigger>
                      <SelectContent>
                        {materias.map((materia) => (
                          <SelectItem key={materia.id} value={materia.id}>
                            {materia.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="periodo" className="font-body font-medium">Periodo</Label>
                    <Select value={formData.periodo_id} onValueChange={(value) => setFormData({ ...formData, periodo_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un periodo" />
                      </SelectTrigger>
                      <SelectContent>
                        {periodos.map((periodo) => (
                          <SelectItem key={periodo.id} value={periodo.id}>
                            {periodo.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seccion" className="font-body font-medium">Sección</Label>
                    <Select value={formData.seccion_id} onValueChange={(value) => setFormData({ ...formData, seccion_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una sección" />
                      </SelectTrigger>
                      <SelectContent>
                        {secciones.map((seccion) => (
                          <SelectItem key={seccion.id} value={seccion.id}>
                            {seccion.grados?.nivel} {seccion.grados?.grado} {seccion.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateCurso(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleCreateCurso}>
                      Crear curso
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Filtros */}
          <Select value={periodoSeleccionado} onValueChange={setPeriodoSeleccionado}>
            <SelectTrigger className="w-full sm:w-[140px] font-body">
              <SelectValue placeholder="Periodo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los periodos</SelectItem>
              <SelectItem value="2024-I">2024-I</SelectItem>
              <SelectItem value="2023-II">2023-II</SelectItem>
            </SelectContent>
          </Select>

          <Select value={gradoSeleccionado} onValueChange={setGradoSeleccionado}>
            <SelectTrigger className="w-full sm:w-[160px] font-body">
              <SelectValue placeholder="Grado/Sección" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los grados</SelectItem>
              <SelectItem value="4to">4to Año</SelectItem>
              <SelectItem value="5to">5to Año</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Cursos Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">📚</span>
          </div>
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            Cargando cursos...
          </h3>
        </div>
      ) : cursosFiltrados.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cursosFiltrados.map((curso) => (
            <Card key={curso.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className={`h-20 rounded-lg ${curso.portada} flex items-center justify-center mb-3`}>
                  <BookOpen className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="font-heading text-lg">{curso.nombre}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-body">{curso.docente}</span>
                  <Badge variant="outline" className="text-xs">
                    {curso.seccion}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {user?.rol === 'docente' ? (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleVerCurso(curso.id)}
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      Ver curso
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-primary hover:bg-primary-hover"
                      onClick={() => handleGestionarCurso(curso.id)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Gestionar
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full bg-primary hover:bg-primary-hover text-primary-foreground"
                    onClick={() => handleVerCurso(curso.id)}
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Acceder al curso
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">
              {user?.rol === 'docente' ? '👨‍🏫' : '📚'}
            </span>
          </div>
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            {user?.rol === 'docente' ? 'No tienes cursos asignados' : 'No estás matriculado en cursos'}
          </h3>
          <p className="font-body text-muted-foreground">
            {user?.rol === 'docente'
              ? 'Contacta con la dirección para asignarte cursos.'
              : 'Contacta con Secretaría para matricularte en cursos.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default Cursos;