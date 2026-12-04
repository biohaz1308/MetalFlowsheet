import React, { useState } from 'react';
import {
  Menu,
  X,
  LogIn,
  ArrowRight,
  Crown,
  ShieldCheck,
  User,
  Sparkles,
  LogOut,
  Workflow,
  ChevronDown,
} from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onLaunchMetalFlow: () => void;
}

const NAV_LINKS = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Módulos', href: '#modulos' },
  { label: 'Nosotros', href: '#nosotros' },
  { label: 'Planes', href: '#planes' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contacto', href: '#contacto' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenAccount,
  onLaunchMetalFlow,
}) => {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const planBadge =
    user?.plan === 'enterprise'
      ? { label: 'Enterprise', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' }
      : user?.plan === 'pro'
      ? { label: 'Pro', cls: 'bg-orange-500/15 text-orange-300 border-orange-500/35' }
      : { label: 'Free', cls: 'bg-slate-700/60 text-slate-300 border-white/10' };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#090d16]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#inicio" className="group flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/40 bg-gradient-to-br from-orange-500/20 via-[#111827] to-cyan-500/20 shadow-lg shadow-orange-500/10">
            <span className="font-display text-sm font-extrabold tracking-tight text-white">
              {BRAND_CONFIG.shortBadge}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090d16] bg-cyan-400" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-extrabold tracking-tight text-white leading-none">
              {BRAND_CONFIG.name}
              <span className="ml-1 text-orange-400">{BRAND_CONFIG.accentName}</span>
            </span>
            <span className="font-mono text-[10px] tracking-wider text-slate-400 uppercase mt-0.5">
              Mineral Engineering Hub
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-2.5 xl:px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {user ? (
            <div className="relative flex items-center gap-2">
              <button
                onClick={onLaunchMetalFlow}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 xl:px-3 py-2 text-xs font-semibold text-cyan-300 transition-all hover:bg-cyan-500/20 hover:text-cyan-200"
              >
                <Workflow className="h-3.5 w-3.5 shrink-0" />
                <span>MetalFlow</span>
              </button>

              <button
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-xl border border-white/[0.09] bg-[#111827]/90 px-3 py-1.5 text-left transition-colors hover:border-orange-500/40"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name || 'Usuario'}
                    className="h-7 w-7 rounded-full border border-white/15 object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-xs font-bold text-white">
                    {(user.name || user.email || 'I').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="max-w-[115px] truncate text-xs font-semibold text-white leading-tight">
                    {user.name || 'Ingeniero'}
                  </span>
                  <span
                    className={`mt-0.5 inline-flex w-fit items-center gap-1 rounded border px-1.5 py-0 font-mono text-[10px] font-semibold uppercase ${planBadge.cls}`}
                  >
                    {user.plan !== 'free' && <Crown className="h-2.5 w-2.5" />}
                    {planBadge.label}
                  </span>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-60 rounded-xl border border-white/10 bg-[#0d1321] p-2 shadow-2xl">
                    <div className="border-b border-white/[0.08] px-3 py-2.5">
                      <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                      <p className="truncate font-mono text-[11px] text-slate-400">{user.email}</p>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenAccount();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
                      >
                        <User className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Mi Panel y Plan Activo</span>
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          onLaunchMetalFlow();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
                      >
                        <Workflow className="h-3.5 w-3.5 text-orange-400" />
                        <span>Ir a MetalFlow PFD</span>
                      </button>
                      <a
                        href="#planes"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-orange-300 hover:bg-orange-500/10"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Gestionar Suscripción</span>
                      </a>
                      <div className="my-1 border-t border-white/[0.08]" />
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07]"
              >
                <LogIn className="h-4 w-4 text-slate-400" />
                <span>Iniciar Sesión</span>
              </button>
              <a
                href="#modulos"
                className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-500/20 transition-all hover:brightness-110"
              >
                <span>Comenzar Ahora</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-200 lg:hidden"
          aria-label="Abrir menú"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0b101d] px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.05]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.08] pt-4">
            {user ? (
              <>
                <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#111827] px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-white">{user.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{user.email}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${planBadge.cls}`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {planBadge.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAccount();
                    }}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white"
                  >
                    Mi Panel
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      onLaunchMetalFlow();
                    }}
                    className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950"
                  >
                    Abrir MetalFlow
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Iniciar Sesión / Registro
                </button>
                <a
                  href="#modulos"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950"
                >
                  <span>Comenzar Ahora</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
