import React, { useState, useEffect, useRef } from 'react';
import {
  FolderKanban,
  Search,
  Plus,
  Upload,
  Download,
  Copy,
  Trash2,
  ExternalLink,
  Calendar,
  X,
  FileText,
  Save,
  Check,
  MoreVertical,
  Edit2,
  Star,
  Link as LinkIcon,
  Layers,
  ChevronDown,
} from 'lucide-react';
import {
  SavedProject,
  getProjectsLibrary,
  saveProjectToLibrary,
  deleteProjectFromLibrary,
  duplicateProjectInLibrary,
  renameProjectInLibrary,
  exportProjectAsJsonFile,
  importProjectFromFile,
} from '../../utils/storageUtils';
import { ProjectData } from '../../utils/exportUtils';

interface ProjectLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: ProjectData;
  onLoadProject: (projectData: ProjectData) => void;
  onNewFlowsheet: () => void;
}

export const ProjectLibraryModal: React.FC<ProjectLibraryModalProps> = ({
  isOpen,
  onClose,
  currentProject,
  onLoadProject,
  onNewFlowsheet,
}) => {
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshLibrary = () => {
    setProjects(getProjectsLibrary());
  };

  useEffect(() => {
    if (isOpen) {
      refreshLibrary();
      setActiveMenuId(null);
      setRenamingId(null);
    }
  }, [isOpen]);

  // Close context dropdown on outside click
  useEffect(() => {
    const handleGlobalClick = () => {
      if (activeMenuId) setActiveMenuId(null);
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [activeMenuId]);

  if (!isOpen) return null;

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.circuitType && p.circuitType.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSaveCurrent = () => {
    saveProjectToLibrary(currentProject);
    refreshLibrary();
    setSaveSuccessMsg('¡Flowsheet actual guardado en tu biblioteca!');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleOpen = (project: SavedProject) => {
    onLoadProject(project.data);
    onClose();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de eliminar el diagrama "${name}"?`)) {
      const updated = deleteProjectFromLibrary(id);
      setProjects(updated);
      setActiveMenuId(null);
    }
  };

  const handleDuplicate = (id: string) => {
    duplicateProjectInLibrary(id);
    refreshLibrary();
    setActiveMenuId(null);
    setSaveSuccessMsg('¡Copia del flowsheet creada con éxito!');
    setTimeout(() => setSaveSuccessMsg(null), 2500);
  };

  const handleStartRename = (project: SavedProject) => {
    setRenamingId(project.id);
    setRenameValue(project.name);
    setActiveMenuId(null);
  };

  const handleSaveRename = (id: string) => {
    if (renameValue.trim()) {
      renameProjectInLibrary(id, renameValue.trim());
      refreshLibrary();
    }
    setRenamingId(null);
  };

  const handleDownload = (project: SavedProject) => {
    exportProjectAsJsonFile(project.data, project.name);
    setActiveMenuId(null);
  };

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const importedData = await importProjectFromFile(file);
      saveProjectToLibrary(importedData, file.name.replace(/\.(json|metalflow)$/i, ''));
      refreshLibrary();
      setSaveSuccessMsg(`¡Archivo "${file.name}" importado a la biblioteca!`);
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(`Error al importar archivo: ${err?.message || 'Formato inválido'}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Helper to render schematic thumbnail SVG from actual nodes/edges
  const renderFlowsheetThumbnail = (project: SavedProject) => {
    const nodes = project.data?.nodes || [];
    const edges = project.data?.edges || [];

    if (nodes.length === 0) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-300">
          <FileText size={28} />
          <span className="text-[10px] mt-1 text-slate-400">Diagrama en blanco</span>
        </div>
      );
    }

    // Compute bounding box
    const xs = nodes.map((n) => n.position?.x ?? 0);
    const ys = nodes.map((n) => n.position?.y ?? 0);
    const minX = Math.min(...xs, 0);
    const maxX = Math.max(...xs, 1000);
    const minY = Math.min(...ys, 0);
    const maxY = Math.max(...ys, 600);
    const spanX = Math.max(maxX - minX + 200, 400);
    const spanY = Math.max(maxY - minY + 200, 250);

    return (
      <svg
        viewBox={`${minX - 50} ${minY - 50} ${spanX} ${spanY}`}
        className="w-full h-full pointer-events-none p-2 bg-white"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Draw edges as subtle orthogonal or direct lines */}
        {edges.map((e, idx) => {
          const srcNode = nodes.find((n) => n.id === e.source);
          const tgtNode = nodes.find((n) => n.id === e.target);
          if (!srcNode || !tgtNode) return null;
          const x1 = srcNode.position.x + 35;
          const y1 = srcNode.position.y + 25;
          const x2 = tgtNode.position.x + 35;
          const y2 = tgtNode.position.y + 25;
          const midX = (x1 + x2) / 2;
          return (
            <path
              key={`th_e_${idx}`}
              d={`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}

        {/* Draw nodes as technical equipment icons/blocks */}
        {nodes.map((n, idx) => {
          const isTitle = n.type === 'titleblock';
          if (isTitle) return null;
          const isShape = n.type === 'shape';
          const nodeW = isShape ? 70 : 55;
          const nodeH = isShape ? 45 : 45;
          return (
            <g key={`th_n_${idx}`} transform={`translate(${n.position.x}, ${n.position.y})`}>
              <rect
                width={nodeW}
                height={nodeH}
                rx="4"
                fill="#F8FAFC"
                stroke="#334155"
                strokeWidth="3"
              />
              <line x1={nodeW * 0.2} y1={nodeH * 0.5} x2={nodeW * 0.8} y2={nodeH * 0.5} stroke="#64748B" strokeWidth="2" />
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Header (Lucidchart inspired) */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md">
              <FolderKanban size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold flex items-center gap-2 leading-tight">
                Biblioteca de Diagramas y Flowsheets
              </h2>
              <p className="text-[11px] text-slate-300">
                Abre, renombra, duplica, exporta y gestiona tus proyectos metalúrgicos.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Toolbar Bar */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar en la biblioteca (nombre, circuito, área)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:border-blue-500 font-medium"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Save current project to library */}
            <button
              onClick={handleSaveCurrent}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              title="Guardar el diagrama actual que tienes en el lienzo"
            >
              <Save size={13} />
              <span>Guardar Actual</span>
            </button>

            {/* Import file (.metalflow / .json) */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".json,.metalflow"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Importar archivo desde tu computadora"
            >
              <Upload size={13} className="text-blue-600" />
              <span>Subir Archivo</span>
            </button>

            {/* New flowsheet */}
            <button
              onClick={() => {
                onClose();
                onNewFlowsheet();
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200"
            >
              <Plus size={13} />
              <span>Nuevo en Blanco</span>
            </button>
          </div>
        </div>

        {/* Success toast notification */}
        {saveSuccessMsg && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-in fade-in">
            <Check size={14} className="text-emerald-600" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Projects Cards Grid (Lucidchart style) */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-100/60">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-3 px-1">
            <span>Todos los Documentos ({filteredProjects.length})</span>
            <span className="text-[11px] font-normal text-slate-400">
              Pasa el cursor sobre una tarjeta para abrir o presiona ⋮ para opciones
            </span>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300 p-8">
              <FileText size={40} className="mx-auto text-slate-300 mb-2" />
              <h4 className="text-sm font-bold text-slate-700">No hay diagramas disponibles</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                {searchTerm
                  ? 'No hay diagramas que coincidan con la búsqueda.'
                  : 'Pulsa "Guardar Actual" o "Nuevo en Blanco" para comenzar tu colección.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProjects.map((proj) => {
                const isMenuOpen = activeMenuId === proj.id;
                const isFavorite = !!favorites[proj.id];
                const dateStr = new Date(proj.updatedAt).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={proj.id}
                    className="bg-white border border-slate-200 hover:border-blue-500 rounded-xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group relative"
                  >
                    {/* Card Header: Status & Actions */}
                    <div className="p-2.5 pb-1 flex items-center justify-between text-[11px] border-b border-slate-100 bg-slate-50/50">
                      {/* Status badge: Borrador / Solo lectura */}
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                        <span className="text-slate-600 font-semibold text-[10px]">Borrador</span>
                      </div>

                      {/* Favorite star */}
                      <button
                        onClick={(e) => handleToggleFavorite(proj.id, e)}
                        className={`p-1 rounded transition-colors ${
                          isFavorite ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'
                        }`}
                        title={isFavorite ? 'Quitar de favoritos' : 'Marcar favorito'}
                      >
                        <Star size={13} fill={isFavorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    {/* Flowsheet Mini Preview Thumbnail */}
                    <div
                      onClick={() => handleOpen(proj)}
                      className="h-36 w-full bg-slate-50 relative cursor-pointer overflow-hidden border-b border-slate-100 flex items-center justify-center group-hover:bg-blue-50/20 transition-colors"
                      title="Haz clic para abrir este flowsheet"
                    >
                      {renderFlowsheetThumbnail(proj)}

                      {/* Hover Overlay: Big Black Open Button (Just like reference image) */}
                      <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpen(proj);
                          }}
                          className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg flex items-center gap-1.5 transition-transform group-hover:scale-105"
                        >
                          <ExternalLink size={13} />
                          <span>Abrir</span>
                        </button>
                      </div>
                    </div>

                    {/* Card Body & Title */}
                    <div className="p-3">
                      {/* Title: Inline rename if active, otherwise click to open */}
                      {renamingId === proj.id ? (
                        <div className="flex items-center gap-1 mb-1">
                          <input
                            type="text"
                            value={renameValue}
                            autoFocus
                            onChange={(e) => setRenameValue(e.target.value)}
                            onBlur={() => handleSaveRename(proj.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(proj.id);
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            className="w-full text-xs font-bold border border-blue-500 rounded px-1.5 py-0.5 outline-none bg-white shadow-xs"
                          />
                        </div>
                      ) : (
                        <h3
                          onClick={() => handleOpen(proj)}
                          className="text-xs font-bold text-slate-800 line-clamp-1 hover:text-blue-600 cursor-pointer transition-colors"
                          title={proj.name}
                        >
                          {proj.name}
                        </h3>
                      )}

                      {/* Metadata */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                        <span>{dateStr}</span>
                        <span>
                          {proj.nodeCount} eq. · {proj.edgeCount} lín.
                        </span>
                      </div>
                    </div>

                    {/* Card Bottom Footer: Open button & Three Dots Context Menu */}
                    <div className="px-3 pb-2.5 pt-1 border-t border-slate-100 flex items-center justify-between relative">
                      <button
                        onClick={() => handleOpen(proj)}
                        className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                      >
                        <span>Abrir</span>
                      </button>

                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(isMenuOpen ? null : proj.id);
                          }}
                          className={`p-1 rounded-md text-slate-500 hover:bg-slate-100 transition-colors ${
                            isMenuOpen ? 'bg-slate-200 text-slate-800' : ''
                          }`}
                          title="Más opciones del diagrama"
                        >
                          <MoreVertical size={14} />
                        </button>

                        {/* Lucidchart-style Contextual Dropdown Menu */}
                        {isMenuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 bottom-full mb-1 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 text-xs text-slate-700 animate-in fade-in zoom-in-95"
                          >
                            <button
                              onClick={() => handleOpen(proj)}
                              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-700 text-left font-medium transition-colors"
                            >
                              <ExternalLink size={13} className="text-slate-400" />
                              <span>Abrir</span>
                            </button>

                            <button
                              onClick={() => handleDuplicate(proj.id)}
                              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-700 text-left font-medium transition-colors"
                            >
                              <Copy size={13} className="text-slate-400" />
                              <span>Hacer una copia</span>
                            </button>

                            <button
                              onClick={() => handleStartRename(proj)}
                              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-700 text-left font-medium transition-colors"
                            >
                              <Edit2 size={13} className="text-slate-400" />
                              <span>Renombrar</span>
                            </button>

                            <button
                              onClick={() => handleDownload(proj)}
                              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-blue-50 hover:text-blue-700 text-left font-medium transition-colors"
                            >
                              <Download size={13} className="text-slate-400" />
                              <span>Exportar archivo (.metalflow)</span>
                            </button>

                            <div className="h-px bg-slate-100 my-1" />

                            <button
                              onClick={() => handleDelete(proj.id, proj.name)}
                              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-red-50 text-red-600 text-left font-medium transition-colors"
                            >
                              <Trash2 size={13} />
                              <span>Mover a la papelera</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Los archivos descargados en formato <strong className="text-slate-700">.metalflow</strong> son 100% compatibles y editables.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
