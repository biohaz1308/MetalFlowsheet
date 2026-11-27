import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Target,
  Plus,
  Trash2,
  RotateCcw,
  Check,
  Move,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Info,
} from 'lucide-react';
import { EquipmentDefinition, PortDefinition, PortPosition, PortType } from '../../types/equipment';
import { EQUIPMENT_CATALOG } from '../../data/equipmentCatalog';

interface PortEditorModalProps {
  isOpen: boolean;
  equipment: EquipmentDefinition | null;
  onClose: () => void;
  onSavePorts: (equipmentId: string, updatedPorts: PortDefinition[]) => void;
}

export const PortEditorModal: React.FC<PortEditorModalProps> = ({
  isOpen,
  equipment,
  onClose,
  onSavePorts,
}) => {
  const [ports, setPorts] = useState<PortDefinition[]>([]);
  const [selectedPortId, setSelectedPortId] = useState<string | null>(null);
  const [draggingPortId, setDraggingPortId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [mouseCoord, setMouseCoord] = useState<{ x: number; y: number } | null>(null);
  const [imgNaturalAspect, setImgNaturalAspect] = useState<number | null>(null);

  useEffect(() => {
    if (equipment) {
      setPorts(JSON.parse(JSON.stringify(equipment.ports || [])));
      setSelectedPortId(equipment.ports?.[0]?.id || null);
      setImgNaturalAspect(null);
    }
  }, [equipment]);

  if (!isOpen || !equipment) return null;

  // Equipment natural dimensions
  const eqWidth = equipment.defaultWidth || 100;
  const eqHeight = equipment.defaultHeight || 100;

  // Fit equipment into preview container maintaining 100% 1:1 aspect ratio
  const MAX_CANVAS_DIM = 280;
  const targetAspect = imgNaturalAspect || (eqWidth / eqHeight);
  let canvasWidth = 280;
  let canvasHeight = 280;
  if (targetAspect >= 1) {
    canvasWidth = 280;
    canvasHeight = Math.max(80, Math.round(280 / targetAspect));
  } else {
    canvasHeight = 280;
    canvasWidth = Math.max(80, Math.round(280 * targetAspect));
  }

  // Dragging a port on the canvas
  const handlePortMouseDown = (e: React.MouseEvent, portId: string) => {
    e.stopPropagation();
    setDraggingPortId(portId);
    setSelectedPortId(portId);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const currX = moveEvent.clientX - rect.left;
      const currY = moveEvent.clientY - rect.top;

      const clampedX = Math.max(0, Math.min(canvasWidth, currX));
      const clampedY = Math.max(0, Math.min(canvasHeight, currY));

      const xPercent = parseFloat(((clampedX / canvasWidth) * 100).toFixed(1));
      const yPercent = parseFloat(((clampedY / canvasHeight) * 100).toFixed(1));

      setPorts((prev) =>
        prev.map((p) => (p.id === portId ? { ...p, xPercent, yPercent } : p))
      );
    };

    const handleMouseUp = () => {
      setDraggingPortId(null);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const currX = Math.max(0, Math.min(canvasWidth, e.clientX - rect.left));
    const currY = Math.max(0, Math.min(canvasHeight, e.clientY - rect.top));
    setMouseCoord({
      x: parseFloat(((currX / canvasWidth) * 100).toFixed(1)),
      y: parseFloat(((currY / canvasHeight) * 100).toFixed(1)),
    });
  };

  const updatePort = (portId: string, patch: Partial<PortDefinition>) => {
    setPorts((prev) => prev.map((p) => (p.id === portId ? { ...p, ...patch } : p)));
  };

  const deletePort = (portId: string) => {
    setPorts((prev) => prev.filter((p) => p.id !== portId));
    if (selectedPortId === portId) {
      setSelectedPortId(null);
    }
  };

  const resetToFactory = () => {
    const original = EQUIPMENT_CATALOG.find((eq) => eq.id === equipment.id);
    if (original) {
      setPorts(JSON.parse(JSON.stringify(original.ports || [])));
    }
  };

  const handleSave = () => {
    onSavePorts(equipment.id, ports);
    onClose();
  };

  const selectedPort = ports.find((p) => p.id === selectedPortId);

  const getPositionIcon = (pos: PortPosition) => {
    switch (pos) {
      case 'left': return <ArrowLeft size={12} />;
      case 'right': return <ArrowRight size={12} />;
      case 'top': return <ArrowUp size={12} />;
      case 'bottom': return <ArrowDown size={12} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Target size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold tracking-wide">
                  Editor de Puntos de Agarre y Conexión
                </h2>
                <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded font-mono font-bold">
                  [{equipment.tagPrefix}]
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  {equipment.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Arrastra los puntos circulares o haz clic sobre el equipo para colocar las conexiones exactamente en las boquillas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body: Left interactive preview / Right port inspector */}
        <div className="flex flex-1 overflow-hidden divide-x divide-slate-200">
          {/* Left: Interactive Canvas Frame */}
          <div className="w-[360px] p-4 flex flex-col items-center justify-between bg-slate-50/60 shrink-0">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Move size={12} /> Vista Interactiva 1:1 ({equipment.defaultWidth}×{equipment.defaultHeight} px)
              </span>
              {mouseCoord && (
                <span className="font-mono text-[11px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                  X: {mouseCoord.x}% | Y: {mouseCoord.y}%
                </span>
              )}
            </div>

            {/* Preview Box Frame */}
            <div className="w-[320px] h-[320px] bg-white border border-slate-300 rounded-lg shadow-inner flex items-center justify-center p-3 relative overflow-visible">
              {/* Subtle background grid */}
              <div
                className="absolute inset-0 pointer-events-none opacity-25 rounded-lg"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #64748b 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />

              {/* Exact aspect-ratio interactive equipment canvas */}
              <div
                ref={canvasRef}
                onClick={() => setSelectedPortId(null)}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => setMouseCoord(null)}
                style={{ width: `${canvasWidth}px`, height: `${canvasHeight}px` }}
                className="relative bg-transparent border-2 border-dashed border-blue-500/80 rounded-xs select-none"
                title="Arrastra los puntos circulares o usa '+ Nuevo' para agregar boquillas"
              >
                {/* Equipment SVG / custom image rendered inside: fills 100% with exact aspect ratio */}
                <div className="w-full h-full pointer-events-none flex items-center justify-center">
                  {equipment.customSvg ? (
                    <img
                      src={equipment.customSvg}
                      alt={equipment.name}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        if (img.naturalWidth && img.naturalHeight) {
                          setImgNaturalAspect(img.naturalWidth / img.naturalHeight);
                        }
                      }}
                      className="w-full h-full object-contain pointer-events-none select-none"
                    />
                  ) : equipment.svgSymbol ? (
                    equipment.svgSymbol({
                      width: canvasWidth,
                      height: canvasHeight,
                      fillColor: '#FFFFFF',
                      strokeColor: '#1E293B',
                      strokeWidth: 2,
                    })
                  ) : (
                    <div className="text-xs text-slate-400 font-medium">Sin dibujo disponible</div>
                  )}
                </div>

                {/* Ports Overlay (Draggable Handles) */}
                {ports.map((port, idx) => {
                  const isSelected = port.id === selectedPortId;
                  const pxX = (port.xPercent / 100) * canvasWidth;
                  const pxY = (port.yPercent / 100) * canvasHeight;

                  let badgeColor = 'bg-blue-600 border-white text-white';
                  if (port.type === 'target') badgeColor = 'bg-emerald-600 border-white text-white';
                  if (port.type === 'source') badgeColor = 'bg-amber-600 border-white text-white';

                  return (
                    <div
                      key={port.id}
                      onMouseDown={(e) => handlePortMouseDown(e, port.id)}
                      style={{
                        left: `${pxX}px`,
                        top: `${pxY}px`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 cursor-grab active:cursor-grabbing flex items-center justify-center transition-transform ${
                        isSelected ? 'scale-125 ring-2 ring-blue-500 ring-offset-1' : 'hover:scale-110'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border-2 ${badgeColor} shadow-md flex items-center justify-center text-[10px] font-bold`}
                      >
                        {idx + 1}
                      </div>
                      {/* Tooltip label (smart alignment to prevent edge clipping and circle overlap) */}
                      <div
                        className={`absolute bg-slate-900/90 text-white text-[9px] px-1.5 py-0.5 rounded shadow whitespace-nowrap pointer-events-none z-40 ${
                          port.yPercent < 20 ? 'top-6' : '-top-7'
                        } ${
                          port.xPercent < 25
                            ? 'left-0 translate-x-0'
                            : port.xPercent > 75
                            ? 'right-0 translate-x-0'
                            : 'left-1/2 -translate-x-1/2'
                        }`}
                      >
                        {port.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[10px] text-slate-500 text-center mt-2 leading-tight">
              Tip: Arrastra los círculos numerados para ajustar su posición milimétrica o pulsa "+ Nuevo" para agregar otra boquilla.
            </p>
          </div>

          {/* Right: Ports List & Inspector */}
          <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Target size={14} className="text-blue-600" />
                  Lista de Puntos de Conexión ({ports.length})
                </h3>
                <button
                  onClick={() => {
                    const newPort: PortDefinition = {
                      id: `port_${Date.now()}`,
                      name: `Puerto ${ports.length + 1}`,
                      type: 'both',
                      position: 'left',
                      xPercent: 0,
                      yPercent: 50,
                    };
                    setPorts((prev) => [...prev, newPort]);
                    setSelectedPortId(newPort.id);
                  }}
                  className="px-2 py-1 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus size={12} />
                  <span>Nuevo</span>
                </button>
              </div>

              {/* Port list accordion items */}
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {ports.map((port, idx) => {
                  const isSelected = port.id === selectedPortId;
                  return (
                    <div
                      key={port.id}
                      onClick={() => setSelectedPortId(port.id)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-xs text-slate-800">{port.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-500">
                            {port.xPercent}%, {port.yPercent}%
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deletePort(port.id);
                            }}
                            className="text-slate-300 hover:text-red-600 p-0.5 rounded transition-colors"
                            title="Eliminar puerto"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Selected Port Detailed Controls */}
                      {isSelected && (
                        <div className="mt-3 pt-2.5 border-t border-blue-200/60 space-y-2">
                          <div>
                            <label className="text-[10px] text-slate-500 block mb-0.5">Nombre</label>
                            <input
                              type="text"
                              value={port.name}
                              onChange={(e) => updatePort(port.id, { name: e.target.value })}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-800 outline-none focus:border-blue-500 font-medium"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-0.5">
                                Dirección de salida
                              </label>
                              <select
                                value={port.position}
                                onChange={(e) =>
                                  updatePort(port.id, { position: e.target.value as PortPosition })
                                }
                                className="w-full bg-white border border-slate-300 rounded px-1.5 py-1 text-xs outline-none"
                              >
                                <option value="left">Izquierda (Left)</option>
                                <option value="right">Derecha (Right)</option>
                                <option value="top">Arriba (Top)</option>
                                <option value="bottom">Abajo (Bottom)</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[10px] text-slate-500 block mb-0.5">Tipo</label>
                              <select
                                value={port.type}
                                onChange={(e) =>
                                  updatePort(port.id, { type: e.target.value as PortType })
                                }
                                className="w-full bg-white border border-slate-300 rounded px-1.5 py-1 text-xs outline-none"
                              >
                                <option value="target">Entrada (Target)</option>
                                <option value="source">Salida (Source)</option>
                                <option value="both">Entrada / Salida (Ambos)</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-500 block">X (%)</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={port.xPercent}
                                onChange={(e) =>
                                  updatePort(port.id, { xPercent: parseFloat(e.target.value) || 0 })
                                }
                                className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-xs font-mono outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 block">Y (%)</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={port.yPercent}
                                onChange={(e) =>
                                  updatePort(port.id, { yPercent: parseFloat(e.target.value) || 0 })
                                }
                                className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-xs font-mono outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={resetToFactory}
                className="px-2.5 py-1.5 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded text-xs font-medium flex items-center gap-1 transition-colors"
                title="Restablecer puertos originales del catálogo"
              >
                <RotateCcw size={12} />
                <span>Restablecer</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Check size={14} />
                  <span>Guardar Puntos de Agarre</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
