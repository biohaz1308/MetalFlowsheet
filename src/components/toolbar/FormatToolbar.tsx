import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Node, Edge } from '@xyflow/react';
import {
  Bold,
  Italic,
  Underline,
  Minus,
  Plus,
  Highlighter,
  Sparkles,
  Maximize2,
  Type,
  Ban,
  FileText,
  RectangleHorizontal,
  RectangleVertical,
} from 'lucide-react';
import {
  SHEET_FORMATS,
  SheetFormatId,
  SheetOrientation,
} from '../../utils/sheetFormats';

export const FONT_FAMILIES: { label: string; value: string }[] = [
  { label: 'Inter (Predet.)', value: 'Inter, system-ui, sans-serif' },
  { label: 'Calibri', value: 'Calibri, "Carlito", "Segoe UI", sans-serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, Georgia, serif' },
  { label: 'Segoe UI', value: '"Segoe UI", Tahoma, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Cambria', value: 'Cambria, Georgia, serif' },
  { label: 'Tahoma', value: 'Tahoma, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { label: 'Courier New', value: '"Courier New", Courier, monospace' },
  { label: 'Consolas (Mono)', value: 'Consolas, "Roboto Mono", monospace' },
];

export const FONT_SIZES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36];

export const TEXT_COLOR_SWATCHES = [
  '#0F172A', // Negro técnico
  '#1E40AF', // Azul ingeniería
  '#0369A1', // Azul proceso
  '#047857', // Verde
  '#B45309', // Ámbar / Óxido
  '#DC2626', // Rojo alerta
  '#7C3AED', // Violeta reactivos
  '#475569', // Gris acero
  '#FFFFFF', // Blanco
];

export const BG_HIGHLIGHT_SWATCHES = [
  'transparent', // Sin fondo
  '#FFFFFF', // Blanco
  '#FEF08A', // Amarillo resaltador
  '#DBEAFE', // Celeste suave
  '#DCFCE7', // Verde menta
  '#FCE7F3', // Rosa suave
  '#FEF3C7', // Crema cálido
  '#F1F5F9', // Gris claro
  '#1E293B', // Oscuro
];

export interface UniversalFormatPatch {
  fontFamily?: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  textColor?: string;
  textBgColor?: string;
}

export interface ResolvedFormatState {
  fontFamily: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  textColor: string;
  textBgColor: string;
}

