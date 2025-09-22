import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Mail, CheckCircle, AlertCircle } from "lucide-react";

const Recuperar = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'success'>('form');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simular envío de correo de recuperación
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Validar que sea un correo institucional
      if (!email.includes('@jfk.edu.pe') && !email.includes('@jfk.pe')) {
        toast({
          title: "Correo no válido",
          description: "Por favor ingresa tu correo institucional (@jfk.edu.pe o @jfk.pe).",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      setStep('success');
    } catch (error) {
      toast({
        title: "Error",
        description: "Ocurrió un error al enviar el correo de recuperación.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate("/ingresar");
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary-light/10 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-success/10 rounded-full mb-4">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
              ¡Correo enviado!
            </h1>
            <h2 className="font-heading font-bold text-2xl text-primary">
              John F. Kennedy
            </h2>
          </div>

          {/* Success Card */}
          <Card className="shadow-medium border-0">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="font-heading font-medium text-xl text-center text-foreground">
                Revisa tu correo electrónico
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full">
                  <Mail className="h-6 w-6 text-primary" />
                </div>

                <div className="space-y-2">
                  <p className="font-body text-muted-foreground">
                    Hemos enviado un enlace de recuperación a:
                  </p>
                  <p className="font-body font-medium text-foreground">
                    {email}
                  </p>
                </div>

                <div className="bg-background-soft rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-body text-sm font-medium text-foreground">
                        ¿No encuentras el correo?
                      </p>
                      <p className="font-body text-sm text-muted-foreground">
                        Revisa tu carpeta de spam o correo no deseado.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-warning mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-body text-sm font-medium text-foreground">
                        ¿Problemas con el correo?
                      </p>
                      <p className="font-body text-sm text-muted-foreground">
                        Contacta con el departamento de sistemas al correo{" "}
                        <span className="font-medium text-primary">sistemas@jfk.edu.pe</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="font-body text-sm text-muted-foreground">
                    El enlace de recuperación expirará en 24 horas.
                  </p>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={handleBackToLogin}
                      className="flex-1"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Volver al inicio
                    </Button>
                    <Button
                      onClick={() => setStep('form')}
                      className="flex-1 bg-primary hover:bg-primary-hover text-primary-foreground"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Reenviar correo
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary-light/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
            Recuperar contraseña
          </h1>
          <h2 className="font-heading font-bold text-2xl text-primary">
            John F. Kennedy
          </h2>
        </div>

        {/* Recovery Card */}
        <Card className="shadow-medium border-0">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="font-heading font-medium text-xl text-center text-foreground">
              Restablece tu contraseña
            </CardTitle>
            <p className="font-body text-sm text-muted-foreground text-center">
              Ingresa tu correo institucional y te enviaremos un enlace para restablecer tu contraseña.
            </p>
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
                <p className="font-body text-xs text-muted-foreground">
                  Solo correos institucionales son válidos
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
                disabled={isLoading}
              >
                {isLoading ? "Enviando..." : "Enviar enlace de recuperación"}
              </Button>
            </form>

            <div className="mt-6 space-y-4 text-center">
              <Link
                to="/ingresar"
                className="font-body text-sm text-primary hover:text-primary-hover underline-offset-4 hover:underline inline-flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio de sesión
              </Link>

              <div className="pt-4 border-t border-border">
                <p className="font-body text-sm text-muted-foreground">
                  ¿Necesitas ayuda? Contacta con{" "}
                  <span className="font-medium text-foreground">Secretaría</span>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Recuperar;