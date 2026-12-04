import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Star,
  ExternalLink,
  FileText,
  Lock,
  Workflow,
  Gauge,
  Scale,
  ScatterChart,
  Cpu,
  Activity,
  FileSpreadsheet,
  Droplets,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ENGINEERING_MODULES,
  MODULE_CATEGORIES,
  EngineeringModule,
  ModuleCategory,
  AccessTier,
} from '../../data/modules';
import { UserPlan } from '../../context/AuthContext';

interface ModuleCatalogProps {
  userPlan: UserPlan;
  onLaunchModule: (mod: EngineeringModule) => void;
  onOpenTechSheet: (mod: EngineeringModule) => void;
}

const FAVORITES_STORAGE_KEY = 'metalprocess_favorite_modules_v1';

const ICON_MAP: Record<EngineeringModule['iconName'], React.FC<{ className?: string }>> = {
  Workflow,
  Gauge,
  Scale,
  ScatterChart,
  Cpu,
  Activity,
  FileSpreadsheet,
  Droplets,
};

export function hasModuleAccess(moduleTier: AccessTier, userPlan: UserPlan): boolean {
  if (moduleTier === 'free') return true;
  if (moduleTier === 'pro') return userPlan === 'pro' || userPlan === 'enterprise';
  if (moduleTier === 'enterprise') return userPlan === 'enterprise';
  return false;
}

export const ModuleCatalog: React.FC<ModuleCatalogProps> = ({
  userPlan,
  onLaunchModule,
  onOpenTechSheet,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ModuleCategory>('Todos');
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'pro' | 'enterprise'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['metalflow-pfd'];
    } catch {
      return ['metalflow-pfd'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota error
    }
  }, [favorites]);

  const toggleFavorite = (moduleId: string) => {
    setFavorites((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  };

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ENGINEERING_MODULES.filter((mod) => {
      if (selectedCategory !== 'Todos' && mod.category !== selectedCategory) return false;
      if (accessFilter !== 'all' && mod.access !== accessFilter) return false;
      if (onlyFavorites && !favorites.includes(mod.id)) return false;
      if (!q) return true;
      const haystack = `${mod.name} ${mod.shortTitle} ${mod.category} ${mod.description} ${mod.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory, accessFilter, onlyFavorites, favorites]);

  const accessBadgeStyle = (tier: AccessTier) => {
    if (tier === 'free') {
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
    }
    if (tier === 'pro') {
      return 'border-orange-500/35 bg-orange-500/10 text-orange-300';
    }
    return 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300';
  };

  const accessBadgeLabel = (tier: AccessTier) => {
    if (tier === 'free') return 'Gratis';
    if (tier === 'pro') return 'Pro';
    return 'Enterprise';
  };

  return (
    <section id="modulos" className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
              <SlidersHorizontal className="h-3 w-3" />
              Catálogo Interactivo de Ingeniería
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Módulos y Aplicaciones del Ecosistema
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm text-slate-400 sm:text-base">
              Lanza herramientas nativas integradas como <strong className="text-slate-200">MetalFlow PFD</strong> o
              conecta tus aplicaciones de cálculo y analítica en un solo portal centralizado.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <span className="rounded-lg border border-white/[0.08] bg-[#111827] px-3 py-1.5">
              Mostrando <strong className="text-white">{filteredModules.length}</strong> de{' '}
              {ENGINEERING_MODULES.length} módulos
            </span>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="glass-card mt-8 rounded-2xl p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por módulo, modelo o variable (ej. Hidrociclones, MetalFlow, PCA, -200, TDH)..."
                className="w-full rounded-xl border border-white/10 bg-[#090d16] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-orange-500/60"
              />
            </div>

            {/* Access Filter + Favorites */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-white/10 bg-[#090d16] p-1">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'free', label: 'Gratuito' },
                    { id: 'pro', label: 'Pro' },
                    { id: 'enterprise', label: 'Enterprise' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setAccessFilter(item.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      accessFilter === item.id
                        ? 'bg-orange-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setOnlyFavorites((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  onlyFavorites
                    ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                    : 'border-white/10 bg-[#090d16] text-slate-300 hover:border-white/20'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-amber-400 text-amber-400' : ''}`} />
                <span>Favoritos ({favorites.length})</span>
              </button>
            </div>
          </div>

          {/* Category Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3.5">
            {MODULE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200 shadow-sm'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Modules Grid */}
        {filteredModules.length === 0 ? (
          <div className="glass-card mt-8 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-bold text-white">
              No encontramos módulos con esos filtros
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Prueba limpiando el buscador o cambiando la categoría seleccionada.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todos');
                setAccessFilter('all');
                setOnlyFavorites(false);
              }}
              className="mt-4 rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-500/20"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => {
              const Icon = ICON_MAP[mod.iconName] || Workflow;
              const isFav = favorites.includes(mod.id);
              const unlocked = hasModuleAccess(mod.access, userPlan);
              const isInternalLive = mod.launchType === 'internal';

              return (
                <article
                  key={mod.id}
                  className={`glass-card glass-card-hover relative flex flex-col rounded-2xl p-5 ${
                    mod.featured
                      ? 'ring-1 ring-cyan-500/35 bg-gradient-to-b from-cyan-950/25 via-[#111827]/85 to-[#0d1321]/90'
                      : ''
                  }`}
                >
                  {/* Featured ribbon */}
                  {mod.featured && (
                    <div className="mb-3 flex items-center justify-between rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                        Módulo Principal Integrado en Vivo
                      </span>
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>
                  )}

                  {/* Top Row: Icon + Badges + Favorite */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          isInternalLive
                            ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                            : 'border-orange-500/30 bg-orange-500/10 text-orange-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-400">
                          {mod.category}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${accessBadgeStyle(
                              mod.access
                            )}`}
                          >
                            {accessBadgeLabel(mod.access)}
                          </span>
                          <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {mod.version}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleFavorite(mod.id)}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2 text-slate-400 transition-colors hover:border-amber-400/40 hover:text-amber-300"
                      title={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          isFav ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-white">
                    {mod.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                    {mod.description}
                  </p>

                  {/* Tags */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {mod.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/[0.06] bg-[#090d16]/80 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-4">
                    <button
                      onClick={() => onLaunchModule(mod)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
                        unlocked
                          ? isInternalLive
                            ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110'
                            : 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/15 hover:brightness-110'
                          : 'border border-orange-500/35 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          {isInternalLive ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5" />
                          )}
                          <span>Abrir Aplicación</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Desbloquear {accessBadgeLabel(mod.access)}</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => onOpenTechSheet(mod)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
                    >
                      <FileText className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Ficha Técnica</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
