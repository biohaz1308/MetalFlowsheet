import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getSupabase, isSupabaseConfigured, saveCustomSupabaseConfig } from '../lib/supabase';

export type UserPlan = 'free' | 'pro' | 'enterprise';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  plan: UserPlan;
  maxFlowsheets: number; // 2 for free users, 999 for pro/enterprise
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string, name?: string) => Promise<{ error?: string; message?: string }>;
  signOut: () => Promise<void>;
  signInDemo: (email?: string, name?: string, plan?: UserPlan) => void;
  upgradePlan: (plan: UserPlan) => void;
  updateSupabaseConfig: (url: string, key: string) => boolean;
}

const PLAN_OVERRIDE_KEY = 'metalprocess_user_plan_override';
const DEMO_USER_KEY = 'metalflow_demo_user';

function getStoredPlanOverride(userId?: string): UserPlan | null {
  try {
    const raw = localStorage.getItem(PLAN_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { userId?: string; plan?: UserPlan };
    if (userId && parsed.userId && parsed.userId !== userId) return null;
    if (parsed.plan === 'free' || parsed.plan === 'pro' || parsed.plan === 'enterprise') {
      return parsed.plan;
    }
  } catch {
    // ignore corrupted localStorage
  }
  return null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(isSupabaseConfigured());

  const mapSupabaseUser = (sbUser: any): AuthUser => {
    // TODO: En producción con pagos reales, leer `plan` desde tabla `public.profiles` en Supabase
    // actualizada exclusivamente vía Webhook de Stripe / MercadoPago / Culqi / LemonSqueezy.
    const overridePlan = getStoredPlanOverride(sbUser.id);
    const metaPlan = sbUser.user_metadata?.plan as UserPlan | undefined;
    const resolvedPlan: UserPlan = overridePlan || metaPlan || 'free';
    return {
      id: sbUser.id,
      email: sbUser.email || 'usuario@metalprocess.app',
      name: sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'Ingeniero',
      avatarUrl: sbUser.user_metadata?.avatar_url || sbUser.user_metadata?.picture,
      plan: resolvedPlan,
      maxFlowsheets: resolvedPlan === 'free' ? 2 : 999,
    };
  };

  useEffect(() => {
    const supabase = getSupabase();

    if (!supabase) {
      const savedDemoUser = localStorage.getItem(DEMO_USER_KEY);
      if (savedDemoUser) {
        try {
          const parsed = JSON.parse(savedDemoUser) as AuthUser;
          const override = getStoredPlanOverride(parsed.id);
          const plan = override || parsed.plan || 'free';
          setUser({ ...parsed, plan, maxFlowsheets: plan === 'free' ? 2 : 999 });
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
      } else {
        // Allow demo local session even when Supabase is configured (useful for instant portal evaluation)
        const savedDemoUser = localStorage.getItem(DEMO_USER_KEY);
        if (savedDemoUser) {
          try {
            const parsed = JSON.parse(savedDemoUser) as AuthUser;
            const override = getStoredPlanOverride(parsed.id);
            const plan = override || parsed.plan || 'free';
            setUser({ ...parsed, plan, maxFlowsheets: plan === 'free' ? 2 : 999 });
          } catch {
            // ignore
          }
        }
      }
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        localStorage.removeItem(DEMO_USER_KEY);
        setUser(mapSupabaseUser(session.user));
      } else {
        const savedDemoUser = localStorage.getItem(DEMO_USER_KEY);
        if (!savedDemoUser) {
          setUser(null);
        }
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
      return { error: 'Supabase no está configurado. Usa el acceso Demo instantáneo o configura las variables de entorno.' };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.href,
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
      // Fallback local auth for instant testing
      const demoUser: AuthUser = {
        id: `local-${email.toLowerCase()}`,
        email,
        name: email.split('@')[0],
        plan: getStoredPlanOverride(`local-${email.toLowerCase()}`) || 'free',
        maxFlowsheets: 2,
      };
      demoUser.maxFlowsheets = demoUser.plan === 'free' ? 2 : 999;
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return {};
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

  const signUpWithEmail = useCallback(async (email: string, password: string, name?: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      const demoUser: AuthUser = {
        id: `local-${email.toLowerCase()}`,
        email,
        name: name?.trim() || email.split('@')[0],
        plan: 'free',
        maxFlowsheets: 2,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return {};
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name?.trim() || email.split('@')[0],
          },
        },
      });

      if (error) return { error: error.message };
      if (data.user && !data.session) {
        return { message: 'Cuenta creada. Revisa tu correo para confirmar tu registro.' };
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
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  }, []);

  const signInDemo = useCallback(
    (email = 'metalurgista@planta.pe', name = 'Ing. Metalurgista', plan: UserPlan = 'free') => {
      const demoUser: AuthUser = {
        id: 'demo-user-id-12345',
        email,
        name,
        plan,
        maxFlowsheets: plan === 'free' ? 2 : 999,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      localStorage.setItem(PLAN_OVERRIDE_KEY, JSON.stringify({ userId: demoUser.id, plan }));
      setUser(demoUser);
    },
    []
  );

  const upgradePlan = useCallback((plan: UserPlan) => {
    setUser((prev) => {
      const baseUser: AuthUser = prev || {
        id: 'demo-user-id-12345',
        email: 'metalurgista@planta.pe',
        name: 'Ing. Metalurgista',
        plan,
        maxFlowsheets: plan === 'free' ? 2 : 999,
      };
      const updated: AuthUser = {
        ...baseUser,
        plan,
        maxFlowsheets: plan === 'free' ? 2 : 999,
      };
      localStorage.setItem(PLAN_OVERRIDE_KEY, JSON.stringify({ userId: updated.id, plan }));
      if (localStorage.getItem(DEMO_USER_KEY) || !prev) {
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
      }
      return updated;
    });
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
        upgradePlan,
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
