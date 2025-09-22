import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, FileText, Clock, User, Calendar } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const CursoNotas = () => {
  const { cursoId } = useParams();
  const { user } = useAuth();

  // Mock data para el curso
  const curso = {
    id: cursoId,
    nombre: "Matemáticas",
    docente: "Prof. María García",
    seccion: "4to A",
    periodo: "2024-I"
  };

  // Mock data para evaluaciones publicadas
  const evaluacionesPublicadas = [
    {
      id: "e1",
      titulo: "Examen Parcial - Ecuaciones",
      fecha: "2024-01-25",
      puntajeMaximo: 20,
      comentario: "Evaluación de conceptos aprendidos en las semanas 1-3",
      publicadoPor: "Prof. María García",
      fechaPublicacion: "2024-01-26T10:30:00",
      ultimaActualizacion: "2024-01-27T14:15:00",
      actualizadoPor: "Prof. María García",
      notas: [
        { estudiante: "Ana Martínez", nota: 18, comentario: "Excelente trabajo" },
        { estudiante: "Carlos Rodríguez", nota: 16, comentario: "Buen desarrollo" },
        { estudiante: "Luis Torres", nota: 15, comentario: "Aprobado" },
        { estudiante: "María García", nota: 19, comentario: "Sobresaliente" },
        { estudiante: "Pedro Sánchez", nota: 14, comentario: "Necesita reforzar conceptos básicos" }
      ]
    },
    {
      id: "e2",
      titulo: "Tarea - Ecuaciones Lineales",
      fecha: "2024-01-20",
      puntajeMaximo: 10,
      comentario: "Ejercicios prácticos de la semana 2",
      publicadoPor: "Prof. María García",
      fechaPublicacion: "2024-01-22T09:00:00",
      ultimaActualizacion: null,
      actualizadoPor: null,
      notas: [
        { estudiante: "Ana Martínez", nota: 9, comentario: "Muy bien resuelto" },
        { estudiante: "Carlos Rodríguez", nota: 8, comentario: "Correcto" },
        { estudiante: "Luis Torres", nota: 7, comentario: "Regular" },
        { estudiante: "María García", nota: 10, comentario: "Perfecto" },
        { estudiante: "Pedro Sánchez", nota: 6, comentario: "Requiere práctica adicional" }
      ]
    },
    {
      id: "e3",
      titulo: "Proyecto Final - Aplicaciones Matemáticas",
      fecha: "2024-01-30",
      puntajeMaximo: 25,
      comentario: "Proyecto integrador del curso",
      publicadoPor: "Prof. María García",
      fechaPublicacion: "2024-02-01T16:45:00",
      ultimaActualizacion: "2024-02-02T11:20:00",
      actualizadoPor: "Prof. María García",
      notas: [
        { estudiante: "Ana Martínez", nota: 23, comentario: "Excelente análisis y presentación" },
        { estudiante: "Carlos Rodríguez", nota: 21, comentario: "Buen trabajo general" },
        { estudiante: "Luis Torres", nota: 19, comentario: "Aprobado con correcciones" },
        { estudiante: "María García", nota: 25, comentario: "Trabajo excepcional" },
        { estudiante: "Pedro Sánchez", nota: 18, comentario: "Necesita mejorar organización" }
      ]
    }
  ];

  // Calcular estadísticas del estudiante actual
  const estudianteActual = user?.nombre || "Ana Martínez";
  const notasEstudiante = evaluacionesPublicadas.map(evaluacion => {
    const notaEstudiante = evaluacion.notas.find(n => n.estudiante === estudianteActual);
    return {
      evaluacion: evaluacion.titulo,
      nota: notaEstudiante?.nota || 0,
      maximo: evaluacion.puntajeMaximo,
      comentario: notaEstudiante?.comentario || "",
      fecha: evaluacion.fecha
    };
  });

  const promedio = notasEstudiante.reduce((acc, curr) => acc + curr.nota, 0) / notasEstudiante.length;
  const promedioMaximo = notasEstudiante.reduce((acc, curr) => acc + curr.maximo, 0) / notasEstudiante.length;
  const porcentaje = (promedio / promedioMaximo) * 100;

  // Función para generar PDF de la boleta
  const generarBoletaPDF = async () => {
    const element = document.getElementById('boleta-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      // Configurar PDF
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      // Agregar primera página
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Agregar páginas adicionales si es necesario
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Descargar PDF
      pdf.save(`boleta_${curso.nombre}_${estudianteActual.replace(' ', '_')}.pdf`);
    } catch (error) {
      console.error('Error generando PDF:', error);
    }
  };

  const formatFecha = (fechaString: string) => {
    return new Date(fechaString).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Notas - {curso.nombre}
          </h1>
          <p className="font-body text-muted-foreground">
            {curso.docente} • {curso.seccion} • {curso.periodo}
          </p>
        </div>

        <Button onClick={generarBoletaPDF} className="bg-primary hover:bg-primary-hover text-primary-foreground">
          <Download className="h-4 w-4 mr-2" />
          Descargar Boleta PDF
        </Button>
      </div>

      {/* Resumen del estudiante */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Resumen Académico - {estudianteActual}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">
                {promedio.toFixed(1)}
              </div>
              <p className="font-body text-sm text-muted-foreground">Promedio obtenido</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-success mb-1">
                {porcentaje.toFixed(1)}%
              </div>
              <p className="font-body text-sm text-muted-foreground">Porcentaje de rendimiento</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground mb-1">
                {notasEstudiante.length}
              </div>
              <p className="font-body text-sm text-muted-foreground">Evaluaciones completadas</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Evaluaciones publicadas */}
      <div className="space-y-6">
        <h2 className="font-heading font-medium text-2xl text-foreground">
          Evaluaciones Publicadas
        </h2>

        {evaluacionesPublicadas.map((evaluacion) => {
          const notaEstudiante = evaluacion.notas.find(n => n.estudiante === estudianteActual);

          return (
            <Card key={evaluacion.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="font-heading text-lg mb-2">
                      {evaluacion.titulo}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                      <span className="font-body flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Evaluación: {new Date(evaluacion.fecha).toLocaleDateString('es-PE')}
                      </span>
                      <span className="font-body flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        Puntaje máximo: {evaluacion.puntajeMaximo}
                      </span>
                      <span className="font-body flex items-center gap-1">
                        <User className="h-4 w-4" />
                        Publicado por: {evaluacion.publicadoPor}
                      </span>
                    </div>
                    {evaluacion.comentario && (
                      <p className="font-body text-muted-foreground mb-3">
                        {evaluacion.comentario}
                      </p>
                    )}
                  </div>

                  {/* Historial de publicación */}
                  <div className="text-right text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" />
                      <span className="font-body">Publicado: {formatFecha(evaluacion.fechaPublicacion)}</span>
                    </div>
                    {evaluacion.ultimaActualizacion && (
                      <div className="text-xs text-primary">
                        Actualizado el {formatFecha(evaluacion.ultimaActualizacion)} por {evaluacion.actualizadoPor}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {notaEstudiante ? (
                  <div className="bg-background-soft rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-body font-medium text-foreground">Tu calificación</h4>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-primary">
                          {notaEstudiante.nota}
                        </span>
                        <span className="font-body text-muted-foreground">
                          / {evaluacion.puntajeMaximo}
                        </span>
                        <Badge
                          variant={notaEstudiante.nota >= evaluacion.puntajeMaximo * 0.6 ? "default" : "destructive"}
                          className="text-xs"
                        >
                          {notaEstudiante.nota >= evaluacion.puntajeMaximo * 0.6 ? "Aprobado" : "Desaprobado"}
                        </Badge>
                      </div>
                    </div>

                    {notaEstudiante.comentario && (
                      <div className="bg-white rounded p-3 border-l-4 border-primary">
                        <p className="font-body text-sm italic">
                          "{notaEstudiante.comentario}"
                        </p>
                        <p className="font-body text-xs text-muted-foreground mt-1">
                          — {evaluacion.publicadoPor}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="font-body">No hay calificación registrada para esta evaluación</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Contenido oculto para generar PDF */}
      <div id="boleta-content" className="hidden">
        <div className="p-8 bg-white text-black" style={{ width: '210mm', minHeight: '297mm' }}>
          {/* Header de la boleta */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">Colegio John F. Kennedy</h1>
            <h2 className="text-xl mb-4">Boleta de Calificaciones</h2>
            <p className="text-sm">Chinchalda - Perú</p>
          </div>

          {/* Información del estudiante y curso */}
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <strong>Estudiante:</strong> {estudianteActual}
              </div>
              <div>
                <strong>Fecha de emisión:</strong> {new Date().toLocaleDateString('es-PE')}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <strong>Curso:</strong> {curso.nombre}
              </div>
              <div>
                <strong>Sección:</strong> {curso.seccion}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <strong>Docente:</strong> {curso.docente}
              </div>
              <div>
                <strong>Periodo:</strong> {curso.periodo}
              </div>
            </div>
          </div>

          {/* Tabla de calificaciones */}
          <table className="w-full border-collapse border border-gray-300 mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-left">Evaluación</th>
                <th className="border border-gray-300 p-2 text-center">Fecha</th>
                <th className="border border-gray-300 p-2 text-center">Nota</th>
                <th className="border border-gray-300 p-2 text-center">Máximo</th>
                <th className="border border-gray-300 p-2 text-center">%</th>
              </tr>
            </thead>
            <tbody>
              {notasEstudiante.map((nota, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">{nota.evaluacion}</td>
                  <td className="border border-gray-300 p-2 text-center">
                    {new Date(nota.fecha).toLocaleDateString('es-PE')}
                  </td>
                  <td className="border border-gray-300 p-2 text-center font-bold">{nota.nota}</td>
                  <td className="border border-gray-300 p-2 text-center">{nota.maximo}</td>
                  <td className="border border-gray-300 p-2 text-center">
                    {((nota.nota / nota.maximo) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-100 font-bold">
                <td className="border border-gray-300 p-2" colSpan={2}>PROMEDIO</td>
                <td className="border border-gray-300 p-2 text-center">{promedio.toFixed(1)}</td>
                <td className="border border-gray-300 p-2 text-center">{promedioMaximo.toFixed(1)}</td>
                <td className="border border-gray-300 p-2 text-center">{porcentaje.toFixed(1)}%</td>
              </tr>
            </tfoot>
          </table>

          {/* Comentarios adicionales */}
          <div className="mb-6">
            <h3 className="font-bold mb-2">Comentarios del Docente:</h3>
            {notasEstudiante.map((nota, index) => (
              nota.comentario && (
                <div key={index} className="mb-2">
                  <strong>{nota.evaluacion}:</strong> {nota.comentario}
                </div>
              )
            ))}
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-gray-600 mt-8">
            <p>Esta boleta es un documento oficial del Colegio John F. Kennedy</p>
            <p>Generada electrónicamente el {new Date().toLocaleString('es-PE')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CursoNotas;