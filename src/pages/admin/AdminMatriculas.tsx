import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Link, Users } from "lucide-react";
import { supabase, Matricula, Parentesco, Usuario } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";

interface MatriculaConNombres extends Matricula {
  alumno_nombre?: string;
  curso_nombre?: string;
}

interface ParentescoConNombres extends Parentesco {
  padre_nombre?: string;
  hijo_nombre?: string;
}

const AdminMatriculas = () => {
  const [matriculas, setMatriculas] = useState<MatriculaConNombres[]>([]);
  const [vinculos, setVinculos] = useState<ParentescoConNombres[]>([]);
  const [alumnos, setAlumnos] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [matriculaDialogOpen, setMatriculaDialogOpen] = useState(false);
  const [vinculoDialogOpen, setVinculoDialogOpen] = useState(false);
  const [matriculaForm, setMatriculaForm] = useState({
    alumno_id: "",
    curso_id: ""
  });
  const [vinculoForm, setVinculoForm] = useState({
    padre_id: "",
    hijo_id: ""
  });

  useEffect(() => {
    fetchMatriculas();
    fetchVinculos();
    fetchAlumnos();
  }, []);

  const fetchMatriculas = async () => {
    try {
      const { data, error } = await supabase
        .from('matriculas')
        .select(`
          *,
          usuarios!inner(nombres, apellidos),
          cursos!inner(materias!inner(nombre), secciones!inner(nombre))
        `);

      if (error) throw error;

      const matriculasConNombres = data?.map(m => ({
        ...m,
        alumno_nombre: `${m.usuarios?.nombres} ${m.usuarios?.apellidos}`,
        curso_nombre: `${m.cursos?.materias?.nombre} - ${m.cursos?.secciones?.nombre}`
      })) || [];

      setMatriculas(matriculasConNombres);
    } catch (error) {
      console.error('Error fetching matriculas:', error);
    }
  };

  const fetchVinculos = async () => {
    try {
      const { data, error } = await supabase
        .from('parentescos')
        .select(`
          *,
          padre:usuarios!padre_id(nombres, apellidos),
          hijo:usuarios!hijo_id(nombres, apellidos)
        `);

      if (error) throw error;

      const vinculosConNombres = data?.map(v => ({
        ...v,
        padre_nombre: `${v.padre?.nombres} ${v.padre?.apellidos}`,
        hijo_nombre: `${v.hijo?.nombres} ${v.hijo?.apellidos}`
      })) || [];

      setVinculos(vinculosConNombres);
    } catch (error) {
      console.error('Error fetching vinculos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlumnos = async () => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('rol', 'alumno');

      if (error) throw error;
      setAlumnos(data || []);
    } catch (error) {
      console.error('Error fetching alumnos:', error);
    }
  };

  const handleNuevaMatricula = async () => {
    try {
      const { error } = await supabase
        .from('matriculas')
        .insert([{
          alumno_id: matriculaForm.alumno_id,
          curso_id: matriculaForm.curso_id,
          estado: 'activo'
        }]);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Matrícula creada correctamente.",
      });
      setMatriculaDialogOpen(false);
      setMatriculaForm({ alumno_id: "", curso_id: "" });
      fetchMatriculas();
    } catch (error) {
      console.error('Error creating matricula:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la matrícula.",
        variant: "destructive",
      });
    }
  };

  const handleNuevoVinculo = async () => {
    try {
      const { error } = await supabase
        .from('parentescos')
        .insert([{
          padre_id: vinculoForm.padre_id,
          hijo_id: vinculoForm.hijo_id,
          relacion: 'padre'
        }]);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Vínculo creado correctamente.",
      });
      setVinculoDialogOpen(false);
      setVinculoForm({ padre_id: "", hijo_id: "" });
      fetchVinculos();
    } catch (error) {
      console.error('Error creating vinculo:', error);
      toast({
        title: "Error",
        description: "No se pudo crear el vínculo.",
        variant: "destructive",
      });
    }
  };

  const toggleEstadoMatricula = async (id: string) => {
    const matricula = matriculas.find(m => m.id === id);
    if (!matricula) return;

    const nuevoEstado = matricula.estado === 'activo' ? 'retirado' : 'activo';

    try {
      const { error } = await supabase
        .from('matriculas')
        .update({ estado: nuevoEstado })
        .eq('id', id);

      if (error) throw error;

      setMatriculas(matriculas.map(m => m.id === id ? { ...m, estado: nuevoEstado } : m));
    } catch (error) {
      console.error('Error updating matricula:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la matrícula.",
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
            Administración de Matrículas
          </h1>
          <p className="font-body text-muted-foreground">
            Gestiona matrículas de alumnos y vínculos familiares
          </p>
        </div>
      </div>

      {/* Sección Matrículas */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Matrículas</CardTitle>
            <Button onClick={() => setMatriculaDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva matrícula
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alumno</TableHead>
                <TableHead>Curso</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha Matrícula</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Cargando matrículas...
                  </TableCell>
                </TableRow>
              ) : matriculas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    No hay matrículas registradas.
                  </TableCell>
                </TableRow>
              ) : (
                matriculas.map((matricula) => (
                  <TableRow key={matricula.id}>
                    <TableCell className="font-medium">{matricula.alumno_nombre}</TableCell>
                    <TableCell>{matricula.curso_nombre}</TableCell>
                    <TableCell>
                      <Badge variant={matricula.estado === "activo" ? "default" : "secondary"}>
                        {matricula.estado}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(matricula.created_at).toLocaleDateString('es-ES')}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleEstadoMatricula(matricula.id)}
                      >
                        {matricula.estado === "activo" ? "Retirar" : "Activar"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Sección Vínculos Padre-Hijo */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Vínculos Padre-Hijo</CardTitle>
            <Button onClick={() => setVinculoDialogOpen(true)}>
              <Link className="h-4 w-4 mr-2" />
              Nuevo vínculo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Padre/Madre</TableHead>
                <TableHead>Hijo/Hija</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center py-8">
                    Cargando vínculos...
                  </TableCell>
                </TableRow>
              ) : vinculos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} className="text-center py-8">
                    No hay vínculos registrados.
                  </TableCell>
                </TableRow>
              ) : (
                vinculos.map((vinculo) => (
                  <TableRow key={vinculo.id}>
                    <TableCell className="font-medium">{vinculo.padre_nombre}</TableCell>
                    <TableCell>{vinculo.hijo_nombre}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog Nueva Matrícula */}
      <Dialog open={matriculaDialogOpen} onOpenChange={setMatriculaDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva matrícula</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="alumno">Alumno</Label>
              <Select value={matriculaForm.alumno_id} onValueChange={(value) => setMatriculaForm({ ...matriculaForm, alumno_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar alumno" />
                </SelectTrigger>
                <SelectContent>
                  {alumnos.map((alumno) => (
                    <SelectItem key={alumno.id} value={alumno.id}>
                      {alumno.nombres} {alumno.apellidos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="curso">Curso</Label>
              <Select value={matriculaForm.curso_id} onValueChange={(value) => setMatriculaForm({ ...matriculaForm, curso_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar curso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="curso1">Matemáticas - 4to A</SelectItem>
                  <SelectItem value="curso2">Historia - 4to A</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setMatriculaDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleNuevaMatricula}>
                Matricular
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Nuevo Vínculo */}
      <Dialog open={vinculoDialogOpen} onOpenChange={setVinculoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo vínculo Padre-Hijo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="padre">Padre/Madre</Label>
              <Select value={vinculoForm.padre_id} onValueChange={(value) => setVinculoForm({ ...vinculoForm, padre_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar padre/madre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="padre1">Pedro Pérez</SelectItem>
                  <SelectItem value="padre2">Ana García</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="hijo">Hijo/Hija</Label>
              <Select value={vinculoForm.hijo_id} onValueChange={(value) => setVinculoForm({ ...vinculoForm, hijo_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar hijo/hija" />
                </SelectTrigger>
                <SelectContent>
                  {alumnos.map((hijo) => (
                    <SelectItem key={hijo.id} value={hijo.id}>
                      {hijo.nombres} {hijo.apellidos}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setVinculoDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleNuevoVinculo}>
                Vincular
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminMatriculas;