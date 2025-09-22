import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

const Ingresar = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  // Detectar rol basado en el dominio del email
  const getRoleFromEmail = (email: string) => {
    const domain = email.split('@')[1]?.toLowerCase();
    if (domain === 'jfk.pe') return 'docente';
    if (domain === 'jfk.edu.pe') return 'estudiante';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const success = await login(email, password);

      if (success) {
        const role = getRoleFromEmail(email);
        toast({
          title: "¡Bienvenido!",
          description: `Has ingresado exitosamente como ${role === 'docente' ? 'docente' : 'estudiante'}.`,
        });

        // La redirección automática se maneja en App.tsx con RoleBasedRedirect
        navigate("/app");
      } else {
        toast({
          title: "Error de autenticación",
          description: "Credenciales incorrectas. Verifica tu email y contraseña.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Ocurrió un error durante el inicio de sesión.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary-light/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Portal Escolar
          </h1>
          <h2 className="font-heading font-bold text-2xl text-primary">
            John F. Kennedy
          </h2>
        </div>

        {/* Login Card */}
        <Card className="shadow-medium border-0">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="font-heading font-medium text-xl text-center text-foreground">
              Iniciar Sesión
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="font-body font-medium text-foreground">
                  Correo institucional
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="alumno@jfk.edu.pe o docente@jfk.pe"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="font-body"
                  disabled={isLoading}
                />
                {email && getRoleFromEmail(email) && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {getRoleFromEmail(email) === 'docente' ? '👨‍🏫 Panel Docente' : '👨‍🎓 Panel Estudiante'}
                    </Badge>
                    <span className="font-body text-xs text-muted-foreground">
                      Detección automática por dominio
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="font-body font-medium text-foreground">
                  Contraseña
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="font-body"
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
                disabled={isLoading}
              >
                {isLoading ? "Ingresando..." : "Ingresar"}
              </Button>
            </form>

            <div className="mt-6 space-y-4 text-center">
              <Link
                to="/recuperar"
                className="font-body text-sm text-primary hover:text-primary-hover underline-offset-4 hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
              
              <div className="pt-4 border-t border-border">
                <p className="font-body text-sm text-muted-foreground">
                  Si no tienes usuario, comunícate con{" "}
                  <span className="font-medium text-foreground">Secretaría</span>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Landing */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="font-body text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
          >
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Ingresar;