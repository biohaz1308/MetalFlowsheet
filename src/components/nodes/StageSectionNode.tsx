import React, { memo, useState, useEffect } from 'react';
import { NodeProps, NodeResizer } from '@xyflow/react';
import { StageSectionNodeData } from '../../types/equipment';
import { Plus, ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';

/**
 * Multi-Stage Engineering Sheet / Section Frame (Hoja de Etapa separada con bordes punteados).
 * Examples: ÁREA 1000 - CHANCADO | ÁREA 2000 - MOLIENDA | ÁREA 3000 - FLOTACIÓN
 * Renders at zIndex: -10 behind equipment so streams (like Cyclone O/F) can cross smoothly
 * from one stage to the next!
 */
export const StageSectionNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const stageData = data as unknown as StageSectionNodeData;
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [title, setTitle] = useState(stageData.title || 'ETAPA DE PROCESO');
  const [stageCode, setStageCode] = useState(stageData.stageCode || 'ÁREA 1000');
  const [dimensions, setDimensions] = useState({
    width: stageData.width || 920,
    height: stageData.height || 660,
  });

  useEffect(() => {
    if (stageData.title !== undefined) setTitle(stageData.title);
    if (stageData.stageCode !== undefined) setStageCode(stageData.stageCode);
    if (stageData.width && stageData.height) {
      setDimensions({ width: stageData.width, height: stageData.height });
    }
  }, [stageData.title, stageData.stageCode, stageData.width, stageData.height]);

  const accent = stageData.accentColor || '#1E40AF';

  const commitEdits = () => {
    setIsEditingTitle(false);
    window.dispatchEvent(
      new CustomEvent('metalflow:update-node-data', {
        detail: { id, nodeId: id, data: { title, stageCode } },
      })
    );
  };

  const triggerAddAdjacentStage = (direction: 'left' | 'right', e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(
      new CustomEvent('metalflow:add-adjacent-stage', {
        detail: { referenceStageId: id, direction },
      })
    );
  };

  const triggerDeleteStage = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(
      new CustomEvent('metalflow:delete-node', {
        detail: { nodeId: id },
      })
    );
  };

  return (
    <div
      className={`relative rounded-xl transition-shadow select-none ${
        selected ? 'ring-2 ring-blue-500 shadow-lg' : ''
      }`}
      style={{
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
        border: `2px dashed ${accent}`,
        backgroundColor: `${accent}06`,
        pointerEvents: 'none',
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={360}
        minHeight={280}
        onResize={(_, { width, height }) => {
          setDimensions({ width: Math.round(width), height: Math.round(height) });
        }}
        onResizeEnd={(_, { width, height }) => {
          const finalW = Math.round(width);
          const finalH = Math.round(height);
          setDimensions({ width: finalW, height: finalH });
          window.dispatchEvent(
            new CustomEvent('metalflow:update-node-data', {
              detail: { id, nodeId: id, data: { width: finalW, height: finalH } },
            })
          );
        }}
        lineClassName="border-blue-500 border-dashed"
        handleClassName="h-3.5 w-3.5 bg-white border-2 border-blue-600 rounded-sm shadow-md pointer-events-auto"
      />

      {/* Interactive Top Header Strip (draggable & clickable without blocking canvas interior!) */}
      <div
        className="flex items-center justify-between px-3.5 py-2 rounded-t-[10px] border-b border-dashed cursor-grab active:cursor-grabbing"
        style={{
          backgroundColor: `${accent}14`,
          borderColor: `${accent}80`,
          pointerEvents: 'auto',
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setIsEditingTitle(true);
        }}
        title="Arrastra desde el encabezado para mover esta hoja/etapa · Doble clic para editar nombre"
      >
        <div className="flex items-center gap-2 min-w-0">
          {isEditingTitle ? (
            <div className="flex items-center gap-1.5 nodrag">
              <input
                type="text"
                value={stageCode}
                onChange={(e) => setStageCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitEdits()}
                className="w-24 px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-blue-500 rounded outline-none"
                placeholder="ÁREA 1000"
              />
              <input
                type="text"
                value={title}
                autoFocus
                onChange={(e) => setTitle(e.target.value)}
                onBlur={commitEdits}
                onKeyDown={(e) => e.key === 'Enter' && commitEdits()}
                className="w-56 px-2 py-0.5 text-xs font-black bg-white border border-blue-500 rounded outline-none"
                placeholder="ETAPA: MOLIENDA"
              />
            </div>
          ) : (
            <>
              <span
                className="px-2 py-0.5 rounded text-[10px] font-mono font-black text-white uppercase tracking-wider shrink-0"
                style={{ backgroundColor: accent }}
              >
                {stageCode}
              </span>
              <span
                className="tracking-wide uppercase truncate px-1 rounded"
                style={{
                  color: stageData.textColor || accent,
                  backgroundColor:
                    stageData.textBgColor && stageData.textBgColor !== 'transparent'
                      ? stageData.textBgColor
                      : 'transparent',
                  fontFamily: stageData.fontFamily || 'Inter, sans-serif',
                  fontSize: `${stageData.fontSize || 13}px`,
                  fontWeight: stageData.fontBold === false ? 500 : 900,
                  fontStyle: stageData.fontItalic ? 'italic' : 'normal',
                  textDecoration: stageData.fontUnderline ? 'underline' : 'none',
                }}
              >
                {title}
              </span>
              {stageData.subtitle && (
                <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
                  · {stageData.subtitle}
                </span>
              )}
            </>
          )}
        </div>

        {/* Quick Adjacent Stage Buttons (Left / Right) */}
        <div className="metalflow-no-export flex items-center gap-1 nodrag shrink-0">
          <button
            type="button"
            onClick={(e) => triggerAddAdjacentStage('left', e)}
            className="px-2 py-0.5 bg-white/90 hover:bg-white text-slate-700 hover:text-blue-700 border border-slate-300 rounded text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            title="Agregar hoja/etapa a la izquierda"
          >
            <ArrowLeft size={11} />
            <Plus size={10} />
            <span>Izq.</span>
          </button>
          <button
            type="button"
            onClick={(e) => triggerAddAdjacentStage('right', e)}
            className="px-2 py-0.5 bg-white/90 hover:bg-white text-slate-700 hover:text-blue-700 border border-slate-300 rounded text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            title="Agregar siguiente etapa a la derecha"
          >
            <span>Der.</span>
            <Plus size={10} />
            <ArrowRight size={11} />
          </button>
          <button
            type="button"
            onClick={triggerDeleteStage}
            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
            title="Eliminar este marco de etapa (no borra los equipos adentro)"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Subtle corner badge at bottom-left (leaves bottom-right clear for the engineering TitleBlock!) */}
      <div
        className="absolute bottom-2 left-3 text-[10px] font-mono font-bold uppercase opacity-60 pointer-events-none flex items-center gap-2"
        style={{ color: accent }}
      >
        <span>{stageCode} · {title}</span>
        {stageData.sheetFormatLabel && (
          <span
            className="px-1.5 py-0.2 rounded border text-[9px] font-bold bg-white/80"
            style={{ borderColor: `${accent}66`, color: accent }}
          >
            {stageData.sheetFormatLabel}
          </span>
        )}
      </div>
    </div>
  );
});

StageSectionNode.displayName = 'StageSectionNode';
