import React from 'react';
import { X, Settings, Check } from 'lucide-react';

interface PageSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageSize: 'A4' | 'A3' | 'Letter' | '16:9';
  onPageSizeChange: (size: 'A4' | 'A3' | 'Letter' | '16:9') => void;
  orientation: 'landscape' | 'portrait';
  onOrientationChange: (orientation: 'landscape' | 'portrait') => void;
  showTitleBlock: boolean;
  onToggleTitleBlock: () => void;
  plantTitle: string;
  onPlantTitleChange: (val: string) => void;
  drawingNumber: string;
  onDrawingNumberChange: (val: string) => void;
  revision: string;
  onRevisionChange: (val: string) => void;
}

export const PageSettingsModal: React.FC<PageSettingsModalProps> = ({
  isOpen,
  onClose,
  pageSize,
  onPageSizeChange,
  orientation,
  onOrientationChange,
  showTitleBlock,
  onToggleTitleBlock,
  plantTitle,
  onPlantTitleChange,
  drawingNumber,
  onDrawingNumberChange,
  revision,
  onRevisionChange,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">
              Configuración de Página y Formato
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Format Selection */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              Tamaño de Lámina / Plano
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: '16:9', name: '16:9 Presentación (PPTX/Pantalla)', desc: 'Recomendado' },
                { id: 'A3', name: 'A3 Ingeniería (420 x 297 mm)', desc: 'Estándar PFD' },
                { id: 'A4', name: 'A4 Informe (297 x 210 mm)', desc: 'Reportes técnicos' },
                { id: 'Letter', name: 'Carta / Tabloide (ANSI B)', desc: 'Americana' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => onPageSizeChange(p.id as any)}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    pageSize === p.id
                      ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-500'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold text-slate-800">{p.name}</div>
                  <div className="text-[10px] text-slate-400">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Orientation */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">Orientación</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onOrientationChange('landscape')}
                className={`p-2 rounded-lg border text-center font-medium transition-all ${
                  orientation === 'landscape'
                    ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Horizontal (Landscape - Estándar)
              </button>
              <button
                onClick={() => onOrientationChange('portrait')}
                className={`p-2 rounded-lg border text-center font-medium transition-all ${
                  orientation === 'portrait'
                    ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Vertical (Portrait)
              </button>
            </div>
          </div>

          {/* Title Block (Cajetín) toggle & fields */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">
                Mostrar Cajetín de Ingeniería en Lienzo
              </span>
              <button
                onClick={onToggleTitleBlock}
                className={`w-9 h-5 rounded-full transition-colors p-0.5 ${
                  showTitleBlock ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    showTitleBlock ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {showTitleBlock && (
              <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                <div>
                  <label className="text-[10px] text-slate-500 block mb-0.5">Nombre de la Planta / Mina</label>
                  <input
                    type="text"
                    value={plantTitle}
                    onChange={(e) => onPlantTitleChange(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500 font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">N° de Plano (DWG No)</label>
                    <input
                      type="text"
                      value={drawingNumber}
                      onChange={(e) => onDrawingNumberChange(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">Revisión (Rev)</label>
                    <input
                      type="text"
                      value={revision}
                      onChange={(e) => onRevisionChange(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 border-t border-slate-100 flex justify-end bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
