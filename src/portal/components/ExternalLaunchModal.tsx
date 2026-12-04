import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Lock, Sparkles, ArrowRight, Loader2, Settings2 } from 'lucide-react';
import { EngineeringModule } from '../../data/modules';

interface ExternalLaunchModalProps {
  module: EngineeringModule | null;
  mode: 'launch' | 'upgrade' | null;
  onClose: () => void;
  onOpenUpgrade: () => void;
  onOpenContact: () => void;
}

export const ExternalLaunchModal: React.FC<ExternalLaunchModalProps> = ({
  module,
  mode,
  onClose,
  onOpenUpgrade,
  onOpenContact,
}) => {
  const [countdown, setCountdown] = useState(3);

  const isPlaceholderUrl =
    !module?.url ||
    module.url.includes('-demo.streamlit.app') ||
    module.url.includes('metalprocess.app');

  useEffect(() => {
    if (mode !== 'launch' || !module || isPlaceholderUrl) return;
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          window.open(module.url, '_blank', 'noopener,noreferrer');
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, module, isPlaceholderUrl, onClose]);

  if (!module || !mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0d1321] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                mode === 'upgrade'
                  ? 'border-orange-500/40 bg-orange-500/15 text-orange-400'
                  : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
              }`}
            >
              {mode === 'upgrade' ? <Lock className="h-5 w-5" /> : <ExternalLink className="h-5 w-5" />}
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {mode === 'upgrade' ? 'Acceso Restringido' : module.runtimeLabel}
              </span>
              <h3 className="font-display text-lg font-extrabold text-white">
                {module.shortTitle}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'upgrade' ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">
              El módulo <strong className="text-white">{module.name}</strong> forma parte del plan{' '}
              <span className="font-mono font-bold uppercase text-orange-300">{module.access}</span>.
              Actualiza tu cuenta para desbloquear cálculos ilimitados y reportes técnicos.
            </p>

            <div className="rounded-xl border border-orange-500/25 bg-orange-500/[0.06] p-3.5 text-xs text-orange-200">
              <div className="flex items-center gap-2 font-bold">
                <Sparkles className="h-4 w-4 text-orange-400" />
                <span>¿Quieres probarlo ahora mismo?</span>
              </div>
              <p className="mt-1 text-slate-300">
                Completa el Checkout de prueba (sin cobro real) para activar el rol Pro en tu sesión
                inmediatamente.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]"
              >
                Cancelar
              </button>
              {module.access === 'enterprise' ? (
                <button
                  onClick={() => {
                    onClose();
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                >
                  <span>Solicitar Demo Enterprise</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    onClose();
                    onOpenUpgrade();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:brightness-110"
                >
                  <span>Actualizar a Ingeniero Pro</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : isPlaceholderUrl ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-cyan-500/25 bg-[#090d16] p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-300">
                <Settings2 className="h-4 w-4" />
                <span>Conector Externo Listo para Configurar</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Tienes permiso activo para abrir <strong className="text-white">{module.shortTitle}</strong>.
                Actualmente este módulo apunta a una URL de demostración (
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-orange-300">
                  {module.url}
                </code>
                ).
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Para conectar tu aplicación real (Streamlit Cloud, Hugging Face Spaces, Render o un
                módulo React interno), actualiza la propiedad <code className="text-cyan-300">url</code>{' '}
                en <code className="text-cyan-300">src/data/modules.ts</code>.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5">
              <button
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]"
              >
                Volver al Catálogo
              </button>
              <a
                href={module.url}
                target="_blank"
                rel="noreferrer"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-orange-400"
              >
                <span>Abrir URL de todas formas</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-400" />
            <p className="text-sm text-slate-200">
              Conectando entorno seguro de <strong>{module.shortTitle}</strong> en {countdown}s...
            </p>
            <a
              href={module.url}
              target="_blank"
              rel="noreferrer"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-orange-400"
            >
              <span>Abrir Ahora</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
