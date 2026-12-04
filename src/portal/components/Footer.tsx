import React, { useState } from 'react';
import { X, Shield, FileText } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';

interface FooterProps {
  onLaunchMetalFlow: () => void;
}

type LegalModalType = 'terms' | 'privacy' | null;

export const Footer: React.FC<FooterProps> = ({ onLaunchMetalFlow }) => {
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-[#070a12]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Brand & Uptime */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-500/40 bg-gradient-to-br from-orange-500/20 to-cyan-500/20 font-display text-xs font-extrabold text-white">
                {BRAND_CONFIG.shortBadge}
              </div>
              <span className="font-display text-base font-extrabold text-white">
                {BRAND_CONFIG.name}
                <span className="ml-1 text-orange-400">{BRAND_CONFIG.accentName}</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              {BRAND_CONFIG.tagline}. Herramientas SaaS auditables para plantas concentradoras,
              consultoras y equipos de procesos minerales.
            </p>

            {/* Live Status Indicator */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-mono text-[11px] font-medium text-emerald-300">
                {BRAND_CONFIG.systemStatus.label}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
              Navegación
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <a href="#inicio" className="hover:text-white">
                  Inicio
                </a>
              </li>
              <li>
                <a href="#modulos" className="hover:text-white">
                  Catálogo de Módulos
                </a>
              </li>
              <li>
                <button onClick={onLaunchMetalFlow} className="text-cyan-300 hover:text-cyan-200">
                  MetalFlow PFD (En Vivo)
                </button>
              </li>
              <li>
                <a href="#planes" className="hover:text-white">
                  Planes y Precios
                </a>
              </li>
              <li>
                <a href="#contacto" className="hover:text-white">
                  Contacto y Proyectos
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-4">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-300">
              Legal y Confidencialidad
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <button
                  onClick={() => setLegalModal('terms')}
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-orange-400" />
                  <span>Términos de Servicio</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setLegalModal('privacy')}
                  className="inline-flex items-start gap-1.5 text-left hover:text-white"
                >
                  <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span>Política de Privacidad y Confidencialidad de Datos</span>
                </button>
              </li>
            </ul>
            <p className="mt-4 font-mono text-[11px] text-slate-500">
              © {year} {BRAND_CONFIG.name} {BRAND_CONFIG.accentName}. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="portal-scrollbar max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0d1321] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="font-display text-lg font-extrabold text-white">
                {legalModal === 'terms'
                  ? 'Términos de Servicio'
                  : 'Política de Privacidad y Confidencialidad de Datos Operativos'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {legalModal === 'terms' ? (
                <>
                  <p>
                    1. <strong>Uso Profesional:</strong> Los módulos de cálculo, flowsheets y
                    análisis estadístico de {BRAND_CONFIG.name} {BRAND_CONFIG.accentName} son
                    herramientas de apoyo a la ingeniería de procesos. La validación final para
                    construcción u operación industrial corresponde al ingeniero responsable.
                  </p>
                  <p>
                    2. <strong>Licencias y Suscripciones:</strong> El acceso a los módulos Pro y
                    Enterprise se rige por el plan vigente de la cuenta. Las cuentas son personales
                    salvo en modalidad Planta / Enterprise multi-usuario.
                  </p>
                  <p>
                    3. <strong>Disponibilidad:</strong> Mantenemos monitoreo continuo para garantizar
                    alta disponibilidad de los módulos alojados y respaldo automático de flowsheets
                    guardados en la nube.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    1. <strong>Propiedad de los Datos:</strong> Toda la data operativa, leyes de
                    mineral, balances de masa y flowsheets creados o cargados por el usuario
                    permanecen 100% de propiedad exclusiva del usuario o su empresa minera.
                  </p>
                  <p>
                    2. <strong>Aislamiento y Cifrado:</strong> Las transferencias están cifradas con
                    HTTPS/TLS. Los proyectos guardados en MetalFlow utilizan Row Level Security (RLS)
                    en PostgreSQL/Supabase para impedir accesos cruzados entre cuentas.
                  </p>
                  <p>
                    3. <strong>Cero Entrenamiento sin Autorización:</strong> Nunca compartimos ni
                    vendemos información metalúrgica de nuestros clientes a terceros.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end border-t border-white/[0.08] pt-4">
              <button
                onClick={() => setLegalModal(null)}
                className="rounded-xl bg-orange-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
