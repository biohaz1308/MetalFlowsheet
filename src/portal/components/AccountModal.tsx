import React from 'react';
import { X, Crown, Workflow, LogOut, CheckCircle2, Shield } from 'lucide-react';
import { useAuth, UserPlan } from '../../context/AuthContext';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchMetalFlow: () => void;
  onGoToPricing: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onLaunchMetalFlow,
  onGoToPricing,
}) => {
  const { user, upgradePlan, signOut } = useAuth();

  if (!isOpen || !user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0d1321] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 font-display text-base font-extrabold text-white">
              {(user.name || user.email).charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-white">{user.name}</h3>
              <p className="font-mono text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Plan Card */}
        <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Suscripción Activa
              </span>
              <div className="mt-1 flex items-center gap-2">
                <Crown className="h-4 w-4 text-orange-400" />
                <span className="font-display text-lg font-extrabold uppercase text-white">
                  Plan {user.plan}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                onClose();
                onGoToPricing();
              }}
              className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/20"
            >
              Cambiar Plan
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {user.plan === 'free'
                ? 'Hasta 2 proyectos en la nube en MetalFlow + módulos gratuitos'
                : user.plan === 'pro'
                ? 'Proyectos ilimitados en MetalFlow + todos los módulos Pro activos'
                : 'Acceso total Enterprise incluyendo simulador SABC y soporte dedicado'}
            </span>
          </div>
        </div>

        {/* Sandbox Plan Switcher for quick testing */}
        <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Shield className="h-3.5 w-3.5" />
            <span>Simulador de Roles (Solo para pruebas en sandbox)</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Cambia temporalmente tu rol para comprobar cómo se bloquean o desbloquean los módulos del
            catálogo:
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['free', 'pro', 'enterprise'] as UserPlan[]).map((tier) => (
              <button
                key={tier}
                onClick={() => upgradePlan(tier)}
                className={`rounded-lg border py-1.5 font-mono text-xs font-bold uppercase transition-colors ${
                  user.plan === tier
                    ? 'border-orange-500 bg-orange-500 text-slate-950'
                    : 'border-white/10 bg-[#090d16] text-slate-300 hover:border-white/25'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
          <button
            onClick={() => {
              signOut();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Cerrar Sesión</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onLaunchMetalFlow();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
          >
            <Workflow className="h-4 w-4" />
            <span>Abrir MetalFlow PFD</span>
          </button>
        </div>
      </div>
    </div>
  );
};
