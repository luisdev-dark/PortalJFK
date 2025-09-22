import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase, Usuario, UserRole } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { BookOpen, Users, Plus, CheckCircle } from "lucide-react";

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

interface Grado {
  id: string;
  nivel: string;
  grado: number;
}

interface Seccion {
  id: string;
  nombre: string;
  grado_id: string;
  grado?: {
    nivel: string;
    grado: number;
  };
}

interface Materia {
  id: string;
  nombre: string;
}

interface Curso {
  id: string;
  titulo_visible: string;
  docente_id: string;
  seccion_id: string;
  materia_id: string;
  materia_nombre?: string;
  seccion_nombre?: string;
  grado_nombre?: string;
  materias?: {
    nombre: string;
  };
}

export const OnboardingModal = ({ isOpen, onComplete }: OnboardingModalProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Estados para alumnos
  const [grados, setGrados] = useState<Grado[]>([]);
  const [secciones, setSecciones] = useState<Seccion[]>([]);
  const [cursosDisponibles, setCursosDisponibles] = useState<Curso[]>([]);
  const [gradoSeleccionado, setGradoSeleccionado] = useState("");
  const [seccionSeleccionada, setSeccionSeleccionada] = useState("");

  // Estados para docentes
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");

  // Estados para docentes
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [modoDocente, setModoDocente] = useState<"crear" | "elegir">("crear");
  const [cursosDocente, setCursosDocente] = useState<Curso[]>([]);
  const [materiaSeleccionada, setMateriaSeleccionada] = useState("");
  const [tituloCurso, setTituloCurso] = useState("");
  const [alumnosDisponibles, setAlumnosDisponibles] = useState<Usuario[]>([]);
  const [alumnosSeleccionados, setAlumnosSeleccionados] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen && user) {
      if (user.rol === 'alumno') {
        loadDatosAlumno();
      } else if (user.rol === 'docente') {
        loadDatosDocente();
      }
    }
  }, [isOpen, user]);

  const loadDatosAlumno = async () => {
    try {
      // Cargar grados disponibles
      const { data: gradosData, error: gradosError } = await supabase
        .from('grados')
        .select('*')
        .order('grado');

      if (gradosError) throw gradosError;
      setGrados(gradosData || []);
    } catch (error) {
      console.error('Error loading grados:', error);
    }
  };

  const loadDatosDocente = async () => {
    try {
      // Cargar materias disponibles
      const { data: materiasData, error: materiasError } = await supabase
        .from('materias')
        .select('*')
        .order('nombre');

      if (materiasError) throw materiasError;
      setMaterias(materiasData || []);

      // Cargar secciones disponibles
      const { data: seccionesData, error: seccionesError } = await supabase
        .from('secciones')
        .select(`
          *,
          grados!inner(nivel, grado)
        `)
        .order('nombre');

      if (seccionesError) throw seccionesError;
      setSecciones(seccionesData || []);

      // Cargar cursos existentes del docente
      const { data: cursosData, error: cursosError } = await supabase
        .from('cursos')
        .select(`
          *,
          materias!inner(nombre),
          secciones!inner(nombre, grados!inner(nivel, grado))
        `)
        .eq('docente_id', user?.id);

      if (cursosError) throw cursosError;

      const cursosConNombres = cursosData?.map(curso => ({
        ...curso,
        materia_nombre: curso.materias?.nombre,
        seccion_nombre: curso.secciones?.nombre,
        grado_nombre: `${curso.secciones?.grados?.nivel} ${curso.secciones?.grados?.grado}`
      })) || [];

      setCursosDocente(cursosConNombres);

      // Cargar alumnos disponibles
      const { data: alumnosData, error: alumnosError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('rol', 'alumno')
        .order('nombres');

      if (alumnosError) throw alumnosError;
      setAlumnosDisponibles(alumnosData || []);

    } catch (error) {
      console.error('Error loading docente data:', error);
    }
  };

  const handleGradoChange = async (gradoId: string) => {
    setGradoSeleccionado(gradoId);
    setSeccionSeleccionada("");

    try {
      // Cargar secciones del grado seleccionado
      const { data: seccionesData, error: seccionesError } = await supabase
        .from('secciones')
        .select('*')
        .eq('grado_id', gradoId)
        .order('nombre');

      if (seccionesError) throw seccionesError;
      setSecciones(seccionesData || []);
    } catch (error) {
      console.error('Error loading secciones:', error);
    }
  };

  const handleSeccionChange = async (seccionId: string) => {
    setSeccionSeleccionada(seccionId);

    try {
      // Cargar cursos disponibles en esta sección
      // ⚠️ Temporalmente sin JOIN con usuarios para evitar problemas de RLS
      const { data: cursosData, error: cursosError } = await supabase
        .from('cursos')
        .select(`
          *,
          materias!inner(nombre)
        `)
        .eq('seccion_id', seccionId);

      if (cursosError) throw cursosError;
      setCursosDisponibles(cursosData || []);
    } catch (error) {
      console.error('Error loading cursos:', error);
    }
  };

  const handleMatricularAlumno = async () => {
    if (!seccionSeleccionada || cursosDisponibles.length === 0) {
      toast({
        title: "Error",
        description: "No hay cursos disponibles para matricularse.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Verificar qué cursos ya tienen matrícula activa
      const { data: matriculasExistentes, error: checkError } = await supabase
        .from('matriculas')
        .select('curso_id')
        .eq('alumno_id', user?.id)
        .eq('estado', 'activo');

      if (checkError) throw checkError;

      // Filtrar cursos donde NO está matriculado aún
      const cursosYaMatriculados = matriculasExistentes?.map(m => m.curso_id) || [];
      const cursosParaMatricular = cursosDisponibles.filter(curso =>
        !cursosYaMatriculados.includes(curso.id)
      );

      if (cursosParaMatricular.length === 0) {
        toast({
          title: "¡Ya estás matriculado!",
          description: "Ya estás matriculado en todos los cursos de esta sección.",
        });
        onComplete();
        return;
      }

      // Matricular al alumno en los cursos restantes
      const matriculasData = cursosParaMatricular.map(curso => ({
        curso_id: curso.id,
        alumno_id: user?.id,
        estado: 'activo'
      }));

      const { error } = await supabase
        .from('matriculas')
        .insert(matriculasData);

      if (error) throw error;

      toast({
        title: "¡Bienvenido!",
        description: `Te has matriculado correctamente en ${cursosParaMatricular.length} curso${cursosParaMatricular.length !== 1 ? 's' : ''}.`,
      });

      onComplete();
    } catch (error: any) {
      console.error('Error matriculando:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo completar la matrícula.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCrearCursoDocente = async () => {
    if (!materiaSeleccionada || !seccionSeleccionada || !tituloCurso.trim()) {
      toast({
        title: "Error",
        description: "Completa todos los campos.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Obtener periodo activo
      const { data: periodoData, error: periodoError } = await supabase
        .from('periodos')
        .select('id')
        .eq('activo', true)
        .single();

      if (periodoError) throw periodoError;

      // Crear curso
      const { data: cursoData, error: cursoError } = await supabase
        .from('cursos')
        .insert([{
          periodo_id: periodoData.id,
          seccion_id: seccionSeleccionada,
          materia_id: materiaSeleccionada,
          docente_id: user?.id,
          titulo_visible: tituloCurso.trim()
        }])
        .select()
        .single();

      if (cursoError) throw cursoError;

      // Matricular alumnos seleccionados
      if (alumnosSeleccionados.length > 0) {
        const matriculasData = alumnosSeleccionados.map(alumnoId => ({
          curso_id: cursoData.id,
          alumno_id: alumnoId,
          estado: 'activo'
        }));

        const { error: matriculasError } = await supabase
          .from('matriculas')
          .insert(matriculasData);

        if (matriculasError) throw matriculasError;
      }

      toast({
        title: "¡Curso creado!",
        description: "Tu curso ha sido creado exitosamente.",
      });

      onComplete();
    } catch (error: any) {
      console.error('Error creando curso:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el curso.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleElegirCursoDocente = async () => {
    if (!cursoSeleccionado) {
      toast({
        title: "Error",
        description: "Selecciona un curso.",
        variant: "destructive",
      });
      return;
    }

    // Para elegir curso existente, simplemente completamos el onboarding
    toast({
      title: "¡Listo!",
      description: "Has seleccionado tu curso.",
    });

    onComplete();
  };

  const toggleAlumnoSeleccion = (alumnoId: string) => {
    setAlumnosSeleccionados(prev =>
      prev.includes(alumnoId)
        ? prev.filter(id => id !== alumnoId)
        : [...prev, alumnoId]
    );
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {user.rol === 'alumno' ? 'Bienvenido a JFK Aula Digital' : 'Configuración de tu aula'}
          </DialogTitle>
          <DialogDescription>
            {user.rol === 'alumno'
              ? 'Selecciona tu curso para comenzar a aprender.'
              : 'Crea o selecciona tu curso para comenzar a enseñar.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {user.rol === 'alumno' ? (
            // Onboarding para alumnos
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Selecciona tu grado</label>
                <Select value={gradoSeleccionado} onValueChange={handleGradoChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Elige tu grado" />
                  </SelectTrigger>
                  <SelectContent>
                    {grados.map((grado) => (
                      <SelectItem key={grado.id} value={grado.id}>
                        {grado.nivel} {grado.grado}°
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {gradoSeleccionado && (
                <div>
                  <label className="text-sm font-medium">Selecciona tu sección</label>
                  <Select value={seccionSeleccionada} onValueChange={handleSeccionChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Elige tu sección" />
                    </SelectTrigger>
                    <SelectContent>
                      {secciones.map((seccion) => (
                        <SelectItem key={seccion.id} value={seccion.id}>
                          Sección {seccion.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {seccionSeleccionada && cursosDisponibles.length > 0 && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">Resumen de tu matrícula</h3>
                    <p className="text-sm text-blue-700 mb-3">
                      Al confirmar, te matricularás en los cursos disponibles de esta sección:
                    </p>
                    <div className="space-y-2">
                      {cursosDisponibles.map((curso) => (
                        <div key={curso.id} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>{curso.titulo_visible || curso.materias?.nombre}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-blue-600 mt-3">
                      Se verificará automáticamente si ya estás matriculado en algún curso.
                    </p>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      onClick={handleMatricularAlumno}
                      disabled={loading}
                    >
                      {loading ? "Matriculando..." : "Confirmar matrícula"}
                    </Button>
                  </div>
                </div>
              )}

              {seccionSeleccionada && cursosDisponibles.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay cursos disponibles en esta sección aún.</p>
                  <p className="text-sm">Contacta con tu docente o administración.</p>
                </div>
              )}
            </div>
          ) : (
            // Onboarding para docentes
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={modoDocente === 'crear' ? 'default' : 'outline'}
                  onClick={() => setModoDocente('crear')}
                  className="flex-1"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Crear nuevo curso
                </Button>
                <Button
                  variant={modoDocente === 'elegir' ? 'default' : 'outline'}
                  onClick={() => setModoDocente('elegir')}
                  className="flex-1"
                  disabled={cursosDocente.length === 0}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Elegir curso existente
                </Button>
              </div>

              {modoDocente === 'crear' ? (
                // Crear nuevo curso
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Materia</label>
                    <Select value={materiaSeleccionada} onValueChange={setMateriaSeleccionada}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona la materia" />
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

                  <div>
                    <label className="text-sm font-medium">Sección</label>
                    <Select value={seccionSeleccionada} onValueChange={setSeccionSeleccionada}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona la sección" />
                      </SelectTrigger>
                      <SelectContent>
                        {secciones.map((seccion) => (
                          <SelectItem key={seccion.id} value={seccion.id}>
                            {seccion.nombre} - {seccion.grado?.nivel} {seccion.grado?.grado}°
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Título del curso</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      placeholder="Ej: Matemáticas Avanzadas"
                      value={tituloCurso}
                      onChange={(e) => setTituloCurso(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Alumnos (opcional - puedes agregarlos después)
                    </label>
                    <div className="max-h-32 overflow-y-auto border rounded-md p-2">
                      {alumnosDisponibles.map((alumno) => (
                        <div key={alumno.id} className="flex items-center gap-2 py-1">
                          <input
                            type="checkbox"
                            id={alumno.id}
                            checked={alumnosSeleccionados.includes(alumno.id)}
                            onChange={() => toggleAlumnoSeleccion(alumno.id)}
                          />
                          <label htmlFor={alumno.id} className="text-sm">
                            {alumno.nombres} {alumno.apellidos}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      onClick={handleCrearCursoDocente}
                      disabled={!materiaSeleccionada || !seccionSeleccionada || !tituloCurso.trim() || loading}
                    >
                      {loading ? "Creando curso..." : "Crear curso"}
                    </Button>
                  </div>
                </div>
              ) : (
                // Elegir curso existente
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Selecciona tu curso</label>
                    <Select value={cursoSeleccionado} onValueChange={setCursoSeleccionado}>
                      <SelectTrigger>
                        <SelectValue placeholder="Elige tu curso" />
                      </SelectTrigger>
                      <SelectContent>
                        {cursosDocente.map((curso) => (
                          <SelectItem key={curso.id} value={curso.id}>
                            {curso.titulo_visible || curso.materia_nombre} - {curso.grado_nombre} {curso.seccion_nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      onClick={handleElegirCursoDocente}
                      disabled={!cursoSeleccionado}
                    >
                      Confirmar selección
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};