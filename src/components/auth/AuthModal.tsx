import React, { useState } from 'react';
import { X, Mail, Lock, Sparkles, Check, AlertCircle, Database, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isGated?: boolean;
  onBackToPortal?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, isGated = false, onBackToPortal }) => {
  const { user, signInWithGoogle, signInWithEmail, signUpWithEmail, signInDemo } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    const result = await signInWithGoogle();
    setIsSubmitting(false);

    if (result.error) {
      setErrorMsg(result.error);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Por favor completa todos los campos');
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    if (mode === 'signin') {
      const result = await signInWithEmail(email, password);
      setIsSubmitting(false);
      if (result.error) {
        setErrorMsg(result.error);
      } else {
        onClose();
      }
    } else {
      const result = await signUpWithEmail(email, password);
      setIsSubmitting(false);
      if (result.error) {
        setErrorMsg(result.error);
      } else {
        setSuccessMsg(result.message || 'Cuenta creada exitosamente');
        if (!result.message) {
          setTimeout(onClose, 1000);
        }
      }
    }
  };

  const handleDemoLogin = () => {
    signInDemo();
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-[250] flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 ${
        isGated ? 'bg-slate-950/80 backdrop-blur-md' : 'bg-slate-900/60 backdrop-blur-xs'
      }`}
      onClick={(e) => {
        if (!isGated && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-4 sm:p-5 relative">
          {!isGated ? (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          ) : onBackToPortal ? (
            <button
              onClick={onBackToPortal}
              className="absolute top-4 right-4 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              title="Volver al Portal"
            >
              <ArrowLeft size={13} />
              <span>Portal</span>
            </button>
          ) : null}

          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
              MF
            </div>
            <span className="text-sm font-bold tracking-tight">MetalFlow Cloud</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              Plan Freemium
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold">
            {isGated
              ? 'Acceso a MetalFlow Cloud'
              : user
              ? 'Tu Cuenta MetalFlow'
              : mode === 'signin'
              ? 'Iniciar Sesión'
              : 'Crear Cuenta'}
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            {isGated
              ? 'Inicia sesión con Google o regístrate gratis para comenzar a diseñar tus flowsheets.'
              : 'Guarda tus flowsheets en la nube y colabora con tu equipo.'}
          </p>
        </div>

        {/* Freemium Benefits Banner */}
        <div className="bg-blue-50/70 border-b border-blue-100 px-5 py-2.5 flex items-center justify-between text-xs text-blue-900">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-blue-600 shrink-0" />
            <span>
              <strong>Plan Gratuito:</strong> Hasta 2 flowsheets en la nube incluidos
            </span>
          </div>
          <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
            $0 / mes
          </span>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-start gap-2">
              <Check size={15} className="shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Google Sign-in Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-700 font-semibold text-xs flex items-center justify-center gap-3 shadow-2xs hover:shadow-sm transition-all cursor-pointer hover:border-slate-400 disabled:opacity-50"
          >
            {/* Google SVG Logo */}
            <svg width="18" height="18" viewBox="0 0 24 24">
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
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continuar con Google (Gmail)</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">o con correo</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@minera.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? 'Procesando...'
                : mode === 'signin'
                ? 'Iniciar Sesión'
                : 'Registrarme Gratis'}
            </button>
          </form>

          {/* Toggle between sign in and sign up */}
          <div className="text-center pt-1">
            {mode === 'signin' ? (
              <p className="text-xs text-slate-500">
                ¿No tienes una cuenta?{' '}
                <button
                  onClick={() => setMode('signup')}
                  className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
                >
                  Regístrate aquí
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                ¿Ya tienes una cuenta?{' '}
                <button
                  onClick={() => setMode('signin')}
                  className="text-blue-600 hover:text-blue-800 font-bold hover:underline"
                >
                  Inicia sesión
                </button>
              </p>
            )}
          </div>

          {/* Demo Button */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles size={14} className="text-amber-600" />
              <span>Probar Modo Demo (2 Flowsheets de Prueba)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
