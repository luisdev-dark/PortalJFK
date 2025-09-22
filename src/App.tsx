import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppearanceProvider } from "@/contexts/AppearanceContext";
import { supabase } from "@/lib/supabase";
import Landing from "./pages/Landing";
import Ingresar from "./pages/Ingresar";
import Recuperar from "./pages/Recuperar";
import AppLayout from "./components/layout/AppLayout";
import Inicio from "./pages/app/Inicio";
import Cursos from "./pages/app/Cursos";
import CursoDetalle from "./pages/app/CursoDetalle";
import CursoGestion from "./pages/app/CursoGestion";
import CursoNotas from "./pages/app/CursoNotas";
import CursoTablon from "./pages/app/CursoTablon";
import Perfil from "./pages/app/Perfil";
import Soporte from "./pages/Soporte";
import NotFound from "./pages/NotFound";
// Admin pages
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminCursos from "./pages/admin/AdminCursos";
import AdminMatriculas from "./pages/admin/AdminMatriculas";
import AdminReportes from "./pages/admin/AdminReportes";
// Components
import { OnboardingModal } from "./components/OnboardingModal";

const queryClient = new QueryClient();

// Componente para rutas protegidas con onboarding
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
  const { user } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  useEffect(() => {
    const checkOnboarding = async () => {
      if (!user || user.rol === 'admin') {
        setOnboardingChecked(true);
        return;
      }

      try {
        let needsOnboarding = false;

        if (user.rol === 'alumno') {
          // Verificar si el alumno tiene matrículas activas
          const { data: matriculas, error } = await supabase
            .from('matriculas')
            .select('id')
            .eq('alumno_id', user.id)
            .eq('estado', 'activo')
            .limit(1);

          if (error) throw error;
          needsOnboarding = !matriculas || matriculas.length === 0;
        } else if (user.rol === 'docente') {
          // Verificar si el docente tiene cursos
          const { data: cursos, error } = await supabase
            .from('cursos')
            .select('id')
            .eq('docente_id', user.id)
            .limit(1);

          if (error) throw error;
          needsOnboarding = !cursos || cursos.length === 0;
        }

        setShowOnboarding(needsOnboarding);
      } catch (error) {
        console.error('Error checking onboarding:', error);
      } finally {
        setOnboardingChecked(true);
      }
    };

    checkOnboarding();
  }, [user]);

  if (!user) {
    return <Navigate to="/ingresar" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    return <Navigate to="/app/inicio" replace />;
  }

  if (!onboardingChecked) {
    return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  }

  return (
    <>
      {children}
      <OnboardingModal
        isOpen={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
      />
    </>
  );
};

// Componente para redirección automática según rol
const RoleBasedRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/ingresar" replace />;
  }

  // Los administradores van al panel de administración
  if (user.rol === 'admin') {
    return <Navigate to="/admin/usuarios" replace />;
  }

  // Los docentes van directamente a cursos para gestión
  if (user.rol === 'docente') {
    return <Navigate to="/app/cursos" replace />;
  }

  // Los alumnos van al inicio
  return <Navigate to="/app/inicio" replace />;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/ingresar" element={user ? <RoleBasedRedirect /> : <Ingresar />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/soporte" element={<Soporte />} />

      {/* Rutas protegidas */}
      <Route path="/app" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route path="inicio" element={
          <ProtectedRoute allowedRoles={['alumno']}>
            <Inicio />
          </ProtectedRoute>
        } />
        <Route path="cursos" element={<Cursos />} />
        <Route path="cursos/:cursoId" element={<CursoDetalle />} />
        <Route path="cursos/:cursoId/gestionar" element={
          <ProtectedRoute allowedRoles={['docente']}>
            <CursoGestion />
          </ProtectedRoute>
        } />
        <Route path="cursos/:cursoId/notas" element={<CursoNotas />} />
        <Route path="cursos/:cursoId/tablon" element={<CursoTablon />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>

      {/* Rutas de administración */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route path="usuarios" element={<AdminUsuarios />} />
        <Route path="cursos" element={<AdminCursos />} />
        <Route path="matriculas" element={<AdminMatriculas />} />
        <Route path="reportes" element={<AdminReportes />} />
      </Route>

      {/* Redirección automática según rol */}
      <Route path="/app" element={<RoleBasedRedirect />} />

      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppearanceProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </AppearanceProvider>
  </QueryClientProvider>
);

export default App;
