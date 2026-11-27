import React, { useState, useEffect } from 'react';
import {
  X,
  Cloud,
  FilePlus,
  Trash2,
  FolderOpen,
  Calendar,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Lock,
  Layers,
  Save,
  Share2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { flowsheetService, SavedFlowsheet } from '../../services/flowsheetService';
import { Node, Edge } from '@xyflow/react';

interface MyProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentNodes: Node[];
  currentEdges: Edge[];
  currentProjectName: string;
  onLoadProject: (project: SavedFlowsheet) => void;
  onNewFlowsheet: () => void;
}

export const MyProjectsModal: React.FC<MyProjectsModalProps> = ({
  isOpen,
  onClose,
  currentNodes,
  currentEdges,
  currentProjectName,
  onLoadProject,
  onNewFlowsheet,
}) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<SavedFlowsheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const loadProjects = async () => {
    if (!user) return;
    setIsLoading(true);
    const { data, error } = await flowsheetService.list(user);
    if (error) setErrorMsg(error);
    setProjects(data || []);
    setIsLoading(false);
  };

  useEffect(() => {
    if (isOpen && user) {
      loadProjects();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const maxLimit = user?.maxFlowsheets || 2;
  const isAtLimit = projects.length >= maxLimit;

  const handleSaveCurrent = async (asNew: boolean = false) => {
    if (!user) return;
    setErrorMsg(null);
    setSaveSuccessMsg(null);

    const targetId = asNew ? undefined : activeProjectId || undefined;

    const result = await flowsheetService.save(
      {
        id: targetId,
        name: currentProjectName || 'Flowsheet Concentradora',
        nodes: currentNodes,
        edges: currentEdges,
      },
      user
    );

    if (result.error) {
      setErrorMsg(result.error);
    } else if (result.data) {
      setActiveProjectId(result.data.id);
      setSaveSuccessMsg(`¡Flowsheet "${result.data.name}" guardado en la nube!`);
      loadProjects();
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!user) return;
    if (!window.confirm(`¿Seguro que deseas eliminar el flowsheet "${name}" de la nube?`)) return;

    const result = await flowsheetService.delete(id, user);
    if (result.error) {
      setErrorMsg(result.error);
    } else {
      if (activeProjectId === id) setActiveProjectId(null);
      loadProjects();
    }
  };

  const handleOpen = (project: SavedFlowsheet) => {
    setActiveProjectId(project.id);
    onLoadProject(project);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Cloud size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Mis Flowsheets en la Nube</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  {user?.plan === 'pro' ? 'Plan Pro' : 'Plan Freemium'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Proyectos guardados y sincronizados con tu cuenta ({user?.email})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Freemium Limit Progress Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className="text-slate-700 flex items-center gap-1.5">
                <span>Almacenamiento de Proyectos:</span>
                <strong className={isAtLimit ? 'text-amber-600' : 'text-blue-600'}>
                  {projects.length} de {maxLimit} usados
                </strong>
              </span>
              <span className="text-[11px] text-slate-500">
                {isAtLimit ? 'Límite Gratuito Alcanzado' : `${maxLimit - projects.length} disponible(s)`}
              </span>
            </div>

            {/* Visual Bar */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden flex">
              <div
                className={`h-full transition-all duration-300 ${
                  isAtLimit ? 'bg-amber-500' : 'bg-blue-600'
                }`}
                style={{ width: `${Math.min(100, (projects.length / maxLimit) * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeProjectId ? (
              <>
                <button
                  onClick={() => handleSaveCurrent(false)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  title="Actualizar este proyecto con los cambios del lienzo"
                >
                  <Save size={13} />
                  <span>Guardar Cambios</span>
                </button>
                <button
                  onClick={() => handleSaveCurrent(true)}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 border border-slate-300 transition-colors cursor-pointer"
                  title="Guardar como un nuevo proyecto independiente"
                >
                  <FilePlus size={13} />
                  <span>Guardar Como Nuevo</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => handleSaveCurrent(true)}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer shrink-0"
                title="Guardar el estado actual del lienzo como un nuevo proyecto en la nube"
              >
                <Save size={14} />
                <span>Guardar Lienzo Actual</span>
              </button>
            )}
          </div>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div className="mx-5 mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1">{errorMsg}</div>
          </div>
        )}

        {saveSuccessMsg && (
          <div className="mx-5 mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Projects Grid / List */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Cargando tus proyectos en la nube...
            </div>
          ) : projects.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <Cloud size={28} />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Aún no tienes flowsheets en la nube</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Haz clic en <strong>"Guardar Lienzo Actual"</strong> arriba para guardar tu primer proyecto en tu cuenta.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {projects.map((proj) => {
                const nodeCount = proj.nodes?.length || 0;
                const edgeCount = proj.edges?.length || 0;
                const dateStr = new Date(proj.updated_at).toLocaleDateString('es-ES', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={proj.id}
                    className="p-4 bg-white border border-slate-200 hover:border-blue-400 rounded-2xl shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                          {proj.name}
                        </h4>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold shrink-0">
                          {nodeCount} equipos
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-4">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          <span>{dateStr}</span>
                        </span>
                        <span>•</span>
                        <span>{edgeCount} líneas</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleOpen(proj)}
                        className="flex-1 py-1.5 px-3 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <FolderOpen size={13} />
                        <span>Abrir en Lienzo</span>
                      </button>

                      <button
                        onClick={() => handleDelete(proj.id, proj.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar de la nube"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upgrade to Pro Banner if at limit */}
          {isAtLimit && (
            <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between gap-4 shadow-md">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <Sparkles size={14} />
                  <span>¿Necesitas más proyectos?</span>
                </div>
                <h4 className="text-sm font-bold">Actualiza a MetalFlow Pro</h4>
                <p className="text-xs text-slate-300">
                  Desbloquea <strong>Flowsheets ilimitados</strong>, exportación sin marcas de agua y <strong>colaboración en tiempo real</strong>.
                </p>
              </div>

              <button
                onClick={() => alert('Próximamente: Integración con suscripción Stripe Pro.')}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md transition-all shrink-0 cursor-pointer"
              >
                Ver Planes Pro
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Los diagramas se sincronizan de forma segura con encriptación SSL.</span>
          <button
            onClick={() => {
              setActiveProjectId(null);
              onNewFlowsheet();
              onClose();
            }}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FilePlus size={14} />
            <span>Nuevo Diagrama en Blanco</span>
          </button>
        </div>
      </div>
    </div>
  );
};
