import { useParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Settings, Edit, Trash2, Eye, Download, Filter, MoreHorizontal, FileText, Video, Link as LinkIcon, GripVertical, MessageSquare, Pin, Upload, CheckCircle, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Componente para elementos ordenables
function SortableItem({ id, children }: { id: string; children: React.ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

const CursoGestion = () => {
  const { cursoId } = useParams();
  const { user } = useAuth();

  // Estado para el curso
  const [curso, setCurso] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cursoId) {
      fetchCurso();
      fetchSemanas();
      fetchMateriales();
      fetchComunicados();
      fetchEvaluaciones();
      fetchTareas();
      fetchEntregas();
    }
  }, [cursoId]);

  const fetchCurso = async () => {
    try {
      const { data, error } = await supabase
        .from('cursos')
        .select(`
          *,
          materias!inner(nombre),
          usuarios!inner(nombres, apellidos),
          secciones!inner(nombre, grados!inner(nivel, grado)),
          periodos!inner(nombre)
        `)
        .eq('id', cursoId)
        .single();

      if (error) throw error;

      // Contar estudiantes matriculados
      const { count: estudiantesCount } = await supabase
        .from('matriculas')
        .select('*', { count: 'exact', head: true })
        .eq('curso_id', cursoId)
        .eq('estado', 'activo');

      const cursoFormateado = {
        id: data.id,
        nombre: data.materias?.nombre || 'Sin nombre',
        docente: `${data.usuarios?.nombres} ${data.usuarios?.apellidos}`,
        seccion: data.secciones?.nombre || '',
        grado: `${data.secciones?.grados?.nivel} ${data.secciones?.grados?.grado}`,
        periodo: data.periodos?.nombre || '',
        estudiantes: estudiantesCount || 0
      };

      setCurso(cursoFormateado);
    } catch (error) {
      console.error('Error fetching curso:', error);
      toast({
        title: "Error",
        description: "No se pudo cargar el curso.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSemanas = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('semanas')
        .select('*')
        .eq('curso_id', cursoId)
        .order('indice');

      if (error) throw error;

      setSemanas(data || []);
    } catch (error) {
      console.error('Error fetching semanas:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las semanas.",
        variant: "destructive",
      });
    } finally {
      setLoadingSemanas(false);
    }
  };

  const handleCreateSemana = async (numero: number, titulo: string, descripcion: string) => {
    if (!cursoId || !user) return;

    try {
      const { data, error } = await supabase
        .from('semanas')
        .insert([{
          curso_id: cursoId,
          indice: numero,
          titulo,
          descripcion,
          publicado: false
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Semana creada correctamente.",
      });

      fetchSemanas();
      return true;
    } catch (error) {
      console.error('Error creating semana:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la semana.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleUpdateSemana = async (id: string, titulo: string, descripcion: string, publicado: boolean) => {
    try {
      const { error } = await supabase
        .from('semanas')
        .update({
          titulo,
          descripcion,
          publicado
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Semana actualizada correctamente.",
      });

      fetchSemanas();
      return true;
    } catch (error) {
      console.error('Error updating semana:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la semana.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleDeleteSemana = async (id: string) => {
    try {
      const { error } = await supabase
        .from('semanas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Semana eliminada correctamente.",
      });

      fetchSemanas();
      return true;
    } catch (error) {
      console.error('Error deleting semana:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la semana.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Estados para modales y formularios
  const [showCreateSemana, setShowCreateSemana] = useState(false);
  const [showEditSemana, setShowEditSemana] = useState(false);
  const [editingSemana, setEditingSemana] = useState<any>(null);
  const [showCreateMaterial, setShowCreateMaterial] = useState(false);
  const [showCreateTarea, setShowCreateTarea] = useState(false);
  const [showCreateComunicado, setShowCreateComunicado] = useState(false);
  const [showCreateEvaluacion, setShowCreateEvaluacion] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroEstadoNotas, setFiltroEstadoNotas] = useState("todos");
  const [ordenNotas, setOrdenNotas] = useState("alumno");

  // Estados para semanas con drag-and-drop
  const [semanas, setSemanas] = useState<any[]>([]);
  const [loadingSemanas, setLoadingSemanas] = useState(true);

  // Sensores para drag-and-drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Función para manejar el fin del arrastre
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSemanas((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const openEditSemana = (semana: any) => {
    setEditingSemana(semana);
    setShowEditSemana(true);
  };

  const handleSubmitCreateSemana = async () => {
    const numeroInput = document.getElementById('numeroSemana') as HTMLInputElement;
    const tituloInput = document.getElementById('tituloSemana') as HTMLInputElement;
    const descripcionInput = document.getElementById('descripcionSemana') as HTMLTextAreaElement;

    if (!numeroInput || !tituloInput || !descripcionInput) return;

    const numero = parseInt(numeroInput.value);
    const titulo = tituloInput.value;
    const descripcion = descripcionInput.value;

    if (!numero || !titulo.trim()) {
      toast({
        title: "Error",
        description: "Completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleCreateSemana(numero, titulo, descripcion);
    if (success) {
      setShowCreateSemana(false);
      numeroInput.value = '';
      tituloInput.value = '';
      descripcionInput.value = '';
    }
  };

  const handleSubmitEditSemana = async () => {
    if (!editingSemana) return;

    const tituloInput = document.getElementById('editTituloSemana') as HTMLInputElement;
    const descripcionInput = document.getElementById('editDescripcionSemana') as HTMLTextAreaElement;
    const publicadoInput = document.getElementById('editPublicadoSemana') as HTMLInputElement;

    if (!tituloInput || !descripcionInput) return;

    const titulo = tituloInput.value;
    const descripcion = descripcionInput.value;
    const publicado = publicadoInput?.checked || false;

    if (!titulo.trim()) {
      toast({
        title: "Error",
        description: "El título es obligatorio.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleUpdateSemana(editingSemana.id, titulo, descripcion, publicado);
    if (success) {
      setShowEditSemana(false);
      setEditingSemana(null);
    }
  };

  const confirmDeleteSemana = async (semana: any) => {
    if (confirm(`¿Estás seguro de eliminar la semana "${semana.titulo}"?`)) {
      await handleDeleteSemana(semana.id);
    }
  };

  // Función para manejar el envío del formulario de creación de material
  const handleSubmitCreateMaterial = async () => {
    const tipoInput = document.getElementById('tipoMaterial') as HTMLSelectElement;
    const tituloInput = document.getElementById('tituloMaterial') as HTMLInputElement;
    const urlInput = document.getElementById('urlMaterial') as HTMLInputElement;
    const semanaSelect = document.getElementById('semanaMaterial') as HTMLSelectElement;
    const recienteCheckbox = document.getElementById('recienteMaterial') as HTMLInputElement;

    if (!tipoInput || !tituloInput || !urlInput) return;

    const tipo = tipoInput.value;
    const titulo = tituloInput.value;
    const url = urlInput.value;
    const semana_id = semanaSelect?.value || null;
    const reciente = recienteCheckbox?.checked || false;

    if (!tipo || !titulo.trim() || !url.trim()) {
      toast({
        title: "Error",
        description: "Completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleCreateMaterial({
      tipo,
      titulo,
      url,
      semana_id,
      reciente
    });

    if (success) {
      setShowCreateMaterial(false);
      // Limpiar formulario
      tipoInput.value = '';
      tituloInput.value = '';
      urlInput.value = '';
      if (semanaSelect) semanaSelect.value = '';
      if (recienteCheckbox) recienteCheckbox.checked = false;
    }
  };

  // Funciones para materiales
  const fetchMateriales = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('materiales')
        .select('*')
        .eq('curso_id', cursoId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMateriales(data || []);
    } catch (error) {
      console.error('Error fetching materiales:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los materiales.",
        variant: "destructive",
      });
    } finally {
      setLoadingMateriales(false);
    }
  };

  const handleCreateMaterial = async (materialData: any) => {
    if (!cursoId || !user) return;

    try {
      const { data, error } = await supabase
        .from('materiales')
        .insert([{
          curso_id: cursoId,
          semana_id: materialData.semana_id || null,
          tipo: materialData.tipo,
          titulo: materialData.titulo,
          descripcion: materialData.descripcion || '',
          url: materialData.url,
          reciente: materialData.reciente || false,
          creado_por: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Material creado correctamente.",
      });

      fetchMateriales();
      return true;
    } catch (error) {
      console.error('Error creating material:', error);
      toast({
        title: "Error",
        description: "No se pudo crear el material.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleUpdateMaterial = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('materiales')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Material actualizado correctamente.",
      });

      fetchMateriales();
      return true;
    } catch (error) {
      console.error('Error updating material:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el material.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      const { error } = await supabase
        .from('materiales')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Material eliminado correctamente.",
      });

      fetchMateriales();
      return true;
    } catch (error) {
      console.error('Error deleting material:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el material.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Funciones para comunicados
  const fetchComunicados = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('comunicados')
        .select('*')
        .eq('curso_id', cursoId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setComunicados(data || []);
    } catch (error) {
      console.error('Error fetching comunicados:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los comunicados.",
        variant: "destructive",
      });
    } finally {
      setLoadingComunicados(false);
    }
  };

  const handleCreateComunicado = async (comunicadoData: any) => {
    if (!cursoId || !user) return;

    try {
      const { data, error } = await supabase
        .from('comunicados')
        .insert([{
          curso_id: cursoId,
          titulo: comunicadoData.titulo,
          contenido: comunicadoData.contenido,
          fijado: comunicadoData.fijado || false,
          creado_por: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Comunicado creado correctamente.",
      });

      fetchComunicados();
      return true;
    } catch (error) {
      console.error('Error creating comunicado:', error);
      toast({
        title: "Error",
        description: "No se pudo crear el comunicado.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleUpdateComunicado = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('comunicados')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Comunicado actualizado correctamente.",
      });

      fetchComunicados();
      return true;
    } catch (error) {
      console.error('Error updating comunicado:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el comunicado.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleDeleteComunicado = async (id: string) => {
    try {
      const { error } = await supabase
        .from('comunicados')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Comunicado eliminado correctamente.",
      });

      fetchComunicados();
      return true;
    } catch (error) {
      console.error('Error deleting comunicado:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el comunicado.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Función para manejar el envío del formulario de creación de comunicado
  const handleSubmitCreateComunicado = async () => {
    const tituloInput = document.getElementById('tituloComunicado') as HTMLInputElement;
    const contenidoInput = document.getElementById('contenidoComunicado') as HTMLTextAreaElement;
    const fijarCheckbox = document.getElementById('fijarComunicado') as HTMLInputElement;

    if (!tituloInput || !contenidoInput) return;

    const titulo = tituloInput.value;
    const contenido = contenidoInput.value;
    const fijado = fijarCheckbox?.checked || false;

    if (!titulo.trim() || !contenido.trim()) {
      toast({
        title: "Error",
        description: "Completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleCreateComunicado({
      titulo,
      contenido,
      fijado
    });

    if (success) {
      setShowCreateComunicado(false);
      // Limpiar formulario
      tituloInput.value = '';
      contenidoInput.value = '';
      if (fijarCheckbox) fijarCheckbox.checked = false;
    }
  };

  // Funciones para evaluaciones
  const fetchEvaluaciones = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('evaluaciones')
        .select('*')
        .eq('curso_id', cursoId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Para cada evaluación, obtener las notas
      const evaluacionesConNotas = await Promise.all(
        (data || []).map(async (evaluacion) => {
          const { data: notasData } = await supabase
            .from('notas')
            .select('*')
            .eq('evaluacion_id', evaluacion.id);

          return {
            ...evaluacion,
            notas: notasData || []
          };
        })
      );

      setEvaluaciones(evaluacionesConNotas);
    } catch (error) {
      console.error('Error fetching evaluaciones:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las evaluaciones.",
        variant: "destructive",
      });
    } finally {
      setLoadingEvaluaciones(false);
    }
  };

  const handleCreateEvaluacion = async (evaluacionData: any) => {
    if (!cursoId || !user) return;

    try {
      const { data, error } = await supabase
        .from('evaluaciones')
        .insert([{
          curso_id: cursoId,
          titulo: evaluacionData.titulo,
          fecha: evaluacionData.fecha,
          puntaje_maximo: evaluacionData.puntaje_maximo,
          comentario: evaluacionData.comentario || '',
          creado_por: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Evaluación creada correctamente.",
      });

      fetchEvaluaciones();
      return true;
    } catch (error) {
      console.error('Error creating evaluacion:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la evaluación.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleUpdateEvaluacion = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('evaluaciones')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Evaluación actualizada correctamente.",
      });

      fetchEvaluaciones();
      return true;
    } catch (error) {
      console.error('Error updating evaluacion:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la evaluación.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleDeleteEvaluacion = async (id: string) => {
    try {
      const { error } = await supabase
        .from('evaluaciones')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Evaluación eliminada correctamente.",
      });

      fetchEvaluaciones();
      return true;
    } catch (error) {
      console.error('Error deleting evaluacion:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la evaluación.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Función para manejar el envío del formulario de creación de evaluación
  const handleSubmitCreateEvaluacion = async () => {
    const tituloInput = document.getElementById('tituloEvaluacion') as HTMLInputElement;
    const fechaInput = document.getElementById('fechaEvaluacion') as HTMLInputElement;
    const puntajeInput = document.getElementById('puntajeEvaluacion') as HTMLInputElement;
    const comentarioInput = document.getElementById('comentarioEvaluacion') as HTMLTextAreaElement;

    if (!tituloInput || !fechaInput || !puntajeInput) return;

    const titulo = tituloInput.value;
    const fecha = fechaInput.value;
    const puntaje_maximo = parseInt(puntajeInput.value);
    const comentario = comentarioInput?.value || '';

    if (!titulo.trim() || !fecha || !puntaje_maximo) {
      toast({
        title: "Error",
        description: "Completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleCreateEvaluacion({
      titulo,
      fecha,
      puntaje_maximo,
      comentario
    });

    if (success) {
      setShowCreateEvaluacion(false);
      // Limpiar formulario
      tituloInput.value = '';
      fechaInput.value = '';
      puntajeInput.value = '';
      if (comentarioInput) comentarioInput.value = '';
    }
  };

  // Estados para materiales
  const [materiales, setMateriales] = useState<any[]>([]);
  const [loadingMateriales, setLoadingMateriales] = useState(true);

  // Estados para comunicados
  const [comunicados, setComunicados] = useState<any[]>([]);
  const [loadingComunicados, setLoadingComunicados] = useState(true);

  // Estados para evaluaciones y notas
  const [evaluaciones, setEvaluaciones] = useState<any[]>([]);
  const [loadingEvaluaciones, setLoadingEvaluaciones] = useState(true);

  // Estados para tareas
  const [tareas, setTareas] = useState<any[]>([]);
  const [loadingTareas, setLoadingTareas] = useState(true);

  // Estados para entregas
  const [entregas, setEntregas] = useState<any[]>([]);
  const [loadingEntregas, setLoadingEntregas] = useState(true);

  // Funciones para entregas
  const fetchEntregas = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('entregas')
        .select('*')
        .eq('curso_id', cursoId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setEntregas(data || []);
    } catch (error) {
      console.error('Error fetching entregas:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las entregas.",
        variant: "destructive",
      });
    } finally {
      setLoadingEntregas(false);
    }
  };

  const handleUpdateEntrega = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('entregas')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Entrega actualizada correctamente.",
      });

      fetchEntregas();
      return true;
    } catch (error) {
      console.error('Error updating entrega:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la entrega.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Funciones para tareas
  const fetchTareas = async () => {
    if (!cursoId) return;

    try {
      const { data, error } = await supabase
        .from('tareas')
        .select('*')
        .eq('curso_id', cursoId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTareas(data || []);
    } catch (error) {
      console.error('Error fetching tareas:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las tareas.",
        variant: "destructive",
      });
    } finally {
      setLoadingTareas(false);
    }
  };

  const handleCreateTarea = async (tareaData: any) => {
    if (!cursoId || !user) return;

    try {
      const { data, error } = await supabase
        .from('tareas')
        .insert([{
          curso_id: cursoId,
          titulo: tareaData.titulo,
          descripcion: tareaData.descripcion || '',
          fecha_limite: tareaData.fecha_limite,
          puntaje_maximo: tareaData.puntaje_maximo,
          creado_por: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Tarea creada correctamente.",
      });

      fetchTareas();
      return true;
    } catch (error) {
      console.error('Error creating tarea:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la tarea.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleUpdateTarea = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('tareas')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Tarea actualizada correctamente.",
      });

      fetchTareas();
      return true;
    } catch (error) {
      console.error('Error updating tarea:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la tarea.",
        variant: "destructive",
      });
      return false;
    }
  };

  const handleDeleteTarea = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tareas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Éxito",
        description: "Tarea eliminada correctamente.",
      });

      fetchTareas();
      return true;
    } catch (error) {
      console.error('Error deleting tarea:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar la tarea.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Función para manejar el envío del formulario de creación de tarea
  const handleSubmitCreateTarea = async () => {
    const tituloInput = document.getElementById('tituloTarea') as HTMLInputElement;
    const descripcionInput = document.getElementById('descripcionTarea') as HTMLTextAreaElement;
    const fechaLimiteInput = document.getElementById('fechaLimite') as HTMLInputElement;
    const puntajeInput = document.getElementById('puntaje') as HTMLInputElement;

    if (!tituloInput || !descripcionInput || !fechaLimiteInput || !puntajeInput) return;

    const titulo = tituloInput.value;
    const descripcion = descripcionInput.value;
    const fecha_limite = fechaLimiteInput.value;
    const puntaje_maximo = parseInt(puntajeInput.value);

    if (!titulo.trim() || !descripcion.trim() || !fecha_limite || !puntaje_maximo) {
      toast({
        title: "Error",
        description: "Completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const success = await handleCreateTarea({
      titulo,
      descripcion,
      fecha_limite,
      puntaje_maximo
    });

    if (success) {
      setShowCreateTarea(false);
      // Limpiar formulario
      tituloInput.value = '';
      descripcionInput.value = '';
      fechaLimiteInput.value = '';
      puntajeInput.value = '';
    }
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "entregado":
        return <Badge className="bg-primary text-primary-foreground">Entregado</Badge>;
      case "revision":
        return <Badge className="bg-warning text-warning-foreground">En revisión</Badge>;
      case "pendiente":
        return <Badge variant="destructive">Pendiente</Badge>;
      case "calificado":
        return <Badge className="bg-success text-success-foreground">Calificado</Badge>;
      default:
        return <Badge variant="secondary">{estado}</Badge>;
    }
  };

  const exportarCSV = () => {
    // Lógica para exportar a CSV
    console.log("Exportando entregas a CSV...");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-background rounded-lg p-6 shadow-soft">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📚</span>
            </div>
            <h3 className="font-heading font-medium text-lg text-foreground mb-2">
              Cargando curso...
            </h3>
          </div>
        </div>
      </div>
    );
  }

  if (!curso) {
    return (
      <div className="space-y-6">
        <div className="bg-background rounded-lg p-6 shadow-soft">
          <div className="text-center py-12">
            <h3 className="font-heading font-medium text-lg text-foreground mb-2">
              Curso no encontrado
            </h3>
            <p className="font-body text-muted-foreground">
              El curso solicitado no existe o no tienes acceso a él.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header del curso */}
      <div className="bg-background rounded-lg p-6 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
              Gestión de {curso.nombre}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <span className="font-body">{curso.docente}</span>
              <span className="font-body">•</span>
              <span className="font-body">{curso.grado} {curso.seccion}</span>
              <span className="font-body">•</span>
              <span className="font-body">{curso.estudiantes} estudiantes</span>
            </div>
          </div>

          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Configuración del curso
          </Button>
        </div>
      </div>

      {/* Tabs de gestión */}
      <Tabs defaultValue="semanas" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-6">
          <TabsTrigger value="semanas" className="font-body">Semanas</TabsTrigger>
          <TabsTrigger value="materiales" className="font-body">Materiales</TabsTrigger>
          <TabsTrigger value="comunicados" className="font-body">Comunicados</TabsTrigger>
          <TabsTrigger value="notas" className="font-body">Notas</TabsTrigger>
          <TabsTrigger value="tareas" className="font-body">Tareas</TabsTrigger>
          <TabsTrigger value="entregas" className="font-body">Entregas</TabsTrigger>
        </TabsList>

        {/* Tab: Gestión de Semanas */}
        <TabsContent value="semanas" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-heading font-medium text-xl text-foreground">
                Gestionar semanas del curso
              </h2>
              <p className="font-body text-sm text-muted-foreground mt-1">
                Arrastra las semanas para reordenar el contenido del curso
              </p>
            </div>
            <Dialog open={showCreateSemana} onOpenChange={setShowCreateSemana}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva semana
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nueva semana</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="numeroSemana" className="font-body font-medium">Número de semana</Label>
                    <Input id="numeroSemana" type="number" placeholder="4" className="font-body" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tituloSemana" className="font-body font-medium">Título</Label>
                    <Input id="tituloSemana" placeholder="Sistemas de ecuaciones" className="font-body" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcionSemana" className="font-body font-medium">Descripción</Label>
                    <Textarea id="descripcionSemana" className="font-body" placeholder="Descripción de la semana..." />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateSemana(false)}>Cancelar</Button>
                    <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitCreateSemana}>Crear</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Modal Editar Semana */}
            <Dialog open={showEditSemana} onOpenChange={setShowEditSemana}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Editar semana</DialogTitle>
                </DialogHeader>
                {editingSemana && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="editTituloSemana" className="font-body font-medium">Título</Label>
                      <Input
                        id="editTituloSemana"
                        defaultValue={editingSemana.titulo}
                        className="font-body"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="editDescripcionSemana" className="font-body font-medium">Descripción</Label>
                      <Textarea
                        id="editDescripcionSemana"
                        defaultValue={editingSemana.descripcion}
                        className="font-body"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="editPublicadoSemana"
                        defaultChecked={editingSemana.publicado}
                        className="rounded"
                      />
                      <Label htmlFor="editPublicadoSemana" className="font-body text-sm">Publicado</Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowEditSemana(false)}>Cancelar</Button>
                      <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitEditSemana}>Guardar</Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>

<DndContext
  sensors={sensors}
  collisionDetection={closestCenter}
  onDragEnd={handleDragEnd}
>
  <SortableContext items={semanas.map(s => s.id)} strategy={verticalListSortingStrategy}>
    <div className="space-y-4">
      {loadingSemanas ? (
        <div className="text-center py-8">
          <p className="font-body text-muted-foreground">Cargando semanas...</p>
        </div>
      ) : semanas.length === 0 ? (
        <div className="text-center py-8">
          <p className="font-body text-muted-foreground">No hay semanas creadas aún.</p>
        </div>
      ) : (
        semanas.map((semana) => (
          <SortableItem key={semana.id} id={semana.id}>
            <Card className="cursor-move hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary-light rounded-full cursor-grab active:cursor-grabbing">
                    <GripVertical className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-body font-medium text-foreground">
                        Semana {semana.indice}
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        {semana.indice}
                      </Badge>
                    </div>
                    <p className="font-body font-medium text-foreground mt-1">{semana.titulo}</p>
                    <p className="font-body text-sm text-muted-foreground">{semana.descripcion}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => openEditSemana(semana)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => confirmDeleteSemana(semana)}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          </SortableItem>
        ))
      )} {/* 👈 Faltaba este ')}' para cerrar el ternary y la expresión */}
    </div>
  </SortableContext>
</DndContext>

        </TabsContent>

        {/* Tab: Gestión de Materiales */}
        <TabsContent value="materiales" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Gestionar materiales
            </h2>
            <Dialog open={showCreateMaterial} onOpenChange={setShowCreateMaterial}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo material
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nuevo material</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tipoMaterial" className="font-body font-medium">Tipo de material</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PDF">📄 Documento PDF</SelectItem>
                        <SelectItem value="Video">🎥 Video (YouTube/Vimeo)</SelectItem>
                        <SelectItem value="Enlace">🔗 Enlace web</SelectItem>
                        <SelectItem value="Imagen">🖼️ Imagen</SelectItem>
                        <SelectItem value="Presentación">📊 Presentación</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tituloMaterial" className="font-body font-medium">Título</Label>
                    <Input id="tituloMaterial" placeholder="Nombre del material" className="font-body" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="urlMaterial" className="font-body font-medium">URL o archivo</Label>
                    <Input id="urlMaterial" placeholder="https://... o subir archivo" className="font-body" />
                    <p className="font-body text-xs text-muted-foreground">
                      Para archivos locales, use el botón de subida. Para enlaces externos, pegue la URL.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="semanaMaterial" className="font-body font-medium">Semana</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona la semana" />
                      </SelectTrigger>
                      <SelectContent>
                        {semanas.map((semana) => (
                          <SelectItem key={semana.id} value={semana.id}>
                            Semana {semana.indice}: {semana.titulo}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="recienteMaterial" className="rounded" />
                    <Label htmlFor="recienteMaterial" className="font-body text-sm">Marcar como reciente</Label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateMaterial(false)}>Cancelar</Button>
                    <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitCreateMaterial}>
                      <Upload className="h-4 w-4 mr-2" />
                      Crear material
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-3">
            {loadingMateriales ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">Cargando materiales...</p>
              </div>
            ) : materiales.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">No hay materiales creados aún.</p>
              </div>
            ) : (
              materiales.map((material) => {
                const getIcon = (tipo: string) => {
                  switch (tipo) {
                    case 'PDF': return '📄';
                    case 'Video': return '🎥';
                    case 'Enlace': return '🔗';
                    case 'Imagen': return '🖼️';
                    default: return '📄';
                  }
                };

                return (
                  <Card key={material.id} className={material.reciente ? 'ring-2 ring-primary-light' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getIcon(material.tipo)}</span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-body font-medium text-foreground">{material.titulo}</p>
                              {material.reciente && (
                                <Badge className="bg-accent text-accent-foreground text-xs">Nuevo</Badge>
                              )}
                            </div>
                            <p className="font-body text-sm text-muted-foreground">
                              {material.tipo} • Semana {material.semana_id} • Subido: {new Date(material.created_at).toLocaleDateString('es-PE')}
                            </p>
                            {material.tipo === 'Enlace' && (
                              <p className="font-body text-xs text-primary truncate max-w-xs">{material.url}</p>
                            )}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver material
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateMaterial(material.id, { reciente: !material.reciente })}>
                              {material.reciente ? (
                                <>
                                  <Pin className="h-4 w-4 mr-2" />
                                  Quitar "Nuevo"
                                </>
                              ) : (
                                <>
                                  <Pin className="h-4 w-4 mr-2" />
                                  Marcar como nuevo
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteMaterial(material.id)}>
                              <Trash2 className="h-4 w-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* Tab: Gestión de Comunicados */}
        <TabsContent value="comunicados" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Gestionar comunicados
            </h2>
            <Dialog open={showCreateComunicado} onOpenChange={setShowCreateComunicado}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo comunicado
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nuevo comunicado</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tituloComunicado" className="font-body font-medium">Título</Label>
                    <Input id="tituloComunicado" placeholder="Título del comunicado" className="font-body" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contenidoComunicado" className="font-body font-medium">Contenido</Label>
                    <Textarea
                      id="contenidoComunicado"
                      placeholder="Escribe el mensaje del comunicado..."
                      className="font-body min-h-24"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adjuntoComunicado" className="font-body font-medium">Adjunto (opcional)</Label>
                    <Input
                      id="adjuntoComunicado"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="font-body"
                    />
                    <p className="font-body text-xs text-muted-foreground">
                      Formatos permitidos: PDF, DOC, DOCX. Tamaño máximo: 5MB
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="fijarComunicado" className="rounded" />
                    <Label htmlFor="fijarComunicado" className="font-body text-sm">Fijar en el resumen del curso</Label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateComunicado(false)}>Cancelar</Button>
                    <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitCreateComunicado}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Publicar comunicado
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-3">
            {loadingComunicados ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">Cargando comunicados...</p>
              </div>
            ) : comunicados.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">No hay comunicados creados aún.</p>
              </div>
            ) : (
              comunicados.map((comunicado) => (
                <Card key={comunicado.id} className={comunicado.fijado ? 'ring-2 ring-accent-light' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-body font-medium text-foreground">{comunicado.titulo}</h3>
                          {comunicado.fijado && (
                            <Badge className="bg-accent text-accent-foreground text-xs">
                              <Pin className="h-3 w-3 mr-1" />
                              Fijado
                            </Badge>
                          )}
                        </div>
                        <p className="font-body text-muted-foreground mb-2">{comunicado.contenido}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="font-body">
                            📅 {new Date(comunicado.created_at).toLocaleDateString('es-PE')}
                          </span>
                          {comunicado.adjunto && (
                            <span className="font-body">📎 Adjunto disponible</span>
                          )}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver comunicado
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateComunicado(comunicado.id, { fijado: !comunicado.fijado })}>
                            {comunicado.fijado ? (
                              <>
                                <Pin className="h-4 w-4 mr-2" />
                                Quitar fijado
                              </>
                            ) : (
                              <>
                                <Pin className="h-4 w-4 mr-2" />
                                Fijar comunicado
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteComunicado(comunicado.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Tab: Gestión de Notas */}
        <TabsContent value="notas" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Gestionar evaluaciones y notas
            </h2>
            <Dialog open={showCreateEvaluacion} onOpenChange={setShowCreateEvaluacion}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva evaluación
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nueva evaluación</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tituloEvaluacion" className="font-body font-medium">Título de la evaluación</Label>
                    <Input id="tituloEvaluacion" placeholder="Ej: Examen Parcial - Unidad 1" className="font-body" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaEvaluacion" className="font-body font-medium">Fecha</Label>
                      <Input id="fechaEvaluacion" type="date" className="font-body" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="puntajeEvaluacion" className="font-body font-medium">Puntaje máximo</Label>
                      <Input id="puntajeEvaluacion" type="number" placeholder="20" className="font-body" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="comentarioEvaluacion" className="font-body font-medium">Comentario (opcional)</Label>
                    <Textarea
                      id="comentarioEvaluacion"
                      placeholder="Instrucciones adicionales..."
                      className="font-body"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateEvaluacion(false)}>Cancelar</Button>
                    <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitCreateEvaluacion}>
                      Crear evaluación
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {loadingEvaluaciones ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">Cargando evaluaciones...</p>
              </div>
            ) : evaluaciones.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">No hay evaluaciones creadas aún.</p>
              </div>
            ) : (
              evaluaciones.map((evaluacion) => (
                <Card key={evaluacion.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-body font-medium text-foreground">{evaluacion.titulo}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="font-body">
                            📅 {new Date(evaluacion.fecha).toLocaleDateString('es-PE')}
                          </span>
                          <span className="font-body">
                            🎯 Puntaje máximo: {evaluacion.puntaje_maximo}
                          </span>
                          <Badge
                            variant={evaluacion.estado === 'publicada' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {evaluacion.estado === 'publicada' ? 'Publicada' : 'Borrador'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-2" />
                          Importar CSV
                        </Button>
                        {evaluacion.estado === 'borrador' ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button className="bg-success hover:bg-success text-success-foreground" onClick={() => handleUpdateEvaluacion(evaluacion.id, { estado: 'publicada' })}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Publicar notas
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-heading">Confirmar publicación</AlertDialogTitle>
                                <AlertDialogDescription className="font-body">
                                  ¿Estás seguro de publicar las notas de "{evaluacion.titulo}"?
                                  Una vez publicadas, serán visibles para los estudiantes y padres.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction className="bg-success hover:bg-success">
                                  Publicar notas
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : (
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Exportar CSV
                          </Button>
                        )}
                      </div>
                    </div>

                    {evaluacion.notas && evaluacion.notas.length > 0 && (
                      <div className="border rounded-lg p-3 bg-background-soft">
                        <p className="font-body text-sm text-muted-foreground mb-2">
                          {evaluacion.notas.length} estudiantes calificados
                        </p>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {evaluacion.notas.slice(0, 3).map((nota, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <span className="font-body">{nota.estudiante}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-body font-medium text-success">{nota.nota} pts</span>
                                <span className="font-body text-xs text-muted-foreground">•</span>
                                <span className="font-body text-xs text-muted-foreground truncate max-w-32">
                                  {nota.feedback}
                                </span>
                              </div>
                            </div>
                          ))}
                          {evaluacion.notas.length > 3 && (
                            <p className="font-body text-xs text-muted-foreground text-center">
                              ... y {evaluacion.notas.length - 3} estudiantes más
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Tab: Gestión de Tareas */}
        <TabsContent value="tareas" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-medium text-xl text-foreground">
              Gestionar tareas
            </h2>
            <Dialog open={showCreateTarea} onOpenChange={setShowCreateTarea}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva tarea
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-heading font-medium">Crear nueva tarea</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tituloTarea" className="font-body font-medium">Título</Label>
                    <Input id="tituloTarea" placeholder="Nombre de la tarea" className="font-body" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcionTarea" className="font-body font-medium">Descripción</Label>
                    <Textarea id="descripcionTarea" className="font-body" placeholder="Instrucciones de la tarea..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaLimite" className="font-body font-medium">Fecha límite</Label>
                      <Input id="fechaLimite" type="date" className="font-body" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="puntaje" className="font-body font-medium">Puntaje máximo</Label>
                      <Input id="puntaje" type="number" placeholder="20" className="font-body" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateTarea(false)}>Cancelar</Button>
                    <Button className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={handleSubmitCreateTarea}>Crear</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-3">
            {loadingTareas ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">Cargando tareas...</p>
              </div>
            ) : tareas.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">No hay tareas creadas aún.</p>
              </div>
            ) : (
              tareas.map((tarea) => (
                <Card key={tarea.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-body font-medium text-foreground">{tarea.titulo}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="font-body">Vence: {new Date(tarea.fecha_limite).toLocaleDateString('es-PE')}</span>
                          <span className="font-body">Puntaje máximo: {tarea.puntaje_maximo}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver entregas
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteTarea(tarea.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Tab: Bandeja de Notas Avanzada */}
        <TabsContent value="entregas" className="space-y-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h2 className="font-heading font-medium text-xl text-foreground">
                Bandeja de entregas
              </h2>
              <p className="font-body text-sm text-muted-foreground mt-1">
                Gestiona las entregas de tareas de los estudiantes
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={filtroEstado} onValueChange={setFiltroEstado}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="pendiente">Pendiente</SelectItem>
                  <SelectItem value="entregado">Entregado</SelectItem>
                  <SelectItem value="revision">En revisión</SelectItem>
                  <SelectItem value="calificado">Calificado</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={exportarCSV}>
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {loadingEntregas ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">Cargando entregas...</p>
              </div>
            ) : entregas.length === 0 ? (
              <div className="text-center py-8">
                <p className="font-body text-muted-foreground">No hay entregas registradas aún.</p>
              </div>
            ) : (
              entregas
                .filter(entrega => filtroEstado === "todos" || entrega.estado === filtroEstado)
                .map((entrega) => (
                  <Card key={entrega.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-body font-medium text-foreground">{entrega.estudiante}</p>
                              <p className="font-body text-sm text-muted-foreground">Tarea: {entrega.titulo}</p>
                            </div>
                            <div className="text-sm">
                              {entrega.fecha_entrega && (
                                <p className="font-body text-muted-foreground">
                                  Entregado: {new Date(entrega.fecha_entrega).toLocaleDateString('es-PE')}
                                </p>
                              )}
                              {entrega.nota !== null && (
                                <p className="font-body font-medium text-success">Nota: {entrega.nota} pts</p>
                              )}
                            </div>
                            <div>
                              {getEstadoBadge(entrega.estado)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {entrega.archivo && (
                            <Button variant="outline" size="sm">
                              <Download className="h-4 w-4 mr-2" />
                              Descargar
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleUpdateEntrega(entrega.id, { estado: 'revision' })}>
                                <Eye className="h-4 w-4 mr-2" />
                                Ver detalles
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleUpdateEntrega(entrega.id, { estado: 'calificado' })}>
                                <Edit className="h-4 w-4 mr-2" />
                                Calificar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CursoGestion;