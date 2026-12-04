import React from 'react';
import { ShieldCheck, Cpu, Compass, Award, CheckCircle2 } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';

export const AboutSection: React.FC = () => {
  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Rigor Metalúrgico',
      accent: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
      description:
        'Cada módulo se construye sobre ecuaciones validadas en la industria (Plitt, Nageswararao, Bond, Morrell, Durand y reconciliación de mínimos cuadrados), con trazabilidad completa de supuestos y unidades.',
    },
    {
      icon: Cpu,
      title: 'Velocidad Computacional',
      accent: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
      description:
        'Adiós a macros rotas, enlaces circulares en Excel y licencias amarradas a una sola estación. Ejecuta balances, simulaciones y análisis multivariable en segundos desde cualquier laptop.',
    },
    {
      icon: Compass,
      title: 'Diseño Orientado al Ingeniero',
      accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      description:
        'Interfaces técnicas limpias, simbología concentradora estándar y exportación directa a PDF, PowerPoint y Excel para pasar del análisis en planta a la presentación gerencial sin retrabajo.',
    },
  ];

  return (
    <section
      id="nosotros"
      className="relative border-y border-white/[0.06] bg-[#0b101d] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Asymmetric Story Column */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-300">
              <Award className="h-3.5 w-3.5" />
              Quiénes Somos
            </span>

            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Nacido en Operaciones Mineras, Construido para Decisiones de Alta Precisión
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
              <strong className="text-white">
                {BRAND_CONFIG.name} {BRAND_CONFIG.accentName}
              </strong>{' '}
              es una plataforma creada por especialistas en procesamiento de minerales y analítica
              aplicada. Nació frente a un problema cotidiano en plantas concentradoras: equipos de
              metalurgia tomando decisiones millonarias sobre hojas de cálculo frágiles, desactualizadas
              y difíciles de auditar.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Unimos ingeniería metalúrgica clásica con arquitectura SaaS moderna para entregar un
              ecosistema modular donde cada herramienta —empezando por{' '}
              <span className="text-cyan-300">MetalFlow PFD</span>— se integra con tus datos reales
              y escala contigo conforme crece tu operación.
            </p>

            <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-6">
              {[
                'Estandarización de balances metalúrgicos y entregables PFD',
                'Compatible con flujos de trabajo de plantas Cu, Au, Ag y polimetálicos',
                'Arquitectura modular lista para incorporar modelos propios de tu unidad',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-xs text-slate-300 sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Technical Pillars Cards */}
          <div className="space-y-4 lg:col-span-7">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="glass-card glass-card-hover flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-start"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${pillar.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white">{pillar.title}</h3>
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
