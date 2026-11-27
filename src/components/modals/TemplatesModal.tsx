import React, { useState } from 'react';
import { X, BookOpen, Layers, Check, Sparkles } from 'lucide-react';
import { FLOWSHEET_TEMPLATES, FlowsheetTemplate } from '../../data/templates';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: FlowsheetTemplate) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const [selectedCircuit, setSelectedCircuit] = useState<string>('todos');

  if (!isOpen) return null;

  const circuits = ['todos', 'Conminución', 'Molienda', 'Flotación', 'Desaguado', 'Relaves'];

  const filtered = FLOWSHEET_TEMPLATES.filter((tpl) => {
    if (selectedCircuit === 'todos') return true;
    return tpl.circuitType.toLowerCase().includes(selectedCircuit.toLowerCase());
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <BookOpen size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Plantillas Metalúrgicas Preconfiguradas
              </h3>
              <p className="text-xs text-slate-500">
                Selecciona un flowsheet prediseñado con conexiones y parámetros técnicos listos para editar.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1.5 hover:bg-slate-200/50 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filter chips */}
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto bg-white">
          <span className="text-xs text-slate-500 font-medium mr-1">Filtrar:</span>
          {circuits.map((circ) => (
            <button
              key={circ}
              onClick={() => setSelectedCircuit(circ)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                selectedCircuit === circ
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {circ === 'todos' ? 'Todas las plantillas (10)' : circ}
            </button>
          ))}
        </div>

        {/* Template Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5 bg-slate-50/50">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-lg border border-slate-200 hover:border-blue-500 hover:shadow-md p-4 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                    {tpl.circuitType}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {tpl.nodes.length} equipos • {tpl.edges.length} flujos
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                  {tpl.name}
                </h4>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {tpl.description}
                </p>

                {/* Key equipment preview pills */}
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {tpl.nodes.slice(0, 5).map((n) => (
                    <span
                      key={n.id}
                      className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 font-mono"
                    >
                      {(n.data as any)?.tag || (n.data as any)?.name}
                    </span>
                  ))}
                  {tpl.nodes.length > 5 && (
                    <span className="text-[10px] text-slate-400 self-center">
                      +{tpl.nodes.length - 5} más
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onClose();
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Sparkles size={13} />
                  <span>Cargar Flowsheet</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
