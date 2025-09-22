import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Upload } from "lucide-react";
import { supabase, Curso, Usuario } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface Materia {
  id: string;
  nombre: string;
  descripcion?: string;
}

interface Periodo {
  id: string;
  nombre: string;
  activo: boolean;
}

interface Seccion {
  id: string;
  nombre: string;
  grado_id: string;
  grados?: {
    nivel: string;
    grado: number;
  };
}

interface CursoConNombres extends Curso {
  materia_nombre?: string;
  docente_nombre?: string;
  periodo_nombre?: string;
  seccion_nombre?: string;
  grado_nombre?: string;
}

const AdminCursos = () => {
  const { user } = useAuth();
  const [cursos, setCursos] = useState<CursoConNombres[]>([]);
  const [docentes, setDocentes] = useState<Usuario[]>([]);
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [secciones, setSecciones] = useState<Seccion[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [editingCurso, setEditingCurso] = useState<CursoConNombres | null>(null);
  const [formData, setFormData] = useState({
    materia_id: "",
    docente_id: "",
    periodo_id: "",
    seccion_id: ""
  });
  const [bulkPeriodoId, setBulkPeriodoId] = useState("");

  useEffect(() => {
    fetchCursos();
    fetchDocentes();
    fetchMaterias();
    fetchPeriodos();
    fetchSecciones();
  }, []);

  const fetchCursos = async () => {
    try {
      const { data, error } = await supabase
        .from('cursos')
        .select(`
          *,
          materias!inner(nombre),
          usuarios!inner(nombres, apellidos),
          periodos!inner(nombre),
          secciones!inner(nombre, grados!inner(nivel, grado))
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const cursosConNombres = data?.map(curso => ({
        ...curso,
        materia_nombre: curso.materias?.nombre,
        docente_nombre: `${curso.usuarios?.nombres} ${curso.usuarios?.apellidos}`,
        periodo_nombre: curso.periodos?.nombre,
        seccion_nombre: curso.secciones?.nombre,
        grado_nombre: `${curso.secciones?.grados?.nivel} ${curso.secciones?.grados?.grado}`
      })) || [];

      setCursos(cursosConNombres);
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

  const fetchDocentes = async () => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('rol', 'docente');

      if (error) throw error;
      setDocentes(data || []);
    } catch (error) {
      console.error('Error fetching docentes:', error);
    }
  };

  const fetchMaterias = async () => {
    try {
      const { data, error } = await supabase
        .from('materias')
        .select('*')
        .order('nombre');

      if (error) throw error;
      setMaterias(data || []);
    } catch (error) {
      console.error('Error fetching materias:', error);
    }
  };

  const fetchPeriodos = async () => {
    try {
      const { data, error } = await supabase
        .from('periodos')
        .select('*')
        .order('fecha_inicio', { ascending: false });

      if (error) throw error;
      setPeriodos(data || []);
    } catch (error) {
      console.error('Error fetching periodos:', error);
    }
  };

  const fetchSecciones = async () => {
    try {
      const { data, error } = await supabase
        .from('secciones')
        .select(`
          *,
          grados!inner(nivel, grado)
        `)
        .order('grados(grado), nombre');

      if (error) throw error;
      setSecciones(data || []);
    } catch (error) {
      console.error('Error fetching secciones:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      materia_id: "",
      docente_id: "",
      periodo_id: "",
      seccion_id: ""
    });
    setEditingCurso(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (curso: CursoConNombres) => {
    setFormData({
      materia_id: curso.materia_id,
      docente_id: curso.docente_id,
      periodo_id: curso.periodo_id,
      seccion_id: curso.seccion_id
    });
    setEditingCurso(curso);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (user?.rol !== 'admin') {
      toast({
        title: "Error",
        description: "No tienes permisos para realizar esta acción.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingCurso) {
        // Editar
        const { error } = await supabase
          .from('cursos')
          .update(formData)
          .eq('id', editingCurso.id);

        if (error) throw error;

        toast({
          title: "Éxito",
          description: "Curso actualizado correctamente.",
        });
      } else {
        // Crear curso
        const { error: errorCurso } = await supabase
          .from('cursos')
          .insert([formData]);

        if (errorCurso) throw errorCurso;

        toast({
          title: "Éxito",
          description: "Curso creado correctamente.",
        });
      }
      setDialogOpen(false);
      resetForm();
      fetchCursos();
    } catch (error) {
      console.error('Error saving curso:', error);
      toast({
        title: "Error",
        description: "No se pudo guardar el curso.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (user?.rol !== 'admin') {
      toast({
        title: "Error",
        description: "No tienes permisos para realizar esta acción.",
        variant: "destructive",
      });
      return;
    }

    if (!confirm('¿Estás seguro de que quieres eliminar este curso?')) return;

    try {
      const { error } = await supabase
        .from('cursos')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCursos(cursos.filter(c => c.id !== id));
      toast({
        title: "Éxito",
        description: "Curso eliminado correctamente.",
      });
    } catch (error) {
      console.error('Error deleting curso:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el curso.",
        variant: "destructive",
      });
    }
  };

  const handleBulkCreate = async () => {
    if (!bulkPeriodoId) {
      toast({
        title: "Error",
        description: "Selecciona un periodo para crear los cursos.",
        variant: "destructive",
      });
      return;
    }

    if (user?.rol !== 'admin') {
      toast({
        title: "Error",
        description: "No tienes permisos para realizar esta acción.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Materias prioritarias para crear cursos automáticamente
      const materiasPrioritarias = [
        'Matemáticas',
        'Comunicación',
        'CTA',
        'Cívica',
        'Educación Religiosa',
        'Taller',
        'Historia del Perú',
        'Química',
        'Arte',
        'Educación Física'
      ];

      const cursosToCreate: Omit<Curso, 'id' | 'created_at' | 'updated_at'>[] = [];

      // Para cada sección y materia prioritaria, crear un curso si no existe
      for (const seccion of secciones) {
        for (const materiaNombre of materiasPrioritarias) {
          const materia = materias.find(m => m.nombre === materiaNombre);
          if (!materia) continue;

          // Verificar si ya existe un curso para esta combinación
          const existingCurso = cursos.find(c =>
            c.seccion_id === seccion.id &&
            c.materia_id === materia.id &&
            c.periodo_id === bulkPeriodoId
          );

          if (!existingCurso) {
            // Asignar docente rotativo
            const docenteIndex = (cursosToCreate.length + cursos.length) % docentes.length;
            const docente = docentes[docenteIndex];

            cursosToCreate.push({
              periodo_id: bulkPeriodoId,
              seccion_id: seccion.id,
              materia_id: materia.id,
              docente_id: docente.id,
              titulo_visible: `${materia.nombre} - ${seccion.grados?.nivel} ${seccion.grados?.grado} ${seccion.nombre}`
            });
          }
        }
      }

      if (cursosToCreate.length === 0) {
        toast({
          title: "Información",
          description: "No hay cursos nuevos para crear. Todos los cursos ya existen.",
        });
        setBulkDialogOpen(false);
        return;
      }

      // Insertar cursos
      const { error: errorCursos } = await supabase
        .from('cursos')
        .insert(cursosToCreate);

      if (errorCursos) throw errorCursos;

      toast({
        title: "Éxito",
        description: `Se crearon ${cursosToCreate.length} cursos correctamente.`,
      });

      setBulkDialogOpen(false);
      setBulkPeriodoId("");
      fetchCursos();
    } catch (error) {
      console.error('Error creating bulk cursos:', error);
      toast({
        title: "Error",
        description: "No se pudieron crear los cursos.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Administración de Cursos
          </h1>
          <p className="font-body text-muted-foreground">
            Gestiona cursos, asigna docentes y define periodos
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={openCreateDialog} className="bg-primary hover:bg-primary-hover">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo curso
          </Button>
          {user?.rol === 'admin' && (
            <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Agregar cursos masivamente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Agregar cursos masivamente</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Esta acción creará cursos automáticamente para las materias principales (Matemáticas, Comunicación, CTA, Cívica, Educación Religiosa, Taller, Historia, Química, Arte, Educación Física)
                    en todas las secciones disponibles del periodo seleccionado. Podrás matricular alumnos manualmente después si es necesario.
                  </p>
                  <div>
                    <Label htmlFor="bulk-periodo">Periodo</Label>
                    <Select value={bulkPeriodoId} onValueChange={setBulkPeriodoId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar periodo" />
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
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setBulkDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleBulkCreate}>
                      Crear cursos
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Materia</TableHead>
              <TableHead>Docente</TableHead>
              <TableHead>Periodo</TableHead>
              <TableHead>Grado/Sección</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  Cargando cursos...
                </TableCell>
              </TableRow>
            ) : cursos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  No hay cursos registrados.
                </TableCell>
              </TableRow>
            ) : (
              cursos.map((curso) => (
                <TableRow key={curso.id}>
                  <TableCell className="font-medium">{curso.materia_nombre}</TableCell>
                  <TableCell>{curso.docente_nombre}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{curso.periodo_nombre}</Badge>
                  </TableCell>
                  <TableCell>{curso.grado_nombre} {curso.seccion_nombre}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(curso)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(curso.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {cursos.length === 0 && (
        <div className="text-center py-12">
          <p className="font-body text-muted-foreground">No hay cursos registrados.</p>
        </div>
      )}

      {/* Dialog Crear/Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCurso ? "Editar curso" : "Crear nuevo curso"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="materia">Materia</Label>
              <Select value={formData.materia_id} onValueChange={(value) => setFormData({ ...formData, materia_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar materia" />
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
              <Label htmlFor="docente">Docente</Label>
              <Select value={formData.docente_id} onValueChange={(value) => setFormData({ ...formData, docente_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar docente" />
                </SelectTrigger>
                <SelectContent>
                  {docentes.map((docente) => (
                    <SelectItem key={docente.id} value={docente.id}>
                      {docente.nombres} {docente.apellidos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="periodo">Periodo</Label>
              <Select value={formData.periodo_id} onValueChange={(value) => setFormData({ ...formData, periodo_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar periodo" />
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
            <div>
              <Label htmlFor="seccion">Sección</Label>
              <Select value={formData.seccion_id} onValueChange={(value) => setFormData({ ...formData, seccion_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar sección" />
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
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit}>
                {editingCurso ? "Guardar cambios" : "Crear curso"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCursos;