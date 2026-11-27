import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getSupabase, isSupabaseConfigured, saveCustomSupabaseConfig, clearCustomSupabaseConfig } from '../lib/supabase';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  plan: 'free' | 'pro';
  maxFlowsheets: number; // 2 for free users
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error?: string; message?: string }>;
  signOut: () => Promise<void>;
  signInDemo: (email?: string, name?: string) => void;
  updateSupabaseConfig: (url: string, key: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(isSupabaseConfigured());

  // Helper to construct user object
  const mapSupabaseUser = (sbUser: any): AuthUser => {
    return {
      id: sbUser.id,
      email: sbUser.email || 'usuario@metalflow.io',
      name: sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'Ingeniero',
      avatarUrl: sbUser.user_metadata?.avatar_url || sbUser.user_metadata?.picture,
      plan: 'free', // Default plan: Freemium
      maxFlowsheets: 2, // Maximum 2 flowsheets for free
    };
  };

  // Check initial session
  useEffect(() => {
    const supabase = getSupabase();

    if (!supabase) {
      // Check if demo user was saved locally
      const savedDemoUser = localStorage.getItem('metalflow_demo_user');
      if (savedDemoUser) {
        try {
          setUser(JSON.parse(savedDemoUser));
        } catch (e) {
          console.error(e);
        }
      }
      setIsLoading(false);
      return;
    }

    setIsConfigured(true);

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
      }
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  const signInWithGoogle = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      return { error: 'Supabase no está configurado. Configura las variables de entorno o usa el modo Demo.' };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) return { error: error.message };
      return {};
    } catch (e: any) {
      return { error: e.message || 'Error al conectar con Google' };
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      return { error: 'Supabase no está configurado.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (data.user) setUser(mapSupabaseUser(data.user));
      return {};
    } catch (e: any) {
      return { error: e.message || 'Error al iniciar sesión' };
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      return { error: 'Supabase no está configurado.' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: email.split('@')[0],
          },
        },
      });

      if (error) return { error: error.message };
      if (data.user && !data.session) {
        return { message: 'Cuenta creada. Por favor revisa tu correo para confirmar tu registro.' };
      }
      if (data.user) setUser(mapSupabaseUser(data.user));
      return {};
    } catch (e: any) {
      return { error: e.message || 'Error al crear cuenta' };
    }
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('metalflow_demo_user');
    setUser(null);
  }, []);

  const signInDemo = useCallback((email = 'metalurgista@planta.pe', name = 'Ing. Metalurgista') => {
    const demoUser: AuthUser = {
      id: 'demo-user-id-12345',
      email,
      name,
      plan: 'free',
      maxFlowsheets: 2,
    };
    localStorage.setItem('metalflow_demo_user', JSON.stringify(demoUser));
    setUser(demoUser);
  }, []);

  const updateSupabaseConfig = useCallback((url: string, key: string) => {
    const client = saveCustomSupabaseConfig(url, key);
    if (client) {
      setIsConfigured(true);
      return true;
    }
    return false;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isConfigured,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        signInDemo,
        updateSupabaseConfig,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
