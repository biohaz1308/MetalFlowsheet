import React, { memo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { TableNodeData } from '../../types/equipment';
import { evaluateFormula } from '../../utils/formulaEvaluator';
import { Table as TableIcon, Calculator, Edit3, Check, X } from 'lucide-react';

export const TableNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as TableNodeData;

  const [title, setTitle] = useState(nodeData.title || 'Cajetín Metalúrgico');
  const [rows, setRows] = useState(nodeData.rows || 3);
  const [cols, setCols] = useState(nodeData.cols || 2);
  const [gridData, setGridData] = useState<Record<string, string>>(() => nodeData.data || {});

  // Modal editing states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalActiveCell, setModalActiveCell] = useState<string>('A1');
  const [draftTitle, setDraftTitle] = useState(title);
  const [draftRows, setDraftRows] = useState(rows);
  const [draftCols, setDraftCols] = useState(cols);
  const [draftGrid, setDraftGrid] = useState<Record<string, string>>(gridData);

  // Compact engineering table dimensions
  const defaultW = Math.max(120, cols * 65);
  const defaultH = 22 + rows * 20;

  const [dimensions, setDimensions] = useState({
    width: nodeData.width && nodeData.width !== 260 ? nodeData.width : defaultW,
    height: nodeData.height && nodeData.height !== 180 ? nodeData.height : defaultH,
  });

  useEffect(() => {
    if (nodeData.title !== undefined) setTitle(nodeData.title);
    if (nodeData.rows !== undefined) setRows(nodeData.rows);
    if (nodeData.cols !== undefined) setCols(nodeData.cols);
    if (nodeData.data !== undefined) setGridData(nodeData.data);
    if (nodeData.width && nodeData.height) {
      setDimensions({
        width: nodeData.width !== 260 ? nodeData.width : Math.max(120, (nodeData.cols || 2) * 65),
        height: nodeData.height !== 180 ? nodeData.height : 22 + (nodeData.rows || 3) * 20,
      });
    }
  }, [nodeData]);

  // Listen for open-editor event from PropertiesPanel
  useEffect(() => {
    const handleOpenEditor = (e: any) => {
      if (e.detail?.nodeId === id) {
        openEditorModal();
      }
    };
    window.addEventListener('metalflow:open-table-editor' as any, handleOpenEditor);
    return () => window.removeEventListener('metalflow:open-table-editor' as any, handleOpenEditor);
  }, [id, title, rows, cols, gridData]);

  const openEditorModal = () => {
    setDraftTitle(title);
    setDraftRows(rows);
    setDraftCols(cols);
    setDraftGrid({ ...gridData });
    setModalActiveCell('A1');
    setIsModalOpen(true);
  };

  const handleApplyModal = () => {
    setTitle(draftTitle);
    setRows(draftRows);
    setCols(draftCols);
    setGridData(draftGrid);

    const newW = Math.max(120, draftCols * 65);
    const newH = 22 + draftRows * 20;
    setDimensions({ width: newW, height: newH });

    window.dispatchEvent(
      new CustomEvent('metalflow:update-node-data', {
        detail: {
          nodeId: id,
          data: {
            title: draftTitle,
            rows: draftRows,
            cols: draftCols,
            data: draftGrid,
            width: newW,
            height: newH,
          },
        },
      })
    );
    setIsModalOpen(false);
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
  };

  const getColLetter = (index: number) => String.fromCharCode(65 + index);

  return (
    <>
      {/* COMPACT CANVAS DISPLAY VIEW */}
      <div
        className={`hover-handles-node relative group select-none bg-white rounded-xs shadow-xs border border-slate-700 flex flex-col overflow-hidden text-xs ${
          selected ? 'ring-2 ring-blue-500 shadow-md' : ''
        }`}
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
        }}
      >
        <NodeResizer
          isVisible={selected}
          minWidth={80}
          minHeight={40}
          onResize={(_, { width, height }) => {
            setDimensions({ width: Math.round(width), height: Math.round(height) });
          }}
          onResizeEnd={(_, { width, height }) => {
            window.dispatchEvent(
              new CustomEvent('metalflow:update-node-data', {
                detail: {
                  nodeId: id,
                  data: { width: Math.round(width), height: Math.round(height) },
                },
              })
            );
          }}
          lineClassName="border-blue-500 border-dashed"
          handleClassName="h-2.5 w-2.5 bg-white border-2 border-blue-600 rounded-xs shadow-md"
        />

        {/* Connection Handles */}
        <Handle
          type="target"
          position={Position.Top}
          id="top"
          isConnectable={true}
          style={{ top: 0, left: '50%', transform: 'translate(-50%, -50%)' }}
        />
        <Handle
          type="source"
          position={Position.Bottom}
          id="bottom"
          isConnectable={true}
          style={{ bottom: 0, left: '50%', transform: 'translate(-50%, 50%)' }}
        />
        <Handle
          type="target"
          position={Position.Left}
          id="left"
          isConnectable={true}
          style={{ top: '50%', left: 0, transform: 'translate(-50%, -50%)' }}
        />
        <Handle
          type="source"
          position={Position.Right}
          id="right"
          isConnectable={true}
          style={{ top: '50%', right: 0, transform: 'translate(50%, -50%)' }}
        />

        {/* Compact Title Bar */}
        <div
          className="h-[22px] px-2 font-bold flex items-center justify-between text-white select-none shrink-0 cursor-pointer"
          style={{ backgroundColor: nodeData.headerBg || '#1E40AF' }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            openEditorModal();
          }}
          title="Doble clic para abrir editor de fórmulas y celdas tipo Excel"
        >
          <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
            <TableIcon size={11} className="shrink-0 opacity-80" />
            <span className="font-bold text-white text-[10px] truncate tracking-tight" title={title}>
              {title}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              openEditorModal();
            }}
            className="p-0.5 rounded hover:bg-white/20 text-white/90 hover:text-white transition-colors shrink-0 ml-1"
            title="Editar fórmulas y celdas (tipo Excel)"
          >
            <Edit3 size={10} />
          </button>
        </div>

        {/* Clean Engineering Grid (NO column letters A, B / NO row numbers 1, 2) */}
        <div
          className="flex-1 overflow-hidden bg-white select-none cursor-pointer"
          onDoubleClick={(e) => {
            e.stopPropagation();
            openEditorModal();
          }}
          title="Doble clic para editar datos y fórmulas"
        >
          <table className="w-full h-full border-collapse">
            <tbody>
              {Array.from({ length: rows }).map((_, rIdx) => {
                const rowNum = rIdx + 1;
                return (
                  <tr key={rIdx} className="border-b border-slate-300 last:border-b-0 hover:bg-blue-50/20">
                    {Array.from({ length: cols }).map((_, cIdx) => {
                      const colLetter = getColLetter(cIdx);
                      const cellKey = `${colLetter}${rowNum}`;
                      const rawVal = gridData[cellKey] || '';
                      const isFormula = rawVal.startsWith('=');
                      const displayVal = isFormula ? evaluateFormula(rawVal, gridData) : rawVal;
                      const isNumeric = !isNaN(Number(displayVal)) && String(displayVal).trim() !== '';

                      return (
                        <td
                          key={cIdx}
                          className="p-0 border-r border-slate-300 last:border-r-0 relative"
                          title={`${cellKey}: ${rawVal || '-'}${isFormula ? ` (Fórmula: ${rawVal})` : ''}`}
                        >
                          <div
                            className={`w-full h-full px-1.5 py-0.5 text-[10px] truncate leading-tight flex items-center ${
                              isNumeric
                                ? 'justify-end font-mono font-medium text-slate-900'
                                : 'justify-start text-slate-800 font-normal'
                            }`}
                          >
                            {displayVal}
                          </div>
                          {isFormula && (
                            <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-blue-500 rounded-full opacity-60" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* EXCEL FORMULA EDITOR MODAL (Full Excel Interface with A, B, C... and 1, 2, 3...) */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[2000] bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 select-none nodrag nopan"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-bold">
                    <Calculator size={15} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wide">
                      Editor de Cajetín y Fórmulas tipo Excel
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Edita textos, valores y fórmulas (=A1/B1). Al hacer clic en Aceptar se mostrará en tamaño compacto en el flowsheet.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleCancelModal}
                  className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 space-y-3.5 overflow-y-auto">
                {/* Title & Dimension Controls */}
                <div className="grid grid-cols-12 gap-3 items-end">
                  <div className="col-span-6">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Título del Cajetín
                    </label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      placeholder="Ej. Ball Mill 1 - Prod"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-semibold text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="col-span-3">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Filas ({draftRows})
                    </label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                      <button
                        onClick={() => setDraftRows((r) => Math.max(1, r - 1))}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center text-xs font-semibold">{draftRows}</span>
                      <button
                        onClick={() => setDraftRows((r) => Math.min(10, r + 1))}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="col-span-3">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      Columnas ({draftCols})
                    </label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                      <button
                        onClick={() => setDraftCols((c) => Math.max(1, c - 1))}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center text-xs font-semibold">{draftCols}</span>
                      <button
                        onClick={() => setDraftCols((c) => Math.min(6, c + 1))}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Excel Formula Bar */}
                <div className="bg-slate-50 border border-slate-300 rounded-lg p-2.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-white border border-slate-300 rounded font-mono font-bold text-blue-700 text-xs shadow-2xs">
                      {modalActiveCell}
                    </span>
                    <span className="font-mono font-bold text-slate-400 text-xs italic">fx</span>
                    <input
                      type="text"
                      value={draftGrid[modalActiveCell] || ''}
                      onChange={(e) => {
                        setDraftGrid({ ...draftGrid, [modalActiveCell]: e.target.value });
                      }}
                      placeholder="Escribe un valor o fórmula (ej. 6339.069, =A1/B1, =SUM(A1:A4))"
                      className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded bg-white outline-none focus:border-blue-500 font-mono"
                    />
                  </div>

                  {/* Quick Formula Helpers */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-medium">Fórmulas rápidas:</span>
                    <button
                      onClick={() => setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1/B1' })}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =A1/B1 (División)
                    </button>
                    <button
                      onClick={() => setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1*B1' })}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =A1*B1 (Multiplicación)
                    </button>
                    <button
                      onClick={() => setDraftGrid({ ...draftGrid, [modalActiveCell]: '=SUM(A1:A3)' })}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =SUM(A1:A3)
                    </button>
                    <button
                      onClick={() => setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1*0.85' })}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =A1*0.85 (85%)
                    </button>
                  </div>
                </div>

                {/* Full Excel Spreadsheet Grid with A, B, C... and 1, 2, 3... */}
                <div className="border border-slate-300 rounded-lg overflow-hidden shadow-inner max-h-60 overflow-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-200/80 text-slate-600 font-mono text-[11px] border-b border-slate-300">
                        <th className="w-8 p-1.5 text-center font-bold border-r border-slate-300 bg-slate-300/60">#</th>
                        {Array.from({ length: draftCols }).map((_, cIdx) => (
                          <th key={cIdx} className="p-1.5 text-center font-bold border-r border-slate-300 last:border-r-0">
                            {getColLetter(cIdx)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: draftRows }).map((_, rIdx) => {
                        const rowNum = rIdx + 1;
                        return (
                          <tr key={rIdx} className="border-b border-slate-200 last:border-b-0">
                            <td className="w-8 p-1.5 text-center font-mono font-bold text-slate-500 bg-slate-100 border-r border-slate-300">
                              {rowNum}
                            </td>
                            {Array.from({ length: draftCols }).map((_, cIdx) => {
                              const colLetter = getColLetter(cIdx);
                              const cellKey = `${colLetter}${rowNum}`;
                              const isSelected = modalActiveCell === cellKey;
                              const cellVal = draftGrid[cellKey] || '';
                              const isFormula = cellVal.startsWith('=');
                              const evalVal = isFormula ? evaluateFormula(cellVal, draftGrid) : cellVal;

                              return (
                                <td
                                  key={cIdx}
                                  onClick={() => setModalActiveCell(cellKey)}
                                  className={`p-1 border-r border-slate-200 last:border-r-0 transition-colors ${
                                    isSelected ? 'bg-blue-100/60 ring-2 ring-blue-600 ring-inset' : 'hover:bg-slate-50'
                                  }`}
                                >
                                  <input
                                    type="text"
                                    value={cellVal}
                                    onFocus={() => setModalActiveCell(cellKey)}
                                    onChange={(e) => {
                                      setDraftGrid({ ...draftGrid, [cellKey]: e.target.value });
                                    }}
                                    placeholder={`Celda ${cellKey}`}
                                    className="w-full px-1.5 py-1 bg-white border border-slate-200 rounded text-xs outline-none focus:border-blue-500 text-slate-800"
                                  />
                                  {isFormula && (
                                    <div className="text-[9px] font-mono text-emerald-700 mt-0.5 truncate px-1">
                                      = {evalVal}
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Al hacer clic en Aceptar, el cajetín volverá a su tamaño compacto en el flowsheet.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancelModal}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleApplyModal}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Check size={14} />
                    <span>Aceptar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
});

TableNode.displayName = 'TableNode';