export function extractElementFormat(
  selectedNodes: Node[],
  selectedEdges: Edge[],
  fallback: ResolvedFormatState
): ResolvedFormatState {
  if (selectedNodes.length > 0) {
    const n = selectedNodes[0];
    const d = (n.data || {}) as any;
    switch (n.type) {
      case 'equipment':
        return {
          fontFamily: d.labelFontFamily || fallback.fontFamily,
          fontSize: d.labelFontSize ?? 12,
          bold: d.labelBold ?? true,
          italic: d.labelItalic ?? false,
          underline: d.labelUnderline ?? false,
          textColor: d.labelColor || '#1E40AF',
          textBgColor: d.labelBgColor || 'transparent',
        };
      case 'annotation':
        return {
          fontFamily: d.fontFamily || fallback.fontFamily,
          fontSize: d.fontSize ?? 12,
          bold: d.fontBold ?? (d.isHeader ? true : true),
          italic: d.fontItalic ?? false,
          underline: d.fontUnderline ?? false,
          textColor: d.color || '#1E40AF',
          textBgColor: d.backgroundColor || 'transparent',
        };
      case 'shape':
        return {
          fontFamily: d.fontFamily || fallback.fontFamily,
          fontSize: d.fontSize ?? 12,
          bold: d.bold ?? true,
          italic: d.italic ?? false,
          underline: d.underline ?? false,
          textColor: d.textColor || (d.shapeType === 'pill' ? '#FFFFFF' : '#1E293B'),
          textBgColor: d.textBgColor || 'transparent',
        };
      case 'table':
        return {
          fontFamily: d.fontFamily || fallback.fontFamily,
          fontSize: d.fontSize ?? 10,
          bold: d.fontBold ?? false,
          italic: d.fontItalic ?? false,
          underline: d.fontUnderline ?? false,
          textColor: d.textColor || '#1E293B',
          textBgColor: d.cellBgColor || '#FFFFFF',
        };
      case 'titleblock':
        return {
          fontFamily: d.fontFamily || fallback.fontFamily,
          fontSize: d.fontSize ?? 11,
          bold: d.fontBold ?? false,
          italic: d.fontItalic ?? false,
          underline: d.fontUnderline ?? false,
          textColor: d.textColor || '#1E293B',
          textBgColor: d.cellBgColor || '#FFFFFF',
        };
      case 'stage':
        return {
          fontFamily: d.fontFamily || fallback.fontFamily,
          fontSize: d.fontSize ?? 13,
          bold: d.fontBold ?? true,
          italic: d.fontItalic ?? false,
          underline: d.fontUnderline ?? false,
          textColor: d.textColor || d.accentColor || '#1E40AF',
          textBgColor: d.textBgColor || 'transparent',
        };
      default:
        return fallback;
    }
  }

  if (selectedEdges.length > 0) {
    const e = selectedEdges[0];
    const d = (e.data || {}) as any;
    return {
      fontFamily: d.labelFontFamily || fallback.fontFamily,
      fontSize: d.labelFontSize ?? 11,
      bold: d.labelBold ?? true,
      italic: d.labelItalic ?? false,
      underline: d.labelUnderline ?? false,
      textColor: d.labelColor || '#1E293B',
      labelBgColor: undefined,
      textBgColor: d.labelBgColor || '#FFFFFF',
    } as ResolvedFormatState;
  }

  return fallback;
}

/**
 * Helper to compute optimal auto-fit width/height & column proportions for a TableNode (Cajetín).
 */
export function computeAutoFitTableMetrics(tblData: any): {
  width: number;
  height: number;
  colWidths: number[];
} {
  const rows = tblData.rows || 3;
  const cols = tblData.cols || 2;
  const fontSize = tblData.fontSize || 10;
  const gridData: Record<string, string> = tblData.data || {};
  const charW = fontSize * 0.64;

  const colMaxPx: number[] = [];
  for (let c = 0; c < cols; c++) {
    const colLetter = String.fromCharCode(65 + c);
    let maxLen = 4;
    for (let r = 1; r <= rows; r++) {
      const val = String(gridData[`${colLetter}${r}`] || '');
      if (val.length > maxLen) maxLen = val.length;
    }
    colMaxPx.push(Math.max(58, Math.round(maxLen * charW + 18)));
  }

  const rawTotal = colMaxPx.reduce((a, b) => a + b, 0);
  const titleMinW = Math.min(340, Math.round((tblData.title || '').length * (fontSize * 0.58) + 46));
  const width = Math.max(150, Math.min(540, Math.max(rawTotal, titleMinW)));

  // Convert column px weights to integer percentages summing to 100
  const colWidths = colMaxPx.map((px) => Math.max(15, Math.round((px / rawTotal) * 100)));
  const sumPct = colWidths.reduce((a, b) => a + b, 0);
  if (colWidths.length > 0 && sumPct !== 100) {
    colWidths[colWidths.length - 1] += 100 - sumPct;
  }

  const headerH = Math.max(20, Math.round(fontSize * 2.1));
  const rowH = Math.max(17, Math.round(fontSize * 1.95));
  const height = headerH + rows * rowH + 2;

  return { width, height, colWidths };
}

interface FormatToolbarProps {
  selectedNodes: Node[];
  selectedEdges: Edge[];
  globalFormat: ResolvedFormatState;
  onApplyFormat: (patch: UniversalFormatPatch) => void;
  onApplyFontToAll: (patch: UniversalFormatPatch) => void;
  onUpdateTableGeometry?: (
    nodeId: string,
    patch: { width?: number; height?: number; colWidths?: number[] }
  ) => void;
  pageSize?: SheetFormatId;
  orientation?: SheetOrientation;
  onChangePageSize?: (size: SheetFormatId) => void;
  onChangeOrientation?: (orientation: SheetOrientation) => void;
}

export const FormatToolbar: React.FC<FormatToolbarProps> = ({
  selectedNodes,
  selectedEdges,
  globalFormat,
  onApplyFormat,
  onApplyFontToAll,
  onUpdateTableGeometry,
  pageSize = 'A3',
  orientation = 'landscape',
  onChangePageSize,
  onChangeOrientation,
}) => {
  const [openMenu, setOpenMenu] = useState<'textColor' | 'bgColor' | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 96, left: 300 });
  const menuRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        (!portalRef.current || !portalRef.current.contains(target))
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const togglePopover = (which: 'textColor' | 'bgColor', e: React.MouseEvent<HTMLButtonElement>) => {
    if (openMenu === which) {
      setOpenMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({
      top: Math.round(rect.bottom + 6),
      left: Math.max(8, Math.min(window.innerWidth - 220, Math.round(rect.left))),
    });
    setOpenMenu(which);
  };

  const current = extractElementFormat(selectedNodes, selectedEdges, globalFormat);
  const totalSelected = selectedNodes.length + selectedEdges.length;

  const singleTableNode =
    selectedNodes.length === 1 && selectedNodes[0].type === 'table' ? selectedNodes[0] : null;
  const singleTableData = singleTableNode ? ((singleTableNode.data || {}) as any) : null;

  const getSelectionBadge = () => {
    if (totalSelected === 0) return { label: 'Formato Global', sub: 'Selecciona o aplica a todo', active: false };
    if (totalSelected > 1) return { label: `${totalSelected} seleccionados`, sub: 'Edición grupal', active: true };
    if (selectedNodes.length === 1) {
      const n = selectedNodes[0];
      const d = (n.data || {}) as any;
      if (n.type === 'equipment') return { label: `Equipo: ${d.tag || d.name || 'Equipo'}`, sub: '', active: true };
      if (n.type === 'table') return { label: `Cajetín`, sub: '', active: true };
      if (n.type === 'annotation') return { label: `Título / Etiqueta`, sub: '', active: true };
      if (n.type === 'shape') return { label: `Forma / Texto`, sub: '', active: true };
      if (n.type === 'stage') return { label: `Etapa: ${d.stageCode || ''}`, sub: '', active: true };
      if (n.type === 'titleblock') return { label: `Rótulo`, sub: '', active: true };
      return { label: 'Elemento', sub: '', active: true };
    }
    const e = selectedEdges[0];
    const ed = (e.data || {}) as any;
    return { label: `Línea${ed.label ? `: ${ed.label}` : ''}`, sub: '', active: true };
  };

  const badge = getSelectionBadge();

  return (
    <div
      ref={menuRef}
      className="h-9 bg-slate-50 border-b border-slate-200 px-2.5 flex items-center gap-1.5 select-none z-[90] relative overflow-x-auto overflow-y-visible shrink-0"
    >
      {/* Active Target Pill */}
      <div
        className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 border max-w-[155px] ${
          badge.active
            ? 'bg-blue-50 text-blue-800 border-blue-200'
            : 'bg-white text-slate-600 border-slate-200'
        }`}
        title={
          badge.active
            ? 'Los cambios de fuente, tamaño y color se aplican a la selección actual'
            : 'Selecciona cualquier equipo, título, forma, línea o cajetín para darle formato, o usa "Aplicar a todo"'
        }
      >
        <Type size={12} className={badge.active ? 'text-blue-600 shrink-0' : 'text-slate-400 shrink-0'} />
        <span className="truncate">{badge.label}</span>
      </div>

      <div className="h-4 w-px bg-slate-300 shrink-0" />

      {/* Font Family Picker */}
      <select
        value={current.fontFamily}
        onChange={(e) => onApplyFormat({ fontFamily: e.target.value })}
        style={{ fontFamily: current.fontFamily }}
        className="h-6.5 px-2 bg-white border border-slate-300 rounded text-[11px] font-medium text-slate-800 outline-none focus:border-blue-500 cursor-pointer shrink-0 w-36"
        title="Tipo de letra (Calibri, Arial, Times New Roman, etc.)"
      >
        {FONT_FAMILIES.map((f) => (
          <option key={f.label} value={f.value} style={{ fontFamily: f.value }}>
            {f.label}
          </option>
        ))}
      </select>

      {/* Font Size Controls (A- | Size | A+) */}
      <div className="flex items-center bg-white border border-slate-300 rounded overflow-hidden shrink-0">
        <button
          type="button"
          onClick={() => onApplyFormat({ fontSize: Math.max(6, Math.round(current.fontSize) - 1) })}
          className="h-6.5 w-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer"
          title="Reducir tamaño de letra"
        >
          <Minus size={11} />
        </button>
        <select
          value={FONT_SIZES.includes(Math.round(current.fontSize)) ? Math.round(current.fontSize) : ''}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (!isNaN(v) && v >= 6) onApplyFormat({ fontSize: v });
          }}
          className="h-6.5 px-1 text-[11px] font-mono font-bold text-slate-800 bg-white outline-none border-x border-slate-200 cursor-pointer text-center w-12"
          title="Tamaño de letra (px)"
        >
          {!FONT_SIZES.includes(Math.round(current.fontSize)) && (
            <option value="">{Math.round(current.fontSize)}</option>
          )}
          {FONT_SIZES.map((sz) => (
            <option key={sz} value={sz}>
              {sz}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onApplyFormat({ fontSize: Math.min(48, Math.round(current.fontSize) + 1) })}
          className="h-6.5 w-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer"
          title="Aumentar tamaño de letra"
        >
          <Plus size={11} />
        </button>
      </div>

      <div className="h-4 w-px bg-slate-300 shrink-0" />

      {/* Bold / Italic / Underline */}
      <div className="flex items-center bg-white border border-slate-300 rounded p-0.5 gap-0.5 shrink-0">
        <button
          type="button"
          onClick={() => onApplyFormat({ bold: !current.bold })}
          className={`w-6 h-5.5 rounded flex items-center justify-center transition-colors cursor-pointer ${
            current.bold
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
          title="Negrita (Bold)"
        >
          <Bold size={12} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={() => onApplyFormat({ italic: !current.italic })}
          className={`w-6 h-5.5 rounded flex items-center justify-center transition-colors cursor-pointer ${
            current.italic
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
          title="Cursiva (Italic)"
        >
          <Italic size={12} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={() => onApplyFormat({ underline: !current.underline })}
          className={`w-6 h-5.5 rounded flex items-center justify-center transition-colors cursor-pointer ${
            current.underline
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
          title="Subrayado (Underline)"
        >
          <Underline size={12} strokeWidth={2.2} />
        </button>
      </div>

      <div className="h-4 w-px bg-slate-300 shrink-0" />

      {/* Text Color Picker */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={(e) => togglePopover('textColor', e)}
          className="h-6.5 px-2 bg-white hover:bg-slate-100 border border-slate-300 rounded flex flex-col items-center justify-center cursor-pointer transition-colors"
          title="Color de letra"
        >
          <span className="text-[11px] font-black leading-none text-slate-800">A</span>
          <span
            className="w-4 h-1 rounded-xs mt-0.5 border border-slate-300"
            style={{ backgroundColor: current.textColor }}
          />
        </button>

        {openMenu === 'textColor' &&
          createPortal(
            <div
              ref={portalRef}
              style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
              className="fixed w-48 bg-white rounded-lg shadow-2xl border border-slate-200 p-2.5 z-[9999] space-y-2"
            >
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Color de Letra
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {TEXT_COLOR_SWATCHES.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      onApplyFormat({ textColor: col });
                      setOpenMenu(null);
                    }}
                    style={{ backgroundColor: col }}
                    className={`w-6 h-6 rounded border cursor-pointer hover:scale-110 transition-transform ${
                      current.textColor.toLowerCase() === col.toLowerCase()
                        ? 'ring-2 ring-blue-500 border-white'
                        : 'border-slate-300'
                    }`}
                    title={col}
                  />
                ))}
                <label
                  className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center cursor-pointer bg-gradient-to-br from-red-400 via-emerald-400 to-blue-500 text-[9px] font-bold text-white"
                  title="Elegir color personalizado"
                >
                  +
                  <input
                    type="color"
                    value={current.textColor.startsWith('#') ? current.textColor : '#1E293B'}
                    onChange={(e) => onApplyFormat({ textColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>,
            document.body
          )}
      </div>

      {/* Text Background / Highlight Color Picker */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={(e) => togglePopover('bgColor', e)}
          className="h-6.5 px-2 bg-white hover:bg-slate-100 border border-slate-300 rounded flex flex-col items-center justify-center cursor-pointer transition-colors"
          title="Color de fondo de letra / celdas"
        >
          <Highlighter size={11} className="text-slate-700" />
          <span
            className="w-4 h-1 rounded-xs mt-0.5 border border-slate-300"
            style={{
              backgroundColor:
                current.textBgColor && current.textBgColor !== 'transparent'
                  ? current.textBgColor
                  : '#FFFFFF',
              backgroundImage:
                !current.textBgColor || current.textBgColor === 'transparent'
                  ? 'linear-gradient(135deg, transparent 45%, #EF4444 45%, #EF4444 55%, transparent 55%)'
                  : undefined,
            }}
          />
        </button>

        {openMenu === 'bgColor' &&
          createPortal(
            <div
              ref={portalRef}
              style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
              className="fixed w-52 bg-white rounded-lg shadow-2xl border border-slate-200 p-2.5 z-[9999] space-y-2"
            >
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Fondo de Letra / Resaltado
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {BG_HIGHLIGHT_SWATCHES.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      onApplyFormat({ textBgColor: col });
                      setOpenMenu(null);
                    }}
                    style={{
                      backgroundColor: col === 'transparent' ? '#FFFFFF' : col,
                    }}
                    className={`w-6 h-6 rounded border cursor-pointer hover:scale-110 transition-transform flex items-center justify-center ${
                      current.textBgColor.toLowerCase() === col.toLowerCase()
                        ? 'ring-2 ring-blue-500 border-white'
                        : 'border-slate-300'
                    }`}
                    title={col === 'transparent' ? 'Sin fondo (Transparente)' : col}
                  >
                    {col === 'transparent' && <Ban size={12} className="text-red-500" />}
                  </button>
                ))}
                <label
                  className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center cursor-pointer bg-gradient-to-br from-yellow-300 via-cyan-300 to-purple-400 text-[9px] font-bold text-slate-800"
                  title="Elegir fondo personalizado"
                >
                  +
                  <input
                    type="color"
                    value={
                      current.textBgColor && current.textBgColor.startsWith('#')
                        ? current.textBgColor
                        : '#FEF08A'
                    }
                    onChange={(e) => onApplyFormat({ textBgColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>,
            document.body
          )}
      </div>

      {/* Contextual Cajetín Quick Dimensions & Auto-Fit when a Cajetín is selected */}
      {singleTableNode && singleTableData && onUpdateTableGeometry && (
        <>
          <div className="h-4 w-px bg-slate-300 shrink-0" />
          <div className="flex items-center gap-1.5 bg-cyan-50/80 border border-cyan-200 rounded-md px-2 py-0.5 shrink-0">
            <span className="text-[10px] font-bold text-cyan-900">Cajetín:</span>
            <label className="flex items-center gap-1 text-[10px] text-slate-600">
              <span>Ancho</span>
              <input
                type="number"
                min={100}
                max={650}
                step={5}
                value={Math.round(singleTableData.width || 215)}
                onChange={(e) => {
                  const val = Math.max(100, Math.min(650, Number(e.target.value) || 215));
                  onUpdateTableGeometry(singleTableNode.id, { width: val });
                }}
                className="w-12 px-1 py-0.5 bg-white border border-cyan-300 rounded text-[10px] font-mono font-bold text-slate-800 outline-none focus:border-blue-500 text-center"
              />
            </label>
            <label className="flex items-center gap-1 text-[10px] text-slate-600">
              <span>Alto</span>
              <input
                type="number"
                min={45}
                max={600}
                step={5}
                value={Math.round(singleTableData.height || 24 + (singleTableData.rows || 3) * 21)}
                onChange={(e) => {
                  const val = Math.max(45, Math.min(600, Number(e.target.value) || 100));
                  onUpdateTableGeometry(singleTableNode.id, { height: val });
                }}
                className="w-12 px-1 py-0.5 bg-white border border-cyan-300 rounded text-[10px] font-mono font-bold text-slate-800 outline-none focus:border-blue-500 text-center"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                const fit = computeAutoFitTableMetrics(singleTableData);
                onUpdateTableGeometry(singleTableNode.id, fit);
              }}
              className="px-1.5 py-0.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title="Auto-ajustar ancho del cajetín y columnas para que no se corte ningún texto"
            >
              <Maximize2 size={10} />
              <span>Auto-ajustar</span>
            </button>
          </div>
        </>
      )}

      {/* Sheet / Canvas Paper Format & Orientation Selector (right of typography controls!) */}
      {onChangePageSize && onChangeOrientation && (
        <>
          <div className="h-4 w-px bg-slate-300 shrink-0" />
          <div
            className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-md px-2 py-0.5 shrink-0"
            title="Formato de hoja y límite punteado del área de trabajo (al agregar etapas se crean hojas del mismo formato)"
          >
            <FileText size={12} className="text-teal-700 shrink-0" />
            <span className="text-[10px] font-bold text-slate-500 hidden md:inline">Hoja:</span>
            <select
              value={pageSize}
              onChange={(e) => onChangePageSize(e.target.value as SheetFormatId)}
              className="h-5.5 bg-transparent text-[11px] font-bold text-slate-800 outline-none cursor-pointer pr-1"
              title="Cambiar tamaño de hoja / lienzo (A4, A3, A2, A1, A0, Carta, Tabloide, 16:9, 4:3)"
            >
              {SHEET_FORMATS.map((fmt) => (
                <option key={fmt.id} value={fmt.id}>
                  {fmt.label}
                </option>
              ))}
            </select>
            <div className="h-3.5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={() =>
                onChangeOrientation(orientation === 'landscape' ? 'portrait' : 'landscape')
              }
              className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title={
                orientation === 'landscape'
                  ? 'Orientación Horizontal (clic para cambiar a Vertical)'
                  : 'Orientación Vertical (clic para cambiar a Horizontal)'
              }
            >
              {orientation === 'landscape' ? (
                <>
                  <RectangleHorizontal size={12} className="text-teal-700" />
                  <span className="hidden lg:inline">Horiz.</span>
                </>
              ) : (
                <>
                  <RectangleVertical size={12} className="text-teal-700" />
                  <span className="hidden lg:inline">Vert.</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Spacer + Apply Font to Entire Diagram Button */}
      <div className="flex-1 min-w-[8px]" />
      <button
        type="button"
        onClick={() => onApplyFontToAll({ fontFamily: current.fontFamily })}
        className="h-6.5 px-2 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md text-[10px] font-bold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
        title="Aplicar este tipo de letra a TODOS los equipos, títulos, formas, líneas y cajetines del flowsheet"
      >
        <Sparkles size={11} className="text-indigo-500" />
        <span className="hidden sm:inline">Aplicar fuente a todo</span>
        <span className="sm:hidden">A todo</span>
      </button>
    </div>
  );
};
