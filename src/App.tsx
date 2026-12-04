import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { Loader2, Workflow } from 'lucide-react';
import { PortalApp } from './portal/PortalApp';

// Carga diferida (Code Splitting) del módulo MetalFlow:
// El portal principal carga ultraligero y el motor CAD + PDF/PPTX solo se descarga al abrir MetalFlow.
const MetalFlowApp = lazy(() => import('./MetalFlowApp'));

function normalizePath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean.toLowerCase();
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (normalized !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', normalized);
    }
    setPathname(normalized);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const isMetalFlowRoute =
    pathname === '/app/metalflow' || pathname === '/metalflow' || pathname === '/flowsheet';

  if (isMetalFlowRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-[#090d16] text-slate-200">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/35 bg-cyan-500/10 text-cyan-400">
              <Workflow className="h-7 w-7" />
            </div>
            <div className="flex items-center gap-2 font-mono text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
              <span>Inicializando MetalFlow Plant Flowsheet Studio...</span>
            </div>
          </div>
        }
      >
        <MetalFlowApp onBackToPortal={() => navigate('/')} />
      </Suspense>
    );
  }

  return <PortalApp onNavigate={navigate} />;
}
