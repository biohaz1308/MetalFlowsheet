import React, { memo, useState, useEffect } from 'react';
import { NodeProps, Handle, Position, NodeResizer } from '@xyflow/react';
import { TitleBlockNodeData } from '../../types/equipment';
import { FileSpreadsheet, Building2 } from 'lucide-react';

export const TitleBlockNode: React.FC<NodeProps> = memo(({
  id,
  data,
  selected,
}) => {
  const nodeData = (data as unknown as TitleBlockNodeData) || {
    plantTitle: 'PLANTA CONCENTRADORA MINERA',
    companyLogoText: 'METALFLOW',
    projectName: 'Flowsheet Molienda y Clasificación',
    drawingType: 'FLOWSHEET PFD',
    scale: 'S/E (ESQUEMÁTICO)',
    drawingNumber: 'DWG-MET-001',
    revision: 'Rev B',
    date: new Date().toLocaleDateString(),
    designedBy: 'Ing. Metalurgista',
    approvedBy: 'Superintendencia Planta',
    customFields: [],
  };

  const [dimensions, setDimensions] = useState({
    width: nodeData.width || 340,
    height: nodeData.height || 180,
  });

  useEffect(() => {
    if (nodeData.width && nodeData.height) {
      setDimensions({ width: nodeData.width, height: nodeData.height });
    }
  }, [nodeData.width, nodeData.height]);

  const headerBg = nodeData.headerBg || '#0F172A'; // Dark navy
  const headerTextColor = nodeData.headerTextColor || '#FFFFFF';
  const borderColor = nodeData.borderColor || '#0F172A';

  return (
    <div
      style={{
        width: dimensions.width,
        minWidth: 260,
        backgroundColor: nodeData.cellBgColor || '#FFFFFF',
        borderColor: borderColor,
        fontFamily: nodeData.fontFamily || 'Inter, sans-serif',
        fontSize: nodeData.fontSize ? `${nodeData.fontSize}px` : undefined,
        fontWeight: nodeData.fontBold ? 700 : undefined,
        fontStyle: nodeData.fontItalic ? 'italic' : 'normal',
        textDecoration: nodeData.fontUnderline ? 'underline' : 'none',
        color: nodeData.textColor || '#1E293B',
      }}
      className={`relative select-none border-2 shadow-xl transition-all rounded-xs backdrop-blur-xs ${
        selected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      }`}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={260}
        minHeight={140}
        lineClassName="border-blue-500 border-dashed"
        handleClassName="h-2 w-2 bg-white border border-blue-600 rounded-sm"
        onResize={(_, params) => {
          setDimensions({ width: params.width, height: params.height });
        }}
        onResizeEnd={(_, params) => {
          window.dispatchEvent(
            new CustomEvent('metalflow:update-node-data', {
              detail: {
                id,
                data: {
                  width: params.width,
                  height: params.height,
                },
              },
            })
          );
        }}
      />

      {/* Connection Handles */}
      <Handle type="target" position={Position.Top} id="top" className="opacity-0 group-hover:opacity-100" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="opacity-0 group-hover:opacity-100" />
      <Handle type="target" position={Position.Left} id="left" className="opacity-0 group-hover:opacity-100" />
      <Handle type="source" position={Position.Right} id="right" className="opacity-0 group-hover:opacity-100" />

      {/* Header bar: Plant Title & MetalFlow logo */}
      <div
        style={{ backgroundColor: headerBg, color: headerTextColor }}
        className="px-3 py-1.5 font-bold flex justify-between items-center text-xs tracking-wider"
      >
        <div className="flex items-center gap-1.5 truncate">
          <Building2 size={13} className="text-blue-400 shrink-0" />
          <span className="truncate uppercase font-black">{nodeData.plantTitle || 'PLANTA CONCENTRADORA MINERA'}</span>
        </div>
        <span className="text-blue-300 font-mono text-[11px] tracking-widest font-black shrink-0 ml-2">
          {nodeData.companyLogoText || 'METALFLOW'}
        </span>
      </div>

      {/* Project Name Row */}
      <div className="p-2.5 border-b border-slate-300 bg-white">
        <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold truncate">
          {nodeData.projectNameLabel || 'Proyecto'}
        </div>
        <div className="font-extrabold text-slate-900 text-xs truncate mt-0.5" title={nodeData.projectName}>
          {nodeData.projectName || 'Flowsheet de Operación'}
        </div>
      </div>

      {/* Drawing Type & Scale */}
      <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300 text-[11px] bg-white">
        <div className="p-2">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold truncate">
            {nodeData.drawingTypeLabel || 'Tipo de Plano'}
          </div>
          <div className="font-bold text-slate-800 truncate">{nodeData.drawingType || 'FLOWSHEET PFD'}</div>
        </div>
        <div className="p-2">
          <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold truncate">
            {nodeData.scaleLabel || 'Escala'}
          </div>
          <div className="font-semibold text-slate-800 truncate">{nodeData.scale || 'S/E (ESQUEMÁTICO)'}</div>
        </div>
      </div>

      {/* Drawing Number, Revision, Date */}
      <div className="grid grid-cols-3 divide-x divide-slate-300 text-[11px] border-b border-slate-300 bg-white">
        <div className="p-2">
          <div className="text-[9px] uppercase text-slate-500 font-bold truncate">
            {nodeData.drawingNumberLabel || 'N° Plano'}
          </div>
          <div className="font-mono font-bold text-slate-900 truncate">{nodeData.drawingNumber || 'DWG-MET-001'}</div>
        </div>
        <div className="p-2">
          <div className="text-[9px] uppercase text-slate-500 font-bold truncate">
            {nodeData.revisionLabel || 'Rev.'}
          </div>
          <div className="font-mono font-bold text-blue-600 truncate">{nodeData.revision || 'Rev 0'}</div>
        </div>
        <div className="p-2">
          <div className="text-[9px] uppercase text-slate-500 font-bold truncate">
            {nodeData.dateLabel || 'Fecha'}
          </div>
          <div className="font-mono text-slate-700 truncate">{nodeData.date || new Date().toLocaleDateString()}</div>
        </div>
      </div>

      {/* Optional Designed By & Approved By */}
      {(nodeData.designedBy || nodeData.approvedBy) && (
        <div className="grid grid-cols-2 divide-x divide-slate-300 text-[10px] border-b border-slate-300 bg-white">
          <div className="px-2 py-1">
            <span className="text-[8px] uppercase text-slate-400 block font-bold truncate">
              {nodeData.designedByLabel || 'Diseñado por'}
            </span>
            <span className="font-medium text-slate-800 truncate block">{nodeData.designedBy || '—'}</span>
          </div>
          <div className="px-2 py-1">
            <span className="text-[8px] uppercase text-slate-400 block font-bold truncate">
              {nodeData.approvedByLabel || 'Aprobado por'}
            </span>
            <span className="font-medium text-slate-800 truncate block">{nodeData.approvedBy || '—'}</span>
          </div>
        </div>
      )}

      {/* Custom Fields (Dynamic metadata added by user) */}
      {nodeData.customFields && nodeData.customFields.length > 0 && (
        <div className="divide-y divide-slate-200 bg-slate-50/50 text-[10px]">
          {nodeData.customFields.map((field) => (
            <div key={field.id} className="px-2 py-1 flex items-center justify-between gap-2">
              <span className="text-slate-500 font-semibold uppercase text-[9px]">{field.label}:</span>
              <span className="font-bold text-slate-800 text-right truncate">{field.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Selection indicator tooltip */}
      {selected && (
        <div className="absolute -top-7 right-0 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded shadow pointer-events-none font-semibold flex items-center gap-1">
          <FileSpreadsheet size={10} />
          <span>Rótulo de Ingeniería (Edita a la derecha)</span>
        </div>
      )}
    </div>
  );
});

TitleBlockNode.displayName = 'TitleBlockNode';
