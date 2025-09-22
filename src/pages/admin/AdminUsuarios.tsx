import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus } from "lucide-react";
import { supabase, Usuario, UserRole } from "@/lib/supabase";
import { toast } from "@/hooks/use-toast";

const AdminUsuarios = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [userForm, setUserForm] = useState({
    id: "",
    nombres: "",
    apellidos: "",
    correo_institucional: "",
    telefono: "",
    rol: "alumno" as UserRole,
    foto_url: ""
  });

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsuarios(data || []);
    } catch (error) {
      console.error('Error fetching usuarios:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los usuarios.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const usuariosFiltrados = usuarios.filter((usuario) =>
    `${usuario.nombres} ${usuario.apellidos}`.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.correo_institucional.toLowerCase().includes(busqueda.toLowerCase())
  );

  const cambiarRol = async (id: string, nuevoRol: UserRole) => {
    try {
      const { error } = await supabase
        .from('usuarios')
        .update({ rol: nuevoRol })
        .eq('id', id);

      if (error) throw error;

      setUsuarios(usuarios.map(u => u.id === id ? { ...u, rol: nuevoRol } : u));
      toast({
        title: "Éxito",
        description: "Rol actualizado correctamente.",
      });
    } catch (error) {
      console.error('Error updating rol:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el rol.",
        variant: "destructive",
      });
    }
  };

  const resetUserForm = () => {
    setUserForm({
      id: "",
      nombres: "",
      apellidos: "",
      correo_institucional: "",
      telefono: "",
      rol: "alumno",
      foto_url: ""
    });
  };

  const handleCreateUser = async () => {
    try {
      // Validaciones básicas
      if (!userForm.id.trim() || !userForm.nombres.trim() || !userForm.apellidos.trim() || !userForm.correo_institucional.trim()) {
        toast({
          title: "Error",
          description: "Todos los campos son obligatorios.",
          variant: "destructive",
        });
        return;
      }

      // Preparar datos del usuario (solo campos que existen en la tabla)
      const userData = {
        id: userForm.id.trim(),
        nombres: userForm.nombres.trim(),
        apellidos: userForm.apellidos.trim(),
        correo_institucional: userForm.correo_institucional.trim(),
        telefono: userForm.telefono.trim() || null,
        rol: userForm.rol,
        foto_url: userForm.foto_url.trim() || null
      };

      const { data, error } = await supabase
        .from('usuarios')
        .insert([userData])
        .select();

      if (error) throw error;

      toast({
        title: "Éxito",
        description: `Usuario ${userForm.rol} creado correctamente.`,
      });

      setShowCreateUser(false);
      resetUserForm();
      fetchUsuarios();
    } catch (error: any) {
      console.error('Error creating user:', error);
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el usuario.",
        variant: "destructive",
      });
    }
  };

  const getRolBadge = (rol: UserRole) => {
    const variants = {
      alumno: "default",
      docente: "secondary",
      padre: "outline",
      admin: "destructive"
    } as const;
    return <Badge variant={variants[rol]}>{rol}</Badge>;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Administración de Usuarios
          </h1>
          <p className="font-body text-muted-foreground">
            Gestiona usuarios, roles y estados de activación
          </p>
        </div>
        <Dialog open={showCreateUser} onOpenChange={setShowCreateUser}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo usuario
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading font-medium">Crear nuevo usuario</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Información básica */}
              <div className="space-y-4">
                <h3 className="font-body font-medium text-foreground">Información básica</h3>
                <div className="space-y-2">
                  <Label htmlFor="id" className="font-body font-medium">ID de usuario (de Supabase Auth) *</Label>
                  <Input
                    id="id"
                    value={userForm.id}
                    onChange={(e) => setUserForm({...userForm, id: e.target.value})}
                    placeholder="uuid-del-usuario"
                    className="font-body"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombres" className="font-body font-medium">Nombres *</Label>
                    <Input
                      id="nombres"
                      value={userForm.nombres}
                      onChange={(e) => setUserForm({...userForm, nombres: e.target.value})}
                      placeholder="Juan Carlos"
                      className="font-body"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apellidos" className="font-body font-medium">Apellidos *</Label>
                    <Input
                      id="apellidos"
                      value={userForm.apellidos}
                      onChange={(e) => setUserForm({...userForm, apellidos: e.target.value})}
                      placeholder="Pérez García"
                      className="font-body"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="correo" className="font-body font-medium">Correo institucional *</Label>
                    <Input
                      id="correo"
                      type="email"
                      value={userForm.correo_institucional}
                      onChange={(e) => setUserForm({...userForm, correo_institucional: e.target.value})}
                      placeholder="usuario@jfk.edu.pe"
                      className="font-body"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telefono" className="font-body font-medium">Teléfono</Label>
                    <Input
                      id="telefono"
                      value={userForm.telefono}
                      onChange={(e) => setUserForm({...userForm, telefono: e.target.value})}
                      placeholder="+51 987 654 321"
                      className="font-body"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="foto_url" className="font-body font-medium">URL de foto de perfil</Label>
                  <Input
                    id="foto_url"
                    value={userForm.foto_url}
                    onChange={(e) => setUserForm({...userForm, foto_url: e.target.value})}
                    placeholder="https://ejemplo.com/foto.jpg"
                    className="font-body"
                  />
                </div>
              </div>

              {/* Rol del usuario */}
              <div className="space-y-4">
                <h3 className="font-body font-medium text-foreground">Rol del usuario</h3>
                <div className="space-y-2">
                  <Label htmlFor="rol" className="font-body font-medium">Tipo de usuario *</Label>
                  <Select value={userForm.rol} onValueChange={(value: UserRole) => setUserForm({...userForm, rol: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar rol" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="alumno">👨‍🎓 Alumno</SelectItem>
                      <SelectItem value="docente">👨‍🏫 Docente</SelectItem>
                      <SelectItem value="padre">👨‍👩‍👧‍👦 Padre/Madre</SelectItem>
                      <SelectItem value="admin">⚙️ Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => {setShowCreateUser(false); resetUserForm();}}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateUser} className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Crear usuario
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Búsqueda */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por nombre o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Fecha Registro</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  Cargando usuarios...
                </TableCell>
              </TableRow>
            ) : usuariosFiltrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  No se encontraron usuarios.
                </TableCell>
              </TableRow>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <TableRow key={usuario.id}>
                  <TableCell className="font-medium">
                    {usuario.nombres} {usuario.apellidos}
                  </TableCell>
                  <TableCell>{usuario.correo_institucional}</TableCell>
                  <TableCell>
                    <Select
                      value={usuario.rol}
                      onValueChange={(value: UserRole) => cambiarRol(usuario.id, value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alumno">Alumno</SelectItem>
                        <SelectItem value="docente">Docente</SelectItem>
                        <SelectItem value="padre">Padre</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {new Date(usuario.created_at).toLocaleDateString('es-ES')}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {usuariosFiltrados.length === 0 && (
        <div className="text-center py-12">
          <p className="font-body text-muted-foreground">No se encontraron usuarios.</p>
        </div>
      )}
    </div>
  );
};

export default AdminUsuarios;