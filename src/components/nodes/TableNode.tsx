import React, { memo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Handle, Position, NodeProps, NodeResizer } from '@xyflow/react';
import { TableNodeData, TableCellBinding, MassBalanceState } from '../../types/equipment';
import { evaluateFormula } from '../../utils/formulaEvaluator';
import {
  BALANCE_CAJETIN_VARIABLES,
  resolveBalanceVariableValue,
  SolvedMassBalance,
} from '../../utils/massBalanceSolver';
import { Table as TableIcon, Calculator, Edit3, Check, X, Zap, Plus, Unlink } from 'lucide-react';

interface BalanceSnapshot {
  solved: SolvedMassBalance;
  state: MassBalanceState;
}

export const TableNode: React.FC<NodeProps> = memo(({ id, data, selected }) => {
  const nodeData = data as unknown as TableNodeData;

  const [title, setTitle] = useState(nodeData.title || 'Cajetín Metalúrgico');
  const [rows, setRows] = useState(nodeData.rows || 3);
  const [cols, setCols] = useState(nodeData.cols || 2);
  const [gridData, setGridData] = useState<Record<string, string>>(() => nodeData.data || {});
  const [cellBindings, setCellBindings] = useState<Record<string, TableCellBinding>>(
    () => nodeData.cellBindings || {}
  );

  // Modal editing states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalActiveCell, setModalActiveCell] = useState<string>('B1');
  const [draftTitle, setDraftTitle] = useState(title);
  const [draftRows, setDraftRows] = useState(rows);
  const [draftCols, setDraftCols] = useState(cols);
  const [draftGrid, setDraftGrid] = useState<Record<string, string>>(gridData);
  const [draftBindings, setDraftBindings] = useState<Record<string, TableCellBinding>>(cellBindings);

  // Per-cell Balance Variable Picker states
  const [balanceSnap, setBalanceSnap] = useState<BalanceSnapshot | null>(null);
  const [pickerMode, setPickerMode] = useState<'mass' | 'water' | 'reagents' | 'electrical'>(
    nodeData.linkedBalanceMode || 'mass'
  );
  const [pickerTargetId, setPickerTargetId] = useState<string>(nodeData.linkedStreamId || '');
  const [pickerVarId, setPickerVarId] = useState<string>('slurryMass');
  const [autoFillLabel, setAutoFillLabel] = useState<boolean>(true);

  // Compact engineering table dimensions
  const defaultW = Math.max(150, cols * 78);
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
    if (nodeData.cellBindings !== undefined) setCellBindings(nodeData.cellBindings);
    if (nodeData.width && nodeData.height) {
      setDimensions({
        width: nodeData.width !== 260 ? nodeData.width : Math.max(150, (nodeData.cols || 2) * 78),
        height: nodeData.height !== 180 ? nodeData.height : 22 + (nodeData.rows || 3) * 20,
      });
    }
  }, [nodeData]);

  const getTargetOptions = (
    snap: BalanceSnapshot | null,
    mode: 'mass' | 'water' | 'reagents' | 'electrical'
  ): { id: string; label: string }[] => {
    if (!snap) return [];
    if (mode === 'reagents') {
      return snap.solved.reagentLines.map((r) => ({
        id: r.edgeId,
        label: `${r.reagentName} → ${r.targetTag}`,
      }));
    }
    if (mode === 'electrical') {
      return snap.solved.electricalItems.map((e) => ({
        id: e.nodeId,
        label: `${e.tag} · ${e.name}`,
      }));
    }
    return snap.solved.streams.map((s) => ({
      id: s.edgeId,
      label: `${s.code}: ${s.label}`,
    }));
  };

  // Listen for open-editor event from PropertiesPanel
  useEffect(() => {
    const handleOpenEditor = (e: any) => {
      if (e.detail?.nodeId === id) {
        openEditorModal();
      }
    };
    window.addEventListener('metalflow:open-table-editor' as any, handleOpenEditor);
    return () => window.removeEventListener('metalflow:open-table-editor' as any, handleOpenEditor);
  }, [id, title, rows, cols, gridData, cellBindings]);

  const openEditorModal = () => {
    const snap = ((window as any).__metalflowBalanceSnapshot as BalanceSnapshot | undefined) || null;
    setBalanceSnap(snap);
    setDraftTitle(title);
    setDraftRows(rows);
    setDraftCols(cols);
    setDraftGrid({ ...gridData });
    const initialBindings = { ...(nodeData.cellBindings || cellBindings || {}) };
    setDraftBindings(initialBindings);

    const initialCell = cols >= 2 ? 'B1' : 'A1';
    setModalActiveCell(initialCell);

    const initMode = initialBindings[initialCell]?.mode || nodeData.linkedBalanceMode || 'mass';
    setPickerMode(initMode);
    const opts = getTargetOptions(snap, initMode);
    const initTarget =
      initialBindings[initialCell]?.targetId || nodeData.linkedStreamId || opts[0]?.id || '';
    setPickerTargetId(initTarget);
    const varsForMode = BALANCE_CAJETIN_VARIABLES[initMode];
    setPickerVarId(initialBindings[initialCell]?.varId || varsForMode[0]?.id || 'tms');

    setIsModalOpen(true);
  };

  const handleSelectModalCell = (cellKey: string) => {
    setModalActiveCell(cellKey);
    const existing = draftBindings[cellKey];
    if (existing) {
      setPickerMode(existing.mode);
      setPickerTargetId(existing.targetId);
      setPickerVarId(existing.varId);
    }
  };

  const handleAssignBalanceVariableToCell = (targetCellKey?: string, forceAddRow = false) => {
    if (!balanceSnap || !pickerTargetId || !pickerVarId) return;
    const varMeta = BALANCE_CAJETIN_VARIABLES[pickerMode].find((v) => v.id === pickerVarId);
    const liveVal = resolveBalanceVariableValue(
      balanceSnap.solved,
      balanceSnap.state,
      pickerMode,
      pickerTargetId,
      pickerVarId
    );

    const nextGrid = { ...draftGrid };
    const nextBindings = { ...draftBindings };

    if (forceAddRow) {
      const newRowNum = Math.min(16, draftRows + 1);
      if (newRowNum > draftRows) setDraftRows(newRowNum);
      const valCol = draftCols >= 2 ? 'B' : 'A';
      const newValKey = `${valCol}${newRowNum}`;
      if (draftCols >= 2 && varMeta) {
        nextGrid[`A${newRowNum}`] = varMeta.label;
      }
      nextGrid[newValKey] = liveVal;
      nextBindings[newValKey] = {
        mode: pickerMode,
        targetId: pickerTargetId,
        varId: pickerVarId,
      };
      setDraftGrid(nextGrid);
      setDraftBindings(nextBindings);
      setModalActiveCell(newValKey);
      return;
    }

    const cellKey = targetCellKey || modalActiveCell;
    const hadBinding = !!nextBindings[cellKey];
    nextGrid[cellKey] = liveVal;
    nextBindings[cellKey] = {
      mode: pickerMode,
      targetId: pickerTargetId,
      varId: pickerVarId,
    };

    // Auto-fill column A label when assigning to column B (if A is empty or replacing a previously bound row)
    if (autoFillLabel && varMeta) {
      const matchB = /^B(\d+)$/.exec(cellKey);
      if (matchB) {
        const labelKey = `A${matchB[1]}`;
        if (!nextGrid[labelKey]?.trim() || hadBinding) {
          nextGrid[labelKey] = varMeta.label;
        }
      }
    }

    setDraftGrid(nextGrid);
    setDraftBindings(nextBindings);
  };

  const handleUnlinkCell = (cellKey: string) => {
    const nextBindings = { ...draftBindings };
    delete nextBindings[cellKey];
    setDraftBindings(nextBindings);
  };

  const handleApplyModal = () => {
    setTitle(draftTitle);
    setRows(draftRows);
    setCols(draftCols);
    setGridData(draftGrid);
    setCellBindings(draftBindings);

    const newW = Math.max(dimensions.width, Math.max(155, draftCols * 78));
    const newH = 22 + draftRows * 21;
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
            cellBindings: draftBindings,
            customCellMode: true,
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
  const getBindingLabel = (b: TableCellBinding) => {
    const meta = BALANCE_CAJETIN_VARIABLES[b.mode]?.find((v) => v.id === b.varId);
    return meta ? meta.label : b.varId;
  };

  // Typography & column width resolution
  const cellFontSize = nodeData.fontSize || 10;
  const headerFontSize = Math.max(7, Math.min(16, cellFontSize));
  const headerBarHeight = Math.max(18, Math.round(cellFontSize * 2.1));
  const cellFontFamily = nodeData.fontFamily || 'Inter, system-ui, sans-serif';
  const cellTextColor = nodeData.textColor || '#1E293B';
  const cellBgColor = nodeData.cellBgColor || '#FFFFFF';

  const getNormalizedColWidths = (numCols: number, raw?: number[]): number[] => {
    if (raw && raw.length === numCols && raw.every((w) => isFinite(w) && w > 0)) {
      const total = raw.reduce((a, b) => a + b, 0);
      return raw.map((w) => (w / total) * 100);
    }
    if (numCols === 2) return [56, 44];
    return Array.from({ length: numCols }, () => 100 / Math.max(1, numCols));
  };

  const [localColWidths, setLocalColWidths] = useState<number[]>(() =>
    getNormalizedColWidths(cols, nodeData.colWidths)
  );

  useEffect(() => {
    setLocalColWidths(getNormalizedColWidths(cols, nodeData.colWidths));
  }, [cols, nodeData.colWidths]);

  const handleColDividerMouseDown = (dividerIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startWidths = [...localColWidths];
    const tablePxWidth = Math.max(100, dimensions.width);
    let latestWidths = startWidths;

    const onMove = (me: MouseEvent) => {
      const dxPct = ((me.clientX - startX) / tablePxWidth) * 100;
      const combined = startWidths[dividerIdx] + startWidths[dividerIdx + 1];
      const nextLeft = Math.max(15, Math.min(combined - 15, startWidths[dividerIdx] + dxPct));
      const nextRight = combined - nextLeft;
      latestWidths = [...startWidths];
      latestWidths[dividerIdx] = Math.round(nextLeft * 10) / 10;
      latestWidths[dividerIdx + 1] = Math.round(nextRight * 10) / 10;
      setLocalColWidths(latestWidths);
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.dispatchEvent(
        new CustomEvent('metalflow:update-node-data', {
          detail: {
            nodeId: id,
            data: { colWidths: latestWidths.map((w) => Math.round(w)) },
          },
        })
      );
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <>
      {/* COMPACT CANVAS DISPLAY VIEW */}
      <div
        className={`hover-handles-node relative group select-none rounded-xs shadow-xs border border-slate-700 flex flex-col overflow-hidden ${
          selected ? 'ring-2 ring-blue-500 shadow-md' : ''
        }`}
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
          backgroundColor: cellBgColor,
          fontFamily: cellFontFamily,
        }}
      >
        <NodeResizer
          isVisible={selected}
          minWidth={90}
          minHeight={42}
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
          className="px-1.5 font-bold flex items-center justify-between text-white select-none shrink-0 cursor-pointer"
          style={{
            height: `${headerBarHeight}px`,
            backgroundColor: nodeData.headerBg || '#1E40AF',
            color: nodeData.headerTextColor || '#FFFFFF',
            fontFamily: cellFontFamily,
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            openEditorModal();
          }}
          title="Doble clic para abrir editor de fórmulas y celdas tipo Excel"
        >
          <div className="flex items-center gap-1 truncate flex-1 min-w-0">
            <TableIcon size={Math.max(9, Math.min(13, headerFontSize))} className="shrink-0 opacity-80" />
            <span
              className="font-bold truncate tracking-tight"
              style={{
                fontSize: `${headerFontSize}px`,
                fontStyle: nodeData.fontItalic ? 'italic' : 'normal',
                textDecoration: nodeData.fontUnderline ? 'underline' : 'none',
              }}
              title={title}
            >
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
            <Edit3 size={Math.max(9, Math.min(12, headerFontSize))} />
          </button>
        </div>

        {/* Clean Engineering Grid (with fixed proportional column widths & draggable column dividers!) */}
        <div
          className="flex-1 overflow-hidden select-none cursor-pointer relative"
          style={{ backgroundColor: cellBgColor }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            openEditorModal();
          }}
          title="Doble clic para editar datos y fórmulas · Selecciona para arrastrar divisores de columna"
        >
          {/* Draggable Column Dividers when selected */}
          {selected &&
            cols > 1 &&
            localColWidths.slice(0, -1).map((_, divIdx) => {
              const leftPct = localColWidths.slice(0, divIdx + 1).reduce((a, b) => a + b, 0);
              return (
                <div
                  key={divIdx}
                  onMouseDown={(e) => handleColDividerMouseDown(divIdx, e)}
                  style={{ left: `${leftPct}%` }}
                  className="nodrag nopan absolute top-0 bottom-0 w-2 -ml-1 z-20 cursor-col-resize group/div flex items-center justify-center"
                  title={`Arrastra para cambiar el ancho entre columna ${getColLetter(divIdx)} y ${getColLetter(divIdx + 1)}`}
                >
                  <div className="w-[2px] h-full bg-blue-500/40 group-hover/div:bg-blue-600 transition-colors" />
                </div>
              );
            })}

          <table className="w-full h-full border-collapse table-fixed">
            <colgroup>
              {localColWidths.map((pct, cIdx) => (
                <col key={cIdx} style={{ width: `${pct}%` }} />
              ))}
            </colgroup>
            <tbody>
              {Array.from({ length: rows }).map((_, rIdx) => {
                const rowNum = rIdx + 1;
                return (
                  <tr key={rIdx} className="border-b border-slate-300 last:border-b-0 hover:bg-blue-50/20">
                    {Array.from({ length: cols }).map((_, cIdx) => {
                      const colLetter = getColLetter(cIdx);
                      const cellKey = `${colLetter}${rowNum}`;
                      const rawVal = gridData[cellKey] || '';
                      const binding = cellBindings[cellKey];
                      const isFormula = rawVal.startsWith('=');
                      const displayVal = isFormula ? evaluateFormula(rawVal, gridData) : rawVal;
                      const isNumeric = !isNaN(Number(displayVal)) && String(displayVal).trim() !== '';

                      return (
                        <td
                          key={cIdx}
                          className="p-0 border-r border-slate-300 last:border-r-0 relative overflow-hidden"
                          title={`${cellKey}: ${rawVal || '-'}${
                            binding
                              ? ` (Vinculado en vivo: ${getBindingLabel(binding)})`
                              : isFormula
                              ? ` (Fórmula: ${rawVal})`
                              : ''
                          }`}
                        >
                          <div
                            className={`w-full h-full px-1.5 py-0.5 truncate leading-tight flex items-center ${
                              isNumeric || binding ? 'justify-end' : 'justify-start'
                            }`}
                            style={{
                              fontSize: `${cellFontSize}px`,
                              fontFamily: cellFontFamily,
                              color: cellTextColor,
                              fontWeight: nodeData.fontBold
                                ? 700
                                : isNumeric || binding
                                ? 600
                                : 400,
                              fontStyle: nodeData.fontItalic ? 'italic' : 'normal',
                              textDecoration: nodeData.fontUnderline ? 'underline' : 'none',
                            }}
                          >
                            {displayVal}
                          </div>
                          {binding && (
                            <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-emerald-500 rounded-full opacity-75" />
                          )}
                          {!binding && isFormula && (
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
                        onClick={() => setDraftRows((r) => Math.min(16, r + 1))}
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

                {/* Per-Cell Live Balance Variable Picker */}
                {balanceSnap && (
                  <div className="bg-cyan-50/80 border border-cyan-200 rounded-lg p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Zap size={13} className="text-cyan-700 shrink-0" />
                        <span className="text-[11px] font-bold text-cyan-950">
                          Insertar Variable Calculada del Balance en celda{' '}
                          <span className="px-1.5 py-0.5 bg-white border border-cyan-300 rounded font-mono text-blue-700">
                            {modalActiveCell}
                          </span>
                        </span>
                      </div>
                      <label className="flex items-center gap-1 text-[10px] text-cyan-900 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={autoFillLabel}
                          onChange={(e) => setAutoFillLabel(e.target.checked)}
                          className="accent-cyan-700 rounded"
                        />
                        <span>Auto-llenar nombre en col. A</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-12 gap-2">
                      {/* Balance Mode */}
                      <div className="col-span-3">
                        <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">
                          Balance
                        </label>
                        <select
                          value={pickerMode}
                          onChange={(e) => {
                            const nextMode = e.target.value as 'mass' | 'water' | 'reagents' | 'electrical';
                            setPickerMode(nextMode);
                            const nextOpts = getTargetOptions(balanceSnap, nextMode);
                            setPickerTargetId(nextOpts[0]?.id || '');
                            setPickerVarId(BALANCE_CAJETIN_VARIABLES[nextMode][0]?.id || 'tms');
                          }}
                          className="w-full px-2 py-1 text-[11px] bg-white border border-cyan-300 rounded font-semibold text-slate-800 outline-none focus:border-blue-500"
                        >
                          <option value="mass">Masa y Pulpa</option>
                          <option value="water">Agua</option>
                          <option value="reagents">Reactivos</option>
                          <option value="electrical">Electricidad (kW)</option>
                        </select>
                      </div>

                      {/* Target Stream / Reagent / Equipment */}
                      <div className="col-span-4">
                        <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">
                          {pickerMode === 'electrical'
                            ? 'Equipo'
                            : pickerMode === 'reagents'
                            ? 'Línea de Reactivo'
                            : 'Corriente'}
                        </label>
                        <select
                          value={pickerTargetId}
                          onChange={(e) => setPickerTargetId(e.target.value)}
                          className="w-full px-2 py-1 text-[11px] bg-white border border-cyan-300 rounded font-medium text-slate-800 outline-none focus:border-blue-500"
                        >
                          {getTargetOptions(balanceSnap, pickerMode).length === 0 ? (
                            <option value="">(Sin corrientes aún)</option>
                          ) : (
                            getTargetOptions(balanceSnap, pickerMode).map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))
                          )}
                        </select>
                      </div>

                      {/* Variable Selector with Live Calculated Preview */}
                      <div className="col-span-5">
                        <label className="text-[10px] font-semibold text-slate-600 block mb-0.5">
                          Variable Calculada (en vivo)
                        </label>
                        <select
                          value={pickerVarId}
                          onChange={(e) => setPickerVarId(e.target.value)}
                          className="w-full px-2 py-1 text-[11px] bg-white border border-cyan-300 rounded font-semibold text-slate-900 outline-none focus:border-blue-500"
                        >
                          {BALANCE_CAJETIN_VARIABLES[pickerMode].map((v) => {
                            const preview = pickerTargetId
                              ? resolveBalanceVariableValue(
                                  balanceSnap.solved,
                                  balanceSnap.state,
                                  pickerMode,
                                  pickerTargetId,
                                  v.id
                                )
                              : '—';
                            return (
                              <option key={v.id} value={v.id}>
                                {v.label} ({v.unit}) → {preview}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={!pickerTargetId}
                        onClick={() => handleAssignBalanceVariableToCell(modalActiveCell, false)}
                        className="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-800 disabled:opacity-40 text-white rounded text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title={`Colocar esta variable en la celda seleccionada (${modalActiveCell})`}
                      >
                        <Zap size={12} />
                        <span>Asignar a celda {modalActiveCell}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!pickerTargetId || draftRows >= 16}
                        onClick={() => handleAssignBalanceVariableToCell(undefined, true)}
                        className="px-2.5 py-1 bg-white hover:bg-cyan-100 disabled:opacity-40 text-cyan-800 border border-cyan-300 rounded text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Agregar automáticamente una fila nueva con el nombre en col. A y el valor en vivo en col. B"
                      >
                        <Plus size={12} />
                        <span>+ Agregar fila con esta variable</span>
                      </button>
                    </div>
                  </div>
                )}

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
                        if (draftBindings[modalActiveCell]) {
                          handleUnlinkCell(modalActiveCell);
                        }
                      }}
                      placeholder="Escribe un valor o fórmula (ej. 6339.069, =A1/B1, =SUM(A1:A4))"
                      className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded bg-white outline-none focus:border-blue-500 font-mono"
                    />
                  </div>

                  {/* Quick Formula Helpers */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-medium">Fórmulas rápidas:</span>
                    <button
                      onClick={() => {
                        setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1/B1' });
                        handleUnlinkCell(modalActiveCell);
                      }}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =A1/B1 (División)
                    </button>
                    <button
                      onClick={() => {
                        setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1*B1' });
                        handleUnlinkCell(modalActiveCell);
                      }}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =A1*B1 (Multiplicación)
                    </button>
                    <button
                      onClick={() => {
                        setDraftGrid({ ...draftGrid, [modalActiveCell]: '=SUM(A1:A3)' });
                        handleUnlinkCell(modalActiveCell);
                      }}
                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 rounded text-[10px] font-mono transition-colors"
                    >
                      =SUM(A1:A3)
                    </button>
                    <button
                      onClick={() => {
                        setDraftGrid({ ...draftGrid, [modalActiveCell]: '=A1*0.85' });
                        handleUnlinkCell(modalActiveCell);
                      }}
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
                              const binding = draftBindings[cellKey];
                              const isFormula = cellVal.startsWith('=');
                              const evalVal = isFormula ? evaluateFormula(cellVal, draftGrid) : cellVal;

                              return (
                                <td
                                  key={cIdx}
                                  onClick={() => handleSelectModalCell(cellKey)}
                                  className={`p-1 border-r border-slate-200 last:border-r-0 transition-colors ${
                                    isSelected ? 'bg-blue-100/60 ring-2 ring-blue-600 ring-inset' : 'hover:bg-slate-50'
                                  }`}
                                >
                                  <input
                                    type="text"
                                    value={cellVal}
                                    onFocus={() => handleSelectModalCell(cellKey)}
                                    onChange={(e) => {
                                      setDraftGrid({ ...draftGrid, [cellKey]: e.target.value });
                                      if (binding) handleUnlinkCell(cellKey);
                                    }}
                                    placeholder={`Celda ${cellKey}`}
                                    className={`w-full px-1.5 py-1 bg-white border rounded text-xs outline-none focus:border-blue-500 text-slate-800 ${
                                      binding ? 'border-emerald-400 font-mono font-semibold text-emerald-900' : 'border-slate-200'
                                    }`}
                                  />
                                  {binding && (
                                    <div className="flex items-center justify-between gap-1 mt-0.5 px-1">
                                      <span className="text-[9px] font-bold text-emerald-700 truncate flex items-center gap-0.5">
                                        <Zap size={8} className="shrink-0" />
                                        {getBindingLabel(binding)}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleUnlinkCell(cellKey);
                                        }}
                                        className="text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                                        title="Desvincular celda del Balance"
                                      >
                                        <Unlink size={9} />
                                      </button>
                                    </div>
                                  )}
                                  {!binding && isFormula && (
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
