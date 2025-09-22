import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Camera, Lock, Globe, Save, Moon, Sun, Type, Layout } from "lucide-react";
import { useState } from "react";
import { useAppearance } from "@/contexts/AppearanceContext";

const Perfil = () => {
  const { settings, updateSettings, toggleTheme } = useAppearance();
  const [usuario, setUsuario] = useState({
    nombre: "Ana Martínez",
    apellidos: "García López",
    email: "ana.martinez@jfk.edu.pe",
    telefono: "+51 987 654 321",
    direccion: "Av. Los Cedros 123, Chinchalda",
    fechaNacimiento: "2007-03-15",
    grado: "4to",
    seccion: "A",
    codigoEstudiant: "JFK2024001",
    avatar: "/avatars/ana.jpg",
    documento: "DNI: 12345678"
  });

  const [contrasenaActual, setContrasenaActual] = useState("");
  const [contrasenaNueva, setContrasenaNueva] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [politicaContrasenaPermitida, setPoliticaContrasenaPermitida] = useState(true);

  const handleGuardarPerfil = () => {
    // Aquí iría la lógica para guardar el perfil
    console.log("Guardando perfil...", usuario);
    setEditMode(false);
  };

  const handleCambiarContrasena = () => {
    // Aquí iría la lógica para cambiar contraseña
    if (contrasenaNueva === confirmarContrasena) {
      console.log("Cambiando contraseña...");
    } else {
      console.log("Las contraseñas no coinciden");
    }
  };

  const handleActualizarFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Aquí iría la lógica para actualizar la foto
    console.log("Actualizando foto...");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Mi perfil
          </h1>
          <p className="font-body text-muted-foreground">
            Gestiona tu información personal y configuración de cuenta
          </p>
        </div>
        <Button
          variant={editMode ? "outline" : "default"}
          onClick={() => editMode ? handleGuardarPerfil() : setEditMode(true)}
          className="bg-primary hover:bg-primary-hover text-primary-foreground"
        >
          {editMode ? (
            <>
              <Save className="h-4 w-4 mr-2" />
              Guardar cambios
            </>
          ) : (
            <>
              <User className="h-4 w-4 mr-2" />
              Editar perfil
            </>
          )}
        </Button>
      </div>

      <Tabs defaultValue="datos" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="datos" className="font-body">Datos personales</TabsTrigger>
          <TabsTrigger value="seguridad" className="font-body">Seguridad</TabsTrigger>
          <TabsTrigger value="preferencias" className="font-body">Preferencias</TabsTrigger>
          <TabsTrigger value="apariencia" className="font-body">Apariencia</TabsTrigger>
        </TabsList>

        {/* Tab: Datos personales */}
        <TabsContent value="datos" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Información personal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Foto de perfil */}
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={usuario.avatar} alt={usuario.nombre} />
                  <AvatarFallback className="bg-primary text-primary-foreground font-heading font-medium text-xl">
                    {(usuario.nombre + " " + usuario.apellidos).split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left">
                  <p className="font-body font-medium text-foreground mb-1">Foto de perfil</p>
                  <p className="font-body text-sm text-muted-foreground mb-3">
                    Formatos admitidos: JPG, PNG. Tamaño máximo: 2MB
                  </p>
                  <div className="relative">
                    <input
                      type="file"
                      id="foto-perfil"
                      className="hidden"
                      accept="image/*"
                      onChange={handleActualizarFoto}
                      disabled={!editMode}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!editMode}
                      onClick={() => document.getElementById('foto-perfil')?.click()}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Cambiar foto
                    </Button>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Datos básicos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nombre" className="font-body font-medium">Nombres</Label>
                  <Input
                    id="nombre"
                    value={usuario.nombre}
                    onChange={(e) => setUsuario({...usuario, nombre: e.target.value})}
                    className="font-body"
                    disabled={!editMode}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apellidos" className="font-body font-medium">Apellidos</Label>
                  <Input
                    id="apellidos"
                    value={usuario.apellidos}
                    onChange={(e) => setUsuario({...usuario, apellidos: e.target.value})}
                    className="font-body"
                    disabled={!editMode}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="documento" className="font-body font-medium">Documento de identidad</Label>
                  <Input
                    id="documento"
                    value={usuario.documento}
                    disabled
                    className="font-body bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-body font-medium">Correo electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    value={usuario.email}
                    disabled
                    className="font-body bg-muted"
                  />
                  <p className="font-body text-xs text-muted-foreground">
                    Para cambiar tu correo, contacta con Secretaría
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="telefono" className="font-body font-medium">Teléfono</Label>
                  <Input
                    id="telefono"
                    value={usuario.telefono}
                    onChange={(e) => setUsuario({...usuario, telefono: e.target.value})}
                    className="font-body"
                    disabled={!editMode}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fechaNacimiento" className="font-body font-medium">Fecha de nacimiento</Label>
                  <Input
                    id="fechaNacimiento"
                    type="date"
                    value={usuario.fechaNacimiento}
                    onChange={(e) => setUsuario({...usuario, fechaNacimiento: e.target.value})}
                    className="font-body"
                    disabled={!editMode}
                  />
                </div>
              </div>

              {/* Dirección */}
              <div className="space-y-2">
                <Label htmlFor="direccion" className="font-body font-medium">Dirección</Label>
                <Input
                  id="direccion"
                  value={usuario.direccion}
                  onChange={(e) => setUsuario({...usuario, direccion: e.target.value})}
                  className="font-body"
                  disabled={!editMode}
                />
              </div>

              {/* Información académica */}
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="grado" className="font-body font-medium">Grado</Label>
                  <Input
                    id="grado"
                    value={usuario.grado}
                    disabled
                    className="font-body bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seccion" className="font-body font-medium">Sección</Label>
                  <Input
                    id="seccion"
                    value={usuario.seccion}
                    disabled
                    className="font-body bg-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Seguridad */}
        <TabsContent value="seguridad" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                Cambiar contraseña
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {politicaContrasenaPermitida ? (
                <>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="contrasenaActual" className="font-body font-medium">Contraseña actual</Label>
                      <Input
                        id="contrasenaActual"
                        type="password"
                        value={contrasenaActual}
                        onChange={(e) => setContrasenaActual(e.target.value)}
                        className="font-body"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contrasenaNueva" className="font-body font-medium">Nueva contraseña</Label>
                      <Input
                        id="contrasenaNueva"
                        type="password"
                        value={contrasenaNueva}
                        onChange={(e) => setContrasenaNueva(e.target.value)}
                        className="font-body"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmarContrasena" className="font-body font-medium">Confirmar nueva contraseña</Label>
                      <Input
                        id="confirmarContrasena"
                        type="password"
                        value={confirmarContrasena}
                        onChange={(e) => setConfirmarContrasena(e.target.value)}
                        className="font-body"
                      />
                    </div>
                  </div>

                  <div className="bg-background-soft rounded-lg p-4">
                    <h4 className="font-body font-medium text-foreground mb-2">Requisitos de contraseña:</h4>
                    <ul className="font-body text-sm text-muted-foreground space-y-1">
                      <li>• Mínimo 8 caracteres</li>
                      <li>• Al menos una letra mayúscula</li>
                      <li>• Al menos una letra minúscula</li>
                      <li>• Al menos un número</li>
                      <li>• Al menos un carácter especial</li>
                    </ul>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleCambiarContrasena} className="bg-primary hover:bg-primary-hover text-primary-foreground">
                      <Lock className="h-4 w-4 mr-2" />
                      Cambiar contraseña
                    </Button>
                  </div>
                </>
              ) : (
                <div className="bg-background-soft rounded-lg p-6 text-center">
                  <Lock className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="font-heading font-medium text-lg text-foreground mb-2">
                    Cambio de contraseña no disponible
                  </h3>
                  <p className="font-body text-muted-foreground mb-4">
                    Según la política institucional, los cambios de contraseña deben ser solicitados
                    directamente al departamento de sistemas.
                  </p>
                  <div className="bg-white rounded-lg p-4 max-w-md mx-auto">
                    <h4 className="font-body font-medium text-foreground mb-2">Contacto con sistemas:</h4>
                    <p className="font-body text-sm text-muted-foreground">
                      <strong>Correo:</strong> sistemas@jfk.edu.pe<br />
                      <strong>Teléfono:</strong> +51 1 234-5678 ext. 123<br />
                      <strong>Horario:</strong> Lunes a Viernes, 8:00 AM - 4:00 PM
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Preferencias */}
        <TabsContent value="preferencias" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Configuración general
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-body font-medium">Idioma</Label>
                  <Select defaultValue="es" disabled>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">Español (Perú)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="font-body text-xs text-muted-foreground">
                    Próximamente estará disponible en más idiomas
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="font-body font-medium">Zona horaria</Label>
                  <Select defaultValue="lima">
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lima">Lima, Perú (UTC-5)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="font-body font-medium">Formato de fecha</Label>
                  <Select defaultValue="dd/mm/yyyy">
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar preferencias
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Apariencia */}
        <TabsContent value="apariencia" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading font-medium text-xl flex items-center gap-2">
                <Layout className="h-5 w-5 text-primary" />
                Configuración de apariencia
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Tema */}
              <div className="space-y-4">
                <h3 className="font-body font-medium text-foreground flex items-center gap-2">
                  <Sun className="h-4 w-4" />
                  Tema
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.theme === 'light'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ theme: 'light' })}
                  >
                    <div className="flex items-center gap-3">
                      <Sun className="h-5 w-5 text-yellow-500" />
                      <div>
                        <p className="font-body font-medium text-foreground">Claro</p>
                        <p className="font-body text-sm text-muted-foreground">Tema predeterminado</p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.theme === 'dark'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ theme: 'dark' })}
                  >
                    <div className="flex items-center gap-3">
                      <Moon className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-body font-medium text-foreground">Oscuro</p>
                        <p className="font-body text-sm text-muted-foreground">Fácil para los ojos</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Tamaño de fuente */}
              <div className="space-y-4">
                <h3 className="font-body font-medium text-foreground flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  Tamaño de fuente
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.fontSize === 'normal'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ fontSize: 'normal' })}
                  >
                    <div className="text-center">
                      <p className="font-body font-medium text-foreground text-base">Aa</p>
                      <p className="font-body text-sm text-muted-foreground mt-1">Normal</p>
                    </div>
                  </div>

                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.fontSize === 'large'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ fontSize: 'large' })}
                  >
                    <div className="text-center">
                      <p className="font-body font-medium text-foreground text-lg">Aa</p>
                      <p className="font-body text-sm text-muted-foreground mt-1">Grande</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Densidad */}
              <div className="space-y-4">
                <h3 className="font-body font-medium text-foreground flex items-center gap-2">
                  <Layout className="h-4 w-4" />
                  Densidad
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.density === 'comfortable'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ density: 'comfortable' })}
                  >
                    <div className="text-center">
                      <div className="space-y-2 mb-2">
                        <div className="h-2 bg-muted rounded"></div>
                        <div className="h-2 bg-muted rounded"></div>
                        <div className="h-2 bg-muted rounded"></div>
                      </div>
                      <p className="font-body font-medium text-foreground">Cómoda</p>
                      <p className="font-body text-sm text-muted-foreground mt-1">Más espacio</p>
                    </div>
                  </div>

                  <div
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      settings.density === 'compact'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => updateSettings({ density: 'compact' })}
                  >
                    <div className="text-center">
                      <div className="space-y-1 mb-2">
                        <div className="h-1.5 bg-muted rounded"></div>
                        <div className="h-1.5 bg-muted rounded"></div>
                        <div className="h-1.5 bg-muted rounded"></div>
                        <div className="h-1.5 bg-muted rounded"></div>
                      </div>
                      <p className="font-body font-medium text-foreground">Compacta</p>
                      <p className="font-body text-sm text-muted-foreground mt-1">Menos espacio</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-background-soft rounded-lg p-4">
                <h4 className="font-body font-medium text-foreground mb-2">Vista previa</h4>
                <div className="space-y-2">
                  <div className="bg-white dark:bg-gray-800 rounded border p-3">
                    <p className={`font-body text-foreground ${settings.fontSize === 'large' ? 'text-lg' : 'text-base'}`}>
                      Este es un ejemplo de texto con la configuración actual.
                    </p>
                    <p className={`font-body text-muted-foreground ${settings.fontSize === 'large' ? 'text-base' : 'text-sm'}`}>
                      Texto secundario para mostrar el contraste.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Perfil;