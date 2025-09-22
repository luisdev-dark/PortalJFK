import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

export type UserRole = 'alumno' | 'docente' | 'padre' | 'admin';

export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Detectar rol basado en el dominio del email
  const detectRoleFromEmail = (email: string): UserRole => {
    const domain = email.split('@')[1]?.toLowerCase();

    if (domain === 'jfk.pe') {
      return 'docente';
    } else if (domain === 'admin.jfk.pe') {
      return 'admin';
    } else if (domain === 'jfk.edu.pe') {
      return 'alumno';
    } else {
      return 'alumno'; // default
    }
  };

  // Login function with Supabase Auth
  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);

    try {
      // Validar dominio del colegio
      const domain = email.split('@')[1]?.toLowerCase();
      const allowedDomains = ['jfk.pe', 'jfk.edu.pe', 'admin.jfk.pe'];

      if (!allowedDomains.includes(domain)) {
        throw new Error('Solo se permiten correos del colegio JFK');
      }

      // Intentar login con Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) throw authError;

      // Verificar si el usuario existe en la tabla usuarios
      const { data: userData, error: userError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (userError && userError.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw userError;
      }

      let userProfile = userData;

      // Si no existe en la tabla usuarios, crearlo
      if (!userData) {
        const role = detectRoleFromEmail(email);
        const names = email.split('@')[0].split('.');
        const firstName = names[0] || '';
        const lastName = names[1] || '';

        const { data: newUser, error: createError } = await supabase
          .from('usuarios')
          .insert([{
            id: authData.user.id,
            rol: role,
            nombres: firstName.charAt(0).toUpperCase() + firstName.slice(1),
            apellidos: lastName.charAt(0).toUpperCase() + lastName.slice(1),
            correo_institucional: email
          }])
          .select()
          .single();

        if (createError) throw createError;
        userProfile = newUser;
      }

      // Crear objeto de usuario para el contexto
      const user: User = {
        id: authData.user.id,
        nombre: `${userProfile.nombres} ${userProfile.apellidos}`,
        email: userProfile.correo_institucional,
        rol: userProfile.rol,
        avatar: userProfile.foto_url
      };

      setUser(user);
      localStorage.setItem('user', JSON.stringify(user));
      return true;
    } catch (error: any) {
      console.error('Login error:', error);
      // Aquí podrías mostrar un toast con el error
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (session?.user) {
          // Obtener datos del perfil de la tabla usuarios
          const { data: userData, error: userError } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (userError) throw userError;

          const user: User = {
            id: session.user.id,
            nombre: `${userData.nombres} ${userData.apellidos}`,
            email: userData.correo_institucional,
            rol: userData.rol,
            avatar: userData.foto_url
          };

          setUser(user);
          localStorage.setItem('user', JSON.stringify(user));
        } else {
          // Limpiar si no hay sesión
          setUser(null);
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Error checking session:', error);
        setUser(null);
        localStorage.removeItem('user');
      }
    };

    checkSession();

    // Escuchar cambios en el estado de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        localStorage.removeItem('user');
      } else if (event === 'SIGNED_IN' && session) {
        // Recargar datos del usuario
        checkSession();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};