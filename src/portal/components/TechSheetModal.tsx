import React from 'react';
import {
  X,
  CheckCircle2,
  Cpu,
  ArrowRight,
  Lock,
  ExternalLink,
  Layers,
  Target,
  FileOutput,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { EngineeringModule } from '../../data/modules';
import { UserPlan } from '../../context/AuthContext';
import { hasModuleAccess } from './ModuleCatalog';

interface TechSheetModalProps {
  module: EngineeringModule | null;
  userPlan: UserPlan;
  onClose: () => void;
  onLaunch: (mod: EngineeringModule) => void;
}

export const TechSheetModal: React.FC<TechSheetModalProps> = ({
  module,
  userPlan,
  onClose,
  onLaunch,
}) => {
  if (!module) return null;

  const unlocked = hasModuleAccess(module.access, userPlan);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Ficha técnica de ${module.shortTitle}`}
        className="portal-scrollbar relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0d1321] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#0d1321]/95 px-6 py-5 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-cyan-300">
                {module.category}
              </span>
              <span className="rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {module.version}
              </span>
              <span className="rounded border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-orange-300">
                Plan {module.access}
              </span>
            </div>
            <h3 className="mt-2 font-display text-xl font-extrabold text-white sm:text-2xl">
              {module.name}
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-400">{module.runtimeLabel}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-400 transition-colors hover:text-white"
            aria-label="Cerrar ficha técnica"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {/* Objective */}
          <div className="rounded-xl border border-white/[0.08] bg-[#111827]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
              <Target className="h-4 w-4" />
              <span>Objetivo del Módulo</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {module.techSheet.objective}
            </p>
          </div>

          {/* Conceptual Blueprint Pipeline */}
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Layers className="h-4 w-4" />
              <span>Esquema Conceptual y Flujo de Cálculo</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-4">
              {module.techSheet.blueprintFlow.map((step, index) => (
                <div
                  key={step.label}
                  className="relative rounded-xl border border-white/[0.08] bg-[#090d16] p-3.5"
                >
                  <span className="font-mono text-[10px] font-bold text-orange-400">
                    PASO 0{index + 1}
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">{step.label}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Inputs & Outputs 2 columns */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/[0.08] bg-[#111827]/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                <Database className="h-4 w-4 text-cyan-400" />
                <span>Variables de Entrada Requeridas</span>
              </div>
              <ul className="mt-3 space-y-2">
                {module.techSheet.inputs.map((inp) => (
                  <li key={inp} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{inp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#111827]/60 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                <FileOutput className="h-4 w-4 text-orange-400" />
                <span>Resultados Entregables</span>
              </div>
              <ul className="mt-3 space-y-2">
                {module.techSheet.outputs.map((out) => (
                  <li key={out} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Methodology */}
          <div className="rounded-xl border border-white/[0.08] bg-[#111827]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
              <Cpu className="h-4 w-4 text-orange-400" />
              <span>Metodología y Algoritmo Base</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {module.techSheet.methodology}
            </p>
          </div>

          {/* Validation note */}
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5 text-xs text-emerald-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{module.techSheet.validationNote}</span>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#090d16]/95 px-6 py-4 backdrop-blur-md">
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]"
          >
            Cerrar
          </button>

          <button
            onClick={() => {
              onClose();
              onLaunch(module);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-orange-500/20 hover:brightness-110"
          >
            {unlocked ? (
              <>
                {module.launchType === 'internal' ? (
                  <ArrowRight className="h-4 w-4" />
                ) : (
                  <ExternalLink className="h-4 w-4" />
                )}
                <span>Abrir {module.shortTitle}</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>Actualizar Plan para Acceder</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
