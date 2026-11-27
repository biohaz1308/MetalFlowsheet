import React from 'react';

interface EngineeringTitleBlockProps {
  plantTitle: string;
  projectName: string;
  drawingNumber: string;
  revision: string;
}

export const EngineeringTitleBlock: React.FC<EngineeringTitleBlockProps> = ({
  plantTitle,
  projectName,
  drawingNumber,
  revision,
}) => {
  return (
    <div className="absolute bottom-6 right-6 z-10 bg-white/95 border-2 border-slate-900 shadow-lg text-[10px] font-sans w-80 select-none pointer-events-auto backdrop-blur-xs">
      {/* Header bar */}
      <div className="bg-slate-900 text-white px-2.5 py-1 font-bold flex justify-between items-center text-[11px]">
        <span>{plantTitle || 'PLANTA CONCENTRADORA'}</span>
        <span className="text-blue-300 font-mono text-[10px]">METALFLOW</span>
      </div>

      <div className="p-2 border-b border-slate-300">
        <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">Proyecto</div>
        <div className="font-bold text-slate-900 text-xs truncate">{projectName}</div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300">
        <div className="p-1.5">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">Tipo de Plano</div>
          <div className="font-semibold text-slate-800">FLOWSHEET PFD</div>
        </div>
        <div className="p-1.5">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold">Escala</div>
          <div className="font-semibold text-slate-800">S/E (ESQUEMÁTICO)</div>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-300">
        <div className="p-1.5">
          <div className="text-[9px] uppercase text-slate-500">N° Plano</div>
          <div className="font-mono font-bold text-slate-800 truncate">{drawingNumber || 'DWG-001'}</div>
        </div>
        <div className="p-1.5">
          <div className="text-[9px] uppercase text-slate-500">Rev.</div>
          <div className="font-mono font-bold text-blue-700">{revision || 'Rev 0'}</div>
        </div>
        <div className="p-1.5">
          <div className="text-[9px] uppercase text-slate-500">Fecha</div>
          <div className="font-mono text-slate-800">{new Date().toLocaleDateString()}</div>
        </div>
      </div>
    </div>
  );
};
