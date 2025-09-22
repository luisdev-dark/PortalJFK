import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Download, FileText, Users } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const cursosMock = ["Matemáticas - 4to A", "Historia del Perú - 4to A", "Química - 4to A", "Literatura - 4to A"];
const alumnosMock = ["Juan Pérez", "Luis Torres", "María López", "Carlos Ruiz"];

const AdminReportes = () => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState("");
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState("");

  const handleExportarNotasCurso = async (formato: "CSV" | "PDF") => {
    if (!cursoSeleccionado) {
      toast({
        title: "Error",
        description: "Selecciona un curso primero.",
        variant: "destructive",
      });
      return;
    }
    // Aquí iría la lógica real de exportación con Supabase
    toast({
      title: "Exportación iniciada",
      description: `Exportando notas de ${cursoSeleccionado} en formato ${formato}.`,
    });
  };

  const handleExportarBoletaAlumno = async () => {
    if (!alumnoSeleccionado) {
      toast({
        title: "Error",
        description: "Selecciona un alumno primero.",
        variant: "destructive",
      });
      return;
    }
    // Aquí iría la lógica real de exportación con Supabase
    toast({
      title: "Exportación iniciada",
      description: `Exportando boleta de ${alumnoSeleccionado} en formato PDF.`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Reportes
          </h1>
          <p className="font-body text-muted-foreground">
            Exporta reportes de notas y boletas en diferentes formatos
          </p>
        </div>
      </div>

      {/* Reporte Notas por Curso */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Notas por Curso
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="curso">Seleccionar curso</Label>
            <Select value={cursoSeleccionado} onValueChange={setCursoSeleccionado}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar curso" />
              </SelectTrigger>
              <SelectContent>
                {cursosMock.map((curso) => (
                  <SelectItem key={curso} value={curso}>{curso}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleExportarNotasCurso("CSV")} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
            <Button onClick={() => handleExportarNotasCurso("PDF")}>
              <Download className="h-4 w-4 mr-2" />
              Exportar PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reporte Boleta por Alumno */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Boleta por Alumno
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="alumno">Seleccionar alumno</Label>
            <Select value={alumnoSeleccionado} onValueChange={setAlumnoSeleccionado}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar alumno" />
              </SelectTrigger>
              <SelectContent>
                {alumnosMock.map((alumno) => (
                  <SelectItem key={alumno} value={alumno}>{alumno}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleExportarBoletaAlumno}>
            <Download className="h-4 w-4 mr-2" />
            Descargar Boleta PDF
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminReportes;