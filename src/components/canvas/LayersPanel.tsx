import React, { useState } from 'react';
import {
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Plus,
  Trash2,
  X,
  Focus,
  Check,
  Pencil,
} from 'lucide-react';
import { FlowsheetLayer } from '../../types/equipment';
import { Node, Edge } from '@xyflow/react';

interface LayersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  layers: FlowsheetLayer[];
  activeLayerId: string;
  onSelectActiveLayer: (layerId: string) => void;
  onToggleLayerVisibility: (layerId: string) => void;
  onToggleLayerLock: (layerId: string) => void;
  onFocusBasePlusLayer: (layerId: string) => void;
  onShowAllLayers: () => void;
  onAddLayer: (name: string, color: string, description?: string) => void;
  onDeleteLayer: (layerId: string) => void;
  onRenameLayer: (layerId: string, newName: string) => void;
  nodes: Node[];
  edges: Edge[];
  showStages?: boolean;
  stageCount?: number;
  onToggleStages?: () => void;
}

const LAYER_COLORS = [
  '#7C3AED', // Violeta (Reactivos)
  '#0284C7', // Azul Agua
  '#0891B2', // Cyan (Instrumentación / Aire)
  '#D97706', // Ámbar (Electricidad)
  '#DC2626', // Rojo (Sensores / Desgaste)
  '#059669', // Esmeralda (Ambiental / Seguridad)
  '#DB2777', // Magenta (Mantenimiento)
  '#475569', // Gris Técnico
];

export const LayersPanel: React.FC<LayersPanelProps> = ({
  isOpen,
  onClose,
  layers,
  activeLayerId,
  onSelectActiveLayer,
  onToggleLayerVisibility,
  onToggleLayerLock,
  onFocusBasePlusLayer,
  onShowAllLayers,
  onAddLayer,
  onDeleteLayer,
  onRenameLayer,
  nodes,
  edges,
  showStages = true,
  stageCount = 0,
  onToggleStages,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LAYER_COLORS[0]);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!isOpen) return null;

  const activeLayer = layers.find((l) => l.id === activeLayerId) || layers[0];

  const getLayerCounts = (layerId: string) => {
    const nodeCount = nodes.filter(
      (n) => ((n.data as any)?.layerId || 'layer_base') === layerId && n.type !== 'titleblock'
    ).length;
    const edgeCount = edges.filter(
      (e) => ((e.data as any)?.layerId || 'layer_base') === layerId
    ).length;
    return { nodeCount, edgeCount };
  };

  const handleCreateLayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddLayer(newName.trim(), newColor, 'Capa personalizada del flowsheet');
    setNewName('');
    setIsAdding(false);
  };

  const handleCommitRename = (layerId: string) => {
    if (editingName.trim()) {
      onRenameLayer(layerId, editingName.trim());
    }
    setEditingLayerId(null);
  };

  return (
    <div className="metalflow-no-export absolute top-3 right-3 z-[80] w-80 max-w-[calc(100vw-24px)] bg-white/98 backdrop-blur-md rounded-xl shadow-2xl border border-slate-200 flex flex-col max-h-[calc(100%-24px)] select-none animate-in fade-in slide-in-from-top-2 duration-150">
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-slate-900 text-white rounded-t-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers size={15} className="text-blue-400" />
          <div>
            <h3 className="text-xs font-bold tracking-wide leading-tight">
              Capas del Flowsheet (Layers)
            </h3>
            <p className="text-[10px] text-slate-300 leading-tight">
              Superpone reactivos, instrumentación, electricidad o sensores
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          title="Cerrar panel de capas"
        >
          <X size={15} />
        </button>
      </div>

      {/* Active Drawing Layer Banner */}
      {activeLayer && (
        <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-slate-500 shrink-0">Dibujando en:</span>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white shadow-xs"
              style={{ backgroundColor: activeLayer.color }}
            />
            <span className="font-bold text-slate-800 truncate">{activeLayer.name}</span>
          </div>
          <button
            onClick={onShowAllLayers}
            className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 hover:underline shrink-0 cursor-pointer"
            title="Hacer visibles todas las capas"
          >
            Ver todas
          </button>
        </div>
      )}

      {/* Layer List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {layers.map((layer) => {
          const isActive = layer.id === activeLayerId;
          const { nodeCount, edgeCount } = getLayerCounts(layer.id);

          return (
            <div
              key={layer.id}
              onClick={() => onSelectActiveLayer(layer.id)}
              className={`group rounded-lg border p-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-50/70 border-blue-400 shadow-xs ring-1 ring-blue-400/30'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
              } ${!layer.visible ? 'opacity-65' : ''}`}
            >
              <div className="flex items-center justify-between gap-1.5">
                {/* Color Dot & Layer Name */}
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white shadow-xs"
                    style={{ backgroundColor: layer.color }}
                  />
                  {editingLayerId === layer.id ? (
                    <input
                      type="text"
                      value={editingName}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={() => handleCommitRename(layer.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCommitRename(layer.id);
                        if (e.key === 'Escape') setEditingLayerId(null);
                      }}
                      className="text-xs font-semibold text-slate-800 bg-white border border-blue-500 rounded px-1.5 py-0.5 w-full outline-none"
                    />
                  ) : (
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {layer.name}
                        </span>
                        {layer.isBase && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 bg-blue-100 text-blue-700 rounded shrink-0">
                            Base
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span>{nodeCount} eq · {edgeCount} lín</span>
                        {isActive && (
                          <span className="text-blue-600 font-semibold">• Activa</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls: Focus (Base + This), Eye, Lock, Rename/Delete */}
                <div
                  className="flex items-center gap-0.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!layer.isBase && (
                    <button
                      onClick={() => onFocusBasePlusLayer(layer.id)}
                      className="p-1 rounded text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
                      title={`Ver solo Flowsheet Base + "${layer.name}"`}
                    >
                      <Focus size={13} />
                    </button>
                  )}

                  <button
                    onClick={() => onToggleLayerVisibility(layer.id)}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      layer.visible
                        ? 'text-slate-700 hover:bg-slate-200/70'
                        : 'text-slate-400 bg-slate-100 hover:bg-slate-200'
                    }`}
                    title={layer.visible ? 'Ocultar esta capa' : 'Mostrar esta capa'}
                  >
                    {layer.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>

                  <button
                    onClick={() => onToggleLayerLock(layer.id)}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      layer.locked
                        ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/70'
                    }`}
                    title={
                      layer.locked
                        ? 'Desbloquear capa para editar'
                        : 'Bloquear capa (evita mover equipos por accidente)'
                    }
                  >
                    {layer.locked ? <Lock size={13} /> : <Unlock size={13} />}
                  </button>

                  {!layer.isBase && (
                    <>
                      <button
                        onClick={() => {
                          setEditingLayerId(layer.id);
                          setEditingName(layer.name);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                        title="Renombrar capa"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => onDeleteLayer(layer.id)}
                        className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                        title="Eliminar capa (los elementos pasarán a Flowsheet Base)"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Dedicated Toggle Row for Stage Frames (Hojas de Etapas) */}
        {onToggleStages && stageCount > 0 && (
          <div
            onClick={onToggleStages}
            className={`mt-2 rounded-lg border border-dashed p-2 transition-all cursor-pointer flex items-center justify-between gap-2 ${
              showStages
                ? 'bg-teal-50/60 border-teal-300 hover:bg-teal-50'
                : 'bg-slate-50 border-slate-300 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs border-2 border-dashed border-teal-600 shrink-0" />
                <span>Marcos de Etapas (Hojas)</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {stageCount} {stageCount === 1 ? 'etapa' : 'etapas'} · {showStages ? 'Visibles' : 'Ocultas'}
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStages();
              }}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                showStages
                  ? 'bg-white text-teal-700 hover:bg-teal-100 border border-teal-200'
                  : 'bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300'
              }`}
              title={showStages ? 'Ocultar marcos de etapas' : 'Mostrar marcos de etapas'}
            >
              {showStages ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
          </div>
        )}
      </div>

      {/* Add New Custom Layer Section */}
      <div className="p-2.5 border-t border-slate-200 bg-slate-50 rounded-b-xl">
        {isAdding ? (
          <form onSubmit={handleCreateLayer} className="space-y-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Aire Comprimido, Agua Fresca, Seguridad..."
              autoFocus
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg outline-none focus:border-blue-500"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {LAYER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                      newColor === c ? 'ring-2 ring-slate-900 scale-115 border-white' : 'border-white/80'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 rounded cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-md flex items-center gap-1 cursor-pointer"
                >
                  <Check size={12} /> Crear
                </button>
              </div>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-1.5 px-3 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <Plus size={14} />
            <span>Nueva Capa Personalizada</span>
          </button>
        )}
      </div>
    </div>
  );
};
