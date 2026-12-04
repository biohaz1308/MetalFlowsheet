import React from 'react';
import {
  ArrowRight,
  Layers,
  Zap,
  FileSpreadsheet,
  ShieldCheck,
  Workflow,
  Play,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { ENGINEERING_MODULES } from '../../data/modules';

interface HeroProps {
  onLaunchMetalFlow: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onLaunchMetalFlow }) => {
  const credentials = [
    {
      icon: Layers,
      value: `+${ENGINEERING_MODULES.length} Módulos Especializados`,
      sub: 'Flowsheets, ciclones, molienda y PCA',
      accent: 'text-orange-400',
    },
    {
      icon: Zap,
      value: 'Cálculos en Tiempo Real',
      sub: 'Sin instalación ni licencias USB',
      accent: 'text-cyan-400',
    },
    {
      icon: FileSpreadsheet,
      value: 'Exportación Excel / PDF / PPTX',
      sub: 'Entregables listos para gerencia',
      accent: 'text-orange-400',
    },
    {
      icon: ShieldCheck,
      value: 'Modelos Probados en Planta',
      sub: 'Plitt, Bond, Morrell & reconciliación',
      accent: 'text-cyan-400',
    },
  ];

  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#090d16] bg-blueprint-grid"
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-32 top-0 h-[440px] w-[440px] rounded-full bg-orange-500/[0.11] blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-[420px] w-[420px] rounded-full bg-cyan-500/[0.11] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1.5 text-xs font-medium text-orange-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono tracking-tight">
                NUEVO • MetalFlow PFD v2.8 Integrado en Vivo
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Simulación Metalúrgica,{' '}
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-cyan-400 bg-clip-text text-transparent">
                Hidrociclones y Analítica
              </span>{' '}
              en un Solo Ecosistema
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Reduce horas de cálculo manual en hojas frágiles. Diseña flowsheets de plantas
              concentradoras con balances de masa en vivo, dimensiona baterías de hidrociclones y
              descubre los drivers ocultos de tu recuperación metalúrgica desde el navegador.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#modulos"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-xl shadow-orange-500/20 transition-all hover:scale-[1.01] hover:brightness-110"
              >
                <span>Explorar Módulos</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <button
                onClick={onLaunchMetalFlow}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3.5 text-sm font-semibold text-cyan-200 transition-all hover:bg-cyan-500/20"
              >
                <Workflow className="h-4 w-4 text-cyan-400" />
                <span>Abrir MetalFlow PFD</span>
              </button>

              <a
                href="#planes"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              >
                <span>Ver Planes</span>
              </a>
            </div>

            {/* Trust pills */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Sin tarjeta para plan Starter
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Datos protegidos con RLS & TLS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Pagos en USD / PEN (Tarjeta, Yape, Plin)
              </span>
            </div>
          </div>

          {/* Right Live Schematic Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-card relative overflow-hidden rounded-2xl p-5 shadow-2xl">
              {/* Top window chrome */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="ml-2 font-mono text-[11px] text-slate-400">
                    metalflow://circuito-sabc-cu.pfd
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  LIVE MODULE
                </span>
              </div>

              {/* Stylized Engineering Flowsheet Schematic */}
              <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#090d16]/90 p-4">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-3">
                  <span>CIRCUITO MOLIENDA — CLASIFICACIÓN</span>
                  <span className="text-cyan-400">BALANCE OK</span>
                </div>

                {/* Schematic nodes */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-orange-500/30 bg-orange-500/[0.07] p-2.5">
                    <p className="font-mono text-[10px] text-orange-300">ML-101</p>
                    <p className="mt-0.5 text-xs font-bold text-white">Molino SAG</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">1,850 TMS/h</p>
                  </div>
                  <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/[0.07] p-2.5">
                    <p className="font-mono text-[10px] text-cyan-300">HC-201</p>
                    <p className="mt-0.5 text-xs font-bold text-white">Ciclones D26</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">d50c: 92 µm</p>
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/[0.07] p-2.5">
                    <p className="font-mono text-[10px] text-emerald-300">FL-301</p>
                    <p className="mt-0.5 text-xs font-bold text-white">Rougher Cu</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">Rec: 91.4%</p>
                  </div>
                </div>

                {/* Process telemetry strip */}
                <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3">
                  <div>
                    <span className="block font-mono text-[10px] text-slate-500">P80 O/F</span>
                    <span className="font-mono text-sm font-bold text-white">148 µm</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] text-slate-500">CARGA CIRC.</span>
                    <span className="font-mono text-sm font-bold text-cyan-300">285 %</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] text-slate-500">ENERGÍA ESP.</span>
                    <span className="font-mono text-sm font-bold text-orange-300">14.2 kWh/t</span>
                  </div>
                </div>
              </div>

              {/* Quick Launch Bar */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111827]/80 p-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">MetalFlow Plant Flowsheet</p>
                    <p className="text-[11px] text-slate-400">
                      Abre el editor CAD interactivo ahora mismo
                    </p>
                  </div>
                </div>
                <button
                  onClick={onLaunchMetalFlow}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-orange-400"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Lanzar</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Credentials / Metrics Bar */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {credentials.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.value}
                className="glass-card flex items-start gap-3.5 rounded-xl p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03]">
                  <Icon className={`h-5 w-5 ${item.accent}`} />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-white">{item.value}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
