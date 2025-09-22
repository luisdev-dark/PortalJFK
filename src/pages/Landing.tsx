import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Users, Settings, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-primary-light/10 pt-16 pb-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="font-heading font-bold text-4xl md:text-6xl lg:text-7xl text-foreground mb-6 leading-tight">
              Un aula digital para el{" "}
              <span className="text-primary">Colegio John F. Kennedy</span>
            </h1>
            <p className="font-body text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
              Cursos, tareas y calificaciones en un solo lugar.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                asChild 
                size="lg" 
                className="bg-primary hover:bg-primary-hover text-primary-foreground font-medium px-8 py-4 h-auto"
              >
                <Link to="/ingresar">
                  Ingresar
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-medium px-8 py-4 h-auto"
              >
                Conoce la plataforma
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background-soft">
        <div className="container mx-auto px-4">
          <h2 className="font-heading font-semibold text-3xl md:text-4xl text-center text-foreground mb-16">
            ¿Qué puedes hacer?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Alumnos */}
            <Card className="text-center group hover:shadow-medium transition-all duration-300 border-0 shadow-soft">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <BookOpen className="h-8 w-8 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-foreground mb-4">
                  Alumnos
                </h3>
                <p className="font-body text-muted-foreground leading-relaxed">
                  Accede a tus cursos, revisa tareas pendientes y consulta tus calificaciones de manera sencilla.
                </p>
              </CardContent>
            </Card>

            {/* Docentes */}
            <Card className="text-center group hover:shadow-medium transition-all duration-300 border-0 shadow-soft">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-accent-light rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <Users className="h-8 w-8 text-accent group-hover:text-accent-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-foreground mb-4">
                  Docentes
                </h3>
                <p className="font-body text-muted-foreground leading-relaxed">
                  Gestiona tus cursos, crea tareas, sube materiales y califica a tus estudiantes desde un solo lugar.
                </p>
              </CardContent>
            </Card>

            {/* Administración */}
            <Card className="text-center group hover:shadow-medium transition-all duration-300 border-0 shadow-soft">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Settings className="h-8 w-8 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-foreground mb-4">
                  Administración
                </h3>
                <p className="font-body text-muted-foreground leading-relaxed">
                  Supervisa el progreso académico, gestiona usuarios y mantén el control total del sistema.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="font-body text-primary-foreground">
            Colegio John F. Kennedy – Chinchalda, Perú
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;