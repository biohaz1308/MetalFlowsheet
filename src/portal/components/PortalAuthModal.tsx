import React, { useState } from 'react';
import { X, Mail, Lock, User, Sparkles, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BRAND_CONFIG } from '../../config/brand';

interface PortalAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PortalAuthModal: React.FC<PortalAuthModalProps> = ({ isOpen, onClose }) => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, signInDemo, isConfigured } =
    useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    if (mode === 'login') {
      const res = await signInWithEmail(email, password);
      setLoading(false);
      if (res.error) setError(res.error);
      else onClose();
    } else {
      const res = await signUpWithEmail(email, password, name);
      setLoading(false);
      if (res.error) setError(res.error);
      else if (res.message) setInfo(res.message);
      else onClose();
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    const res = await signInWithGoogle();
    setLoading(false);
    if (res.error) setError(res.error);
  };

  const handleDemo = () => {
    signInDemo('metalurgista@planta.pe', 'Ing. Metalurgista', 'free');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0d1321] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-orange-400">
              {BRAND_CONFIG.name} {BRAND_CONFIG.accentName} • SSO
            </span>
            <h3 className="mt-1 font-display text-xl font-extrabold text-white">
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta de Ingeniero'}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Tu sesión funciona en el portal y en MetalFlow PFD simultáneamente.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Google Auth (when Supabase configured) */}
        {isConfigured && (
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white px-4 py-2.5 text-xs font-bold text-slate-900 transition-colors hover:bg-slate-100"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continuar con Google (Supabase)</span>
          </button>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium text-slate-300">Nombre</label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ing. Luis Quispe"
                  className="w-full rounded-xl border border-white/10 bg-[#090d16] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-orange-500/60"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-300">Correo electrónico</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ingeniero@empresa.com"
                className="w-full rounded-xl border border-white/10 bg-[#090d16] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-orange-500/60"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Contraseña</label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#090d16] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-orange-500/60"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{mode === 'login' ? 'Ingresar al Ecosistema' : 'Crear Cuenta Gratis'}</span>
          </button>
        </form>

        {/* Quick Demo Button */}
        <div className="mt-4 border-t border-white/[0.08] pt-4">
          <button
            onClick={handleDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 py-2.5 text-xs font-bold text-cyan-200 transition-colors hover:bg-cyan-500/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Acceso Demo Instantáneo (Sin registro)</span>
          </button>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-[11px]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              {isConfigured ? 'Conectado a Supabase' : 'Modo Local'}
            </span>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
                setInfo(null);
              }}
              className="font-semibold text-orange-400 hover:text-orange-300"
            >
              {mode === 'login' ? '¿No tienes cuenta? Regístrate' : 'Ya tengo cuenta'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
