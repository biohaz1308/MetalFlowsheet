import React, { useMemo, useState, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';
import {
  Scale,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  ArrowLeft,
  Table2,
  Factory,
  BarChart3,
  RotateCcw,
  Sparkles,
  Info,
  PlusSquare,
  FlaskConical,
  Zap,
} from 'lucide-react';
import {
  ElectricalBalanceInput,
  MassBalanceState,
  ReagentBalanceInput,
  StreamBalanceInput,
  TableCellBinding,
} from '../../types/equipment';
import { solveMassBalance, SolvedStream, buildLinkedCajetinData } from '../../utils/massBalanceSolver';

interface MassBalanceViewProps {
  projectName: string;
  nodes: Node[];
  edges: Edge[];
  balanceState: MassBalanceState;
  onChangeBalanceState: (next: MassBalanceState) => void;
  onBackToFlowsheet?: () => void;
  onInsertSummaryTable?: (preset: {
    rows: number;
    cols: number;
    title: string;
    data: Record<string, string>;
    cellBindings?: Record<string, TableCellBinding>;
    layerId?: string;
    linkedStreamId?: string;
    linkedBalanceMode?: 'mass' | 'water' | 'reagents' | 'electrical';
    linkedVariables?: string[];
  }) => void;
  isStandaloneWindow?: boolean;
}

const fmt = (v: number | null, dec = 1) =>
  v === null || isNaN(v) ? '—' : v.toLocaleString('es-PE', { minimumFractionDigits: dec, maximumFractionDigits: dec });

/**
 * Controlled decimal numeric input with local draft state while focused.
 * Prevents values (like SG = 2.7) from snapping back while user clears or types "3.2" or "3,2".
 */
interface DecimalInputProps {
  value: number | null | undefined;
  onCommit: (val: number | null) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  title?: string;
  min?: number;
  max?: number;
  decimals?: number;
}

const DecimalInput: React.FC<DecimalInputProps> = ({
  value,
  onCommit,
  disabled = false,
  placeholder,
  className = '',
  title,
  min = 0,
  max,
  decimals = 2,
}) => {
  const [draft, setDraft] = useState<string | null>(null);

  const displayValue =
    draft !== null
      ? draft
      : value !== undefined && value !== null && !isNaN(value)
      ? String(Number(value.toFixed(decimals)))
      : '';

  const parseNum = (raw: string): number | null | 'invalid' => {
    const cleaned = raw.trim().replace(',', '.');
    if (cleaned === '') return null;
    if (cleaned.endsWith('.') || cleaned === '-') return 'invalid';
    const num = Number(cleaned);
    if (!isFinite(num) || isNaN(num)) return 'invalid';
    if (min !== undefined && num < min) return 'invalid';
    if (max !== undefined && num > max) return 'invalid';
    return num;
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      disabled={disabled}
      value={displayValue}
      placeholder={placeholder}
      title={title}
      onFocus={(e) => {
        setDraft(displayValue);
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const raw = e.target.value;
        // Allow digits, single dot or comma
        if (/^[0-9]*[.,]?[0-9]*$/.test(raw)) {
          setDraft(raw);
          const parsed = parseNum(raw);
          if (parsed !== 'invalid') {
            onCommit(parsed);
          }
        }
      }}
      onBlur={() => {
        if (draft !== null) {
          const parsed = parseNum(draft);
          if (parsed !== 'invalid') {
            onCommit(parsed);
          }
        }
        setDraft(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          setDraft(null);
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
};

export const MassBalanceView: React.FC<MassBalanceViewProps> = ({
  projectName,
  nodes,
  edges,
  balanceState,
  onChangeBalanceState,
  onBackToFlowsheet,
  onInsertSummaryTable,
  isStandaloneWindow = false,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'streams' | 'water' | 'reagents' | 'electrical' | 'nodes' | 'summary'
  >('streams');
  const [highlightedStreamId, setHighlightedStreamId] = useState<string | null>(null);
  const [showOnlyMissing, setShowOnlyMissing] = useState(false);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  const solved = useMemo(
    () => solveMassBalance(nodes, edges, balanceState),
    [nodes, edges, balanceState]
  );

  const updateStreamInput = (edgeId: string, patch: Partial<StreamBalanceInput>) => {
    const existing = balanceState.streams[edgeId] || {};
    onChangeBalanceState({
      ...balanceState,
      streams: {
        ...balanceState.streams,
        [edgeId]: { ...existing, ...patch },
      },
    });
  };

  const updateReagentInput = (edgeId: string, patch: Partial<ReagentBalanceInput>) => {
    const existing = balanceState.reagents?.[edgeId] || {};
    onChangeBalanceState({
      ...balanceState,
      reagents: {
        ...(balanceState.reagents || {}),
        [edgeId]: { ...existing, ...patch },
      },
    });
  };

  const updateElectricalInput = (nodeId: string, patch: Partial<ElectricalBalanceInput>) => {
    const existing = balanceState.electrical?.[nodeId] || {};
    onChangeBalanceState({
      ...balanceState,
      electrical: {
        ...(balanceState.electrical || {}),
        [nodeId]: { ...existing, ...patch },
      },
    });
  };

  const handleInsertLinkedCajetin = (
    mode: 'mass' | 'water' | 'reagents' | 'electrical',
    targetId: string,
    targetLayerId: string
  ) => {
    if (!onInsertSummaryTable) return;
    const defaultVars =
      mode === 'water'
        ? ['waterFlow', 'waterDay', 'solidsPct']
        : mode === 'reagents'
        ? ['dosageGt', 'kgPerHour', 'kgPerDay']
        : mode === 'electrical'
        ? ['installedKw', 'operatingKw', 'kwhPerDay']
        : ['tms', 'solidsPct', 'waterFlow', 'slurryMass', 'slurryDensity'];
    const built = buildLinkedCajetinData(solved, balanceState, mode, targetId, defaultVars);
    if (!built) return;
    onInsertSummaryTable({
      ...built,
      layerId: targetLayerId,
      linkedStreamId: targetId,
      linkedBalanceMode: mode,
      linkedVariables: defaultVars,
    });
    if (onBackToFlowsheet) onBackToFlowsheet();
  };

  const updateNodeSplit = (nodeId: string, edgeId: string, pctStr: string) => {
    const val = pctStr === '' ? undefined : parseFloat(pctStr);
    const currentSplits = { ...(balanceState.nodeSplits || {}) };
    const nodeMap = { ...(currentSplits[nodeId] || {}) };
    if (val === undefined || isNaN(val)) {
      delete nodeMap[edgeId];
    } else {
      nodeMap[edgeId] = Math.max(0, Math.min(100, val));
    }
    currentSplits[nodeId] = nodeMap;
    onChangeBalanceState({
      ...balanceState,
      nodeSplits: currentSplits,
    });
  };

  const handleFocusStream = (edgeId: string) => {
    setActiveSubTab('streams');
    setHighlightedStreamId(edgeId);
    setTimeout(() => {
      const el = rowRefs.current[edgeId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    setTimeout(() => setHighlightedStreamId(null), 2600);
  };

  const handleOpenInNewTab = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'balance');
    window.open(url.toString(), '_blank', 'noopener');
  };

  const handleExportCsv = () => {
    const headers = [
      'Código',
      'Corriente',
      'Origen',
      'Destino',
      'Tipo',
      'Sólidos Secos (TMS/h)',
      '% Sólidos',
      'Gravedad Específica (SG)',
      'Agua (m3/h)',
      'Pulpa Total (t/h)',
      'Densidad Pulpa (t/m3)',
      'Caudal Volumétrico (m3/h)',
      `Ley (${balanceState.metalName})`,
      `Fino (${balanceState.metalUnit === '%' ? 't/h' : 'kg/h'})`,
      'Recuperación (%)',
      'Estado',
    ];

    const rows = solved.streams.map((s) => [
      s.code,
      `"${s.label.replace(/"/g, '""')}"`,
      `"${s.sourceTag}"`,
      `"${s.targetTag}"`,
      s.role,
      s.tms !== null ? s.tms.toFixed(2) : 'FALTA',
      s.solidsPct !== null ? s.solidsPct.toFixed(2) : 'FALTA',
      s.sg.toFixed(2),
      s.waterFlow !== null ? s.waterFlow.toFixed(2) : 'FALTA',
      s.slurryMass !== null ? s.slurryMass.toFixed(2) : '',
      s.slurryDensity !== null ? s.slurryDensity.toFixed(3) : '',
      s.slurryVolume !== null ? s.slurryVolume.toFixed(2) : '',
      s.grade !== null ? s.grade.toFixed(3) : '',
      s.metalContent !== null ? s.metalContent.toFixed(3) : '',
      s.recoveryPct !== null ? s.recoveryPct.toFixed(2) : '',
      s.isComplete ? 'Completo' : 'Falta Info',
    ]);

    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Balance_Masa_Agua_${projectName.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleInsertToFlowsheet = () => {
    if (!onInsertSummaryTable) return;
    const maxStreams = Math.min(solved.streams.length, 8);
    const data: Record<string, string> = {
      A1: 'Corriente',
      B1: 'TMS/h',
      C1: '% Sól.',
      D1: 'Agua m³/h',
      E1: 'Pulpa m³/h',
    };
    solved.streams.slice(0, maxStreams).forEach((s, idx) => {
      const r = idx + 2;
      data[`A${r}`] = `${s.code} ${s.sourceTag}→${s.targetTag}`;
      data[`B${r}`] = s.tms !== null ? s.tms.toFixed(1) : 'Falta';
      data[`C${r}`] = s.solidsPct !== null ? `${s.solidsPct.toFixed(1)}%` : 'Falta';
      data[`D${r}`] = s.waterFlow !== null ? s.waterFlow.toFixed(1) : 'Falta';
      data[`E${r}`] = s.slurryVolume !== null ? s.slurryVolume.toFixed(1) : '—';
    });

    onInsertSummaryTable({
      rows: maxStreams + 1,
      cols: 5,
      title: `Balance de Masa y Agua — ${projectName}`,
      data,
    });
    if (onBackToFlowsheet) onBackToFlowsheet();
  };

  const handleResetBalance = () => {
    if (window.confirm('¿Limpiar todos los valores ingresados en el balance de masa y agua?')) {
      onChangeBalanceState({
        ...balanceState,
        streams: {},
        nodeSplits: {},
      });
    }
  };

  const displayedStreams = showOnlyMissing
    ? solved.streams.filter((s) => !s.isComplete)
    : solved.streams;

  const warningDiagnostics = solved.diagnostics.filter((d) => d.severity === 'warning');
  const errorDiagnostics = solved.diagnostics.filter((d) => d.severity === 'error');

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden select-text">
      {/* Top Workspace Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          {!isStandaloneWindow && onBackToFlowsheet && (
            <button
              onClick={onBackToFlowsheet}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Volver al Flowsheet</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center shadow-xs">
              <Scale size={17} />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900 leading-tight flex items-center gap-2">
                <span>Balance de Masa y Balance de Agua</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {solved.summary.completionPct}% Resuelto
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 leading-tight">
                Proyecto: <strong className="text-slate-700">{projectName}</strong> · Sincronizado automáticamente con las corrientes del flowsheet
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Global Parameters Quick Controls */}
          <div className="flex items-center gap-2 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px]">
            <label className="flex items-center gap-1 text-slate-600 font-medium">
              <span>SG Sól.:</span>
              <DecimalInput
                min={0.5}
                max={20}
                decimals={2}
                value={balanceState.defaultSg}
                onCommit={(val) =>
                  onChangeBalanceState({
                    ...balanceState,
                    defaultSg: val && val > 0 ? val : 2.7,
                  })
                }
                className="w-14 px-1.5 py-0.5 bg-white border border-slate-300 rounded text-center font-mono font-bold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <div className="h-3.5 w-px bg-slate-300" />
            <label className="flex items-center gap-1 text-slate-600 font-medium">
              <span>Metal:</span>
              <input
                type="text"
                value={balanceState.metalName}
                onChange={(e) =>
                  onChangeBalanceState({ ...balanceState, metalName: e.target.value })
                }
                className="w-16 px-1.5 py-0.5 bg-white border border-slate-300 rounded font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </label>
            <select
              value={balanceState.metalUnit}
              onChange={(e) =>
                onChangeBalanceState({
                  ...balanceState,
                  metalUnit: e.target.value as '%' | 'g/t',
                })
              }
              className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-slate-700 outline-none"
            >
              <option value="%">%</option>
              <option value="g/t">g/t</option>
            </select>
          </div>

          {onInsertSummaryTable && !isStandaloneWindow && (
            <button
              onClick={handleInsertToFlowsheet}
              disabled={solved.streams.length === 0}
              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
              title="Inserta una tabla resumen del balance directamente en tu diagrama Flowsheet"
            >
              <PlusSquare size={14} />
              <span>Insertar en Flowsheet</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            disabled={solved.streams.length === 0}
            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-40"
            title="Descargar tabla de balance de masa y agua en formato Excel (.csv)"
          >
            <Download size={14} />
            <span>Exportar Excel (.csv)</span>
          </button>

          {!isStandaloneWindow && (
            <button
              onClick={handleOpenInNewTab}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Abrir el Balance de Masa en otra pestaña o ventana independiente"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">Abrir en Otra Ventana</span>
            </button>
          )}

          <button
            onClick={handleResetBalance}
            className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            title="Limpiar datos ingresados en el balance"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs + Legend */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveSubTab('streams')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'streams'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Table2 size={13} />
            <span>Masa ({solved.streams.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('water')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'water'
                ? 'bg-white text-cyan-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplets size={13} />
            <span>Agua ({solved.waterByEquipment.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('reagents')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'reagents'
                ? 'bg-white text-purple-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FlaskConical size={13} />
            <span>Reactivos ({solved.reagentLines.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('electrical')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'electrical'
                ? 'bg-white text-amber-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap size={13} />
            <span>Electricidad ({solved.electricalItems.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('nodes')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'nodes'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Factory size={13} />
            <span>Equipos ({solved.nodeChecks.length})</span>
            {errorDiagnostics.length > 0 && (
              <span className="px-1.5 py-0.2 bg-red-600 text-white text-[10px] rounded-full">
                {errorDiagnostics.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveSubTab('summary')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'summary'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 size={13} />
            <span>Resumen</span>
          </button>
        </div>

        {/* Visual Color Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-amber-100 border-2 border-amber-400 inline-block" />
            <span className="font-semibold text-amber-900">Falta información (Completar)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-emerald-50 border border-emerald-400 inline-block" />
            <span className="text-emerald-800 font-medium">Calculado automáticamente</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-white border border-blue-400 inline-block" />
            <span className="text-blue-800 font-medium">Dato ingresado</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Empty State ONLY if zero streams AND zero reagents AND zero electrical equipment */}
        {solved.streams.length === 0 &&
        solved.reagentLines.length === 0 &&
        solved.electricalItems.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-xl mx-auto mt-8 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Scale size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Aún no hay corrientes conectadas en tu Flowsheet
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Dibuja tus equipos (por ejemplo: Alimentación → Molino → Cajón → Hidrociclón → Flotación) y conéctalos con líneas de proceso en el editor. Automáticamente aparecerán aquí todas las corrientes listas para calcular el Balance de Masa y de Agua.
            </p>
            {onBackToFlowsheet && !isStandaloneWindow && (
              <button
                onClick={onBackToFlowsheet}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Ir al Editor de Flowsheet</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Missing Info / Diagnostics Banner (Yellow Actionable Checklist!) */}
            {(warningDiagnostics.length > 0 || errorDiagnostics.length > 0) ? (
              <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={16} className="text-amber-600 shrink-0" />
                    <h4 className="text-xs font-black text-amber-950 uppercase tracking-wide">
                      Información Faltante para Completar el Balance ({warningDiagnostics.length} pendientes
                      {errorDiagnostics.length > 0 ? ` · ${errorDiagnostics.length} desbalances` : ''})
                    </h4>
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showOnlyMissing}
                      onChange={(e) => setShowOnlyMissing(e.target.checked)}
                      className="accent-amber-600 rounded"
                    />
                    <span>Mostrar solo filas con datos faltantes</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {errorDiagnostics.map((diag) => (
                    <button
                      key={diag.id}
                      onClick={() => setActiveSubTab('nodes')}
                      className="text-left p-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-300 transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] font-bold text-red-800">{diag.title}</div>
                      <div className="text-[10px] text-red-700 leading-tight mt-0.5">{diag.detail}</div>
                    </button>
                  ))}
                  {warningDiagnostics.map((diag) => (
                    <button
                      key={diag.id}
                      onClick={() => handleFocusStream(diag.targetId)}
                      className="text-left p-2 rounded-lg bg-white hover:bg-amber-100/80 border border-amber-300 transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] font-bold text-amber-950 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        <span className="truncate">{diag.title}</span>
                      </div>
                      <div className="text-[10px] text-amber-800 leading-tight mt-0.5">{diag.detail}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-900">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  <span className="text-xs font-bold">
                    ¡Balance de Masa y Balance de Agua 100% completo y cerrado sin errores!
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {solved.summary.totalStreams} corrientes resueltas
                </span>
              </div>
            )}

            {/* SUBTAB 1: INTERACTIVE MASS & WATER BALANCE TABLE */}
            {activeSubTab === 'streams' && (
              <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white text-[11px]">
                        <th className="py-2.5 px-2.5 text-left font-bold border-r border-slate-700 w-16">Cód.</th>
                        <th className="py-2.5 px-2.5 text-left font-bold border-r border-slate-700 min-w-[180px]">
                          Corriente (Origen → Destino)
                        </th>
                        <th className="py-2.5 px-2 text-center font-bold border-r border-slate-700 w-24">Tipo</th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 bg-blue-950/60 w-28">
                          Sólidos<br /><span className="text-[10px] font-normal text-blue-200">TMS/h</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 bg-blue-950/60 w-24">
                          % Sólidos<br /><span className="text-[10px] font-normal text-blue-200">% Cp</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 bg-cyan-950/60 w-28">
                          Agua<br /><span className="text-[10px] font-normal text-cyan-200">m³/h</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 w-20">
                          SG<br /><span className="text-[10px] font-normal text-slate-300">t/m³</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 w-24">
                          Pulpa Total<br /><span className="text-[10px] font-normal text-slate-300">t/h</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 w-24">
                          Dens. Pulpa<br /><span className="text-[10px] font-normal text-slate-300">t/m³</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 w-24">
                          Caudal Vol.<br /><span className="text-[10px] font-normal text-slate-300">m³/h</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 bg-amber-950/40 w-24">
                          Ley {balanceState.metalName}<br /><span className="text-[10px] font-normal text-amber-200">{balanceState.metalUnit}</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold border-r border-slate-700 w-20">
                          Fino<br /><span className="text-[10px] font-normal text-slate-300">{balanceState.metalUnit === '%' ? 't/h' : 'kg/h'}</span>
                        </th>
                        <th className="py-2.5 px-2 text-right font-bold w-20">
                          Recup.<br /><span className="text-[10px] font-normal text-slate-300">%</span>
                        </th>
                        {onInsertSummaryTable && !isStandaloneWindow && (
                          <th className="py-2.5 px-2 text-center font-bold w-20">Cajetín</th>
                        )}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200">
                      {displayedStreams.map((s: SolvedStream) => {
                        const userInput = balanceState.streams[s.edgeId] || {};
                        const isHighlighted = highlightedStreamId === s.edgeId;

                        const getCellClass = (
                          missing: boolean,
                          source: 'user' | 'calc' | 'missing',
                          disabled = false
                        ) => {
                          if (disabled) return 'bg-slate-100 text-slate-400 cursor-not-allowed';
                          if (missing)
                            return 'bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold placeholder:text-amber-700/80 focus:bg-amber-50 focus:ring-2 focus:ring-amber-500';
                          if (source === 'calc')
                            return 'bg-emerald-50/80 border border-emerald-300 text-emerald-900 font-semibold focus:bg-white focus:border-blue-500';
                          return 'bg-white border border-blue-300 text-slate-900 font-bold focus:ring-2 focus:ring-blue-500';
                        };

                        return (
                          <tr
                            key={s.edgeId}
                            ref={(el) => {
                              rowRefs.current[s.edgeId] = el;
                            }}
                            className={`transition-colors ${
                              isHighlighted
                                ? 'bg-amber-200/70'
                                : !s.isComplete
                                ? 'bg-amber-50/30 hover:bg-amber-50/60'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            {/* Code */}
                            <td className="py-2 px-2.5 font-mono font-bold text-slate-700 border-r border-slate-200">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: s.color }}
                                />
                                <span>{s.code}</span>
                              </div>
                            </td>

                            {/* Stream Name & Equipment */}
                            <td className="py-2 px-2.5 border-r border-slate-200">
                              <div className="font-bold text-slate-800 leading-tight">{s.label}</div>
                              <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <span className="font-mono font-semibold text-blue-700">{s.sourceTag}</span>
                                <span>→</span>
                                <span className="font-mono font-semibold text-indigo-700">{s.targetTag}</span>
                                {s.isFreshFeed && (
                                  <span className="ml-1 px-1 py-0.2 bg-blue-100 text-blue-700 rounded text-[9px] font-bold">
                                    ENTRADA
                                  </span>
                                )}
                                {s.isFinalProduct && (
                                  <span className="ml-1 px-1 py-0.2 bg-emerald-100 text-emerald-700 rounded text-[9px] font-bold">
                                    SALIDA
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Stream Role Selector */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200 text-center">
                              <select
                                value={userInput.streamRole || 'auto'}
                                onChange={(e) =>
                                  updateStreamInput(s.edgeId, {
                                    streamRole: e.target.value as StreamBalanceInput['streamRole'],
                                  })
                                }
                                className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded px-1 py-1 font-medium text-slate-700 outline-none focus:border-blue-500"
                              >
                                <option value="auto">
                                  Auto ({s.role === 'water' ? 'Agua' : s.role === 'dry' ? 'Seco' : s.role === 'reagent' ? 'React.' : 'Pulpa'})
                                </option>
                                <option value="slurry">Pulpa</option>
                                <option value="dry">Mineral Seco</option>
                                <option value="water">Agua</option>
                                <option value="reagent">Reactivo</option>
                              </select>
                            </td>

                            {/* TMS/h */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200">
                              <DecimalInput
                                min={0}
                                decimals={2}
                                disabled={s.role === 'water' || s.role === 'reagent'}
                                value={
                                  userInput.tms !== undefined && userInput.tms !== null
                                    ? userInput.tms
                                    : s.tms
                                }
                                placeholder={s.missingTms ? 'Falta TMS' : '0'}
                                onCommit={(val) => updateStreamInput(s.edgeId, { tms: val })}
                                title={
                                  s.tmsSource === 'calc'
                                    ? 'Calculado automáticamente por balance (puedes sobreescribirlo)'
                                    : s.missingTms
                                    ? 'FALTA INFO: Ingresa el Tonelaje Seco (TMS/h)'
                                    : 'Dato ingresado por el usuario'
                                }
                                className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${getCellClass(
                                  s.missingTms,
                                  s.tmsSource,
                                  s.role === 'water' || s.role === 'reagent'
                                )}`}
                              />
                            </td>

                            {/* % Solids */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200">
                              <DecimalInput
                                min={0}
                                max={100}
                                decimals={2}
                                disabled={s.role === 'water' || s.role === 'reagent'}
                                value={
                                  userInput.solidsPct !== undefined && userInput.solidsPct !== null
                                    ? userInput.solidsPct
                                    : s.solidsPct
                                }
                                placeholder={s.missingSolidsPct ? 'Falta %' : '0'}
                                onCommit={(val) => updateStreamInput(s.edgeId, { solidsPct: val })}
                                title={
                                  s.solidsPctSource === 'calc'
                                    ? 'Calculado automáticamente (% Sólidos)'
                                    : s.missingSolidsPct
                                    ? 'FALTA INFO: Ingresa % Sólidos (o el flujo de Agua m³/h)'
                                    : 'Dato ingresado por el usuario'
                                }
                                className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${getCellClass(
                                  s.missingSolidsPct,
                                  s.solidsPctSource,
                                  s.role === 'water' || s.role === 'reagent'
                                )}`}
                              />
                            </td>

                            {/* Water Flow (m3/h) */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200">
                              <DecimalInput
                                min={0}
                                decimals={2}
                                value={
                                  userInput.waterFlow !== undefined && userInput.waterFlow !== null
                                    ? userInput.waterFlow
                                    : s.waterFlow
                                }
                                placeholder={s.missingWater || s.missingSolidsPct ? 'Falta m³/h' : '0'}
                                onCommit={(val) => updateStreamInput(s.edgeId, { waterFlow: val })}
                                title={
                                  s.waterFlowSource === 'calc'
                                    ? 'Calculado automáticamente por balance hídrico'
                                    : s.missingWater
                                    ? 'FALTA INFO: Ingresa el caudal de agua (m³/h)'
                                    : 'Dato ingresado por el usuario'
                                }
                                className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${getCellClass(
                                  s.missingWater || s.missingSolidsPct,
                                  s.waterFlowSource
                                )}`}
                              />
                            </td>

                            {/* SG */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200">
                              <DecimalInput
                                min={0.5}
                                max={20}
                                decimals={2}
                                disabled={s.role === 'water' || s.role === 'reagent'}
                                value={userInput.sg ?? s.sg}
                                onCommit={(val) => updateStreamInput(s.edgeId, { sg: val })}
                                title="Gravedad específica de sólidos (ej. 2.7, 3.2, 4.5)"
                                className="w-full px-1.5 py-1 rounded text-right font-mono text-xs bg-slate-50 border border-slate-300 text-slate-800 font-semibold outline-none focus:bg-white focus:border-blue-500 disabled:opacity-40"
                              />
                            </td>

                            {/* Slurry Mass (t/h) */}
                            <td className="py-2 px-2 text-right font-mono text-slate-700 border-r border-slate-200 bg-slate-50/60">
                              {fmt(s.slurryMass, 1)}
                            </td>

                            {/* Slurry Density (t/m3) */}
                            <td className="py-2 px-2 text-right font-mono text-slate-700 border-r border-slate-200 bg-slate-50/60">
                              {fmt(s.slurryDensity, 3)}
                            </td>

                            {/* Volumetric Flow (m3/h) */}
                            <td className="py-2 px-2 text-right font-mono font-semibold text-blue-900 border-r border-slate-200 bg-blue-50/30">
                              {fmt(s.slurryVolume, 1)}
                            </td>

                            {/* Grade */}
                            <td className="py-1.5 px-1.5 border-r border-slate-200">
                              <DecimalInput
                                min={0}
                                decimals={3}
                                disabled={s.role === 'water' || s.role === 'reagent'}
                                value={
                                  userInput.grade !== undefined && userInput.grade !== null
                                    ? userInput.grade
                                    : s.grade
                                }
                                placeholder="Opcional"
                                onCommit={(val) => updateStreamInput(s.edgeId, { grade: val })}
                                className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${
                                  s.role === 'water' || s.role === 'reagent'
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : s.gradeSource === 'calc'
                                    ? 'bg-emerald-50/70 border border-emerald-300 text-emerald-900 font-semibold'
                                    : 'bg-white border border-slate-200 text-slate-800 focus:border-blue-500'
                                }`}
                              />
                            </td>

                            {/* Metal Content */}
                            <td className="py-2 px-2 text-right font-mono text-slate-700 border-r border-slate-200 bg-slate-50/60">
                              {fmt(s.metalContent, 2)}
                            </td>

                            {/* Recovery % */}
                            <td className="py-2 px-2 text-right font-mono font-bold text-amber-800 bg-amber-50/30">
                              {s.recoveryPct !== null ? `${s.recoveryPct.toFixed(1)}%` : '—'}
                            </td>
                            {onInsertSummaryTable && !isStandaloneWindow && (
                              <td className="py-1.5 px-1.5 text-center border-l border-slate-200">
                                <button
                                  type="button"
                                  onClick={() => handleInsertLinkedCajetin('mass', s.edgeId, 'layer_base')}
                                  className="px-2 py-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 rounded text-[10px] font-bold transition-colors cursor-pointer"
                                  title="Colocar cajetín en vivo de esta corriente en la capa Flowsheet Base"
                                >
                                  + Cajetín
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Helpful tip bar at bottom of table */}
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={13} className="text-blue-600" />
                    <span>
                      <strong>Auto-Propagación Activa:</strong> Al llenar las celdas amarillas de tus corrientes de entrada (y particiones en ciclones/celdas), el motor calcula automáticamente el resto del circuito por conservación de masa y agua.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB: DEDICATED WATER BALANCE */}
            {activeSubTab === 'water' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white rounded-xl border border-cyan-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-cyan-700 uppercase">Agua Fresca (Make-up)</div>
                    <div className="text-2xl font-black text-cyan-900 font-mono mt-1">
                      {fmt(solved.summary.freshWaterM3h, 1)} <span className="text-xs font-semibold">m³/h</span>
                    </div>
                    <div className="text-[11px] text-cyan-700 mt-0.5">
                      {fmt(solved.summary.freshWaterM3d, 0)} m³/día
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-blue-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-blue-700 uppercase">Agua Recuperada / Reclaim</div>
                    <div className="text-2xl font-black text-blue-900 font-mono mt-1">
                      {fmt(solved.summary.reclaimWaterM3h, 1)} <span className="text-xs font-semibold">m³/h</span>
                    </div>
                    <div className="text-[11px] text-blue-700 mt-0.5">
                      {fmt(solved.summary.reclaimWaterM3h * balanceState.operatingHoursPerDay, 0)} m³/día
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-600 uppercase">Consumo Específico Agua</div>
                    <div className="text-2xl font-black text-slate-900 font-mono mt-1">
                      {solved.summary.waterConsumptionM3PerTon !== null
                        ? solved.summary.waterConsumptionM3PerTon.toFixed(2)
                        : '—'}{' '}
                      <span className="text-xs font-semibold text-slate-500">m³/TMS</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Base: {fmt(solved.summary.freshFeedTms, 1)} TMS/h</div>
                  </div>
                </div>

                {/* Water by Stream Table */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                  <div className="px-4 py-2.5 bg-cyan-950 text-white flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Droplets size={14} className="text-cyan-300" />
                      Balance de Agua por Corriente
                    </span>
                    <span className="text-[10px] text-cyan-200">
                      Pulsa "+ Cajetín Agua" para enviarlo a la capa Reactivos y Agua
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-200">
                          <th className="py-2 px-3 text-left">Cód.</th>
                          <th className="py-2 px-3 text-left">Corriente (Origen → Destino)</th>
                          <th className="py-2 px-2 text-center">Tipo</th>
                          <th className="py-2 px-3 text-right">Agua (m³/h)</th>
                          <th className="py-2 px-3 text-right">Agua Diaria (m³/d)</th>
                          <th className="py-2 px-3 text-right">% Sólidos</th>
                          <th className="py-2 px-3 text-right">Ratio (m³/TMS)</th>
                          {onInsertSummaryTable && !isStandaloneWindow && (
                            <th className="py-2 px-2 text-center">En Capa Agua</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {solved.streams.map((s) => {
                          const userInput = balanceState.streams[s.edgeId] || {};
                          const waterDay = s.waterFlow !== null ? s.waterFlow * balanceState.operatingHoursPerDay : null;
                          const ratio = s.waterFlow !== null && s.tms && s.tms > 0 ? s.waterFlow / s.tms : null;
                          return (
                            <tr key={s.edgeId} className="hover:bg-cyan-50/40">
                              <td className="py-2 px-3 font-mono font-bold text-slate-700">{s.code}</td>
                              <td className="py-2 px-3">
                                <span className="font-bold text-slate-800">{s.label}</span>
                                <span className="text-[10px] text-slate-500 block">
                                  {s.sourceTag} → {s.targetTag}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    s.role === 'water'
                                      ? 'bg-cyan-100 text-cyan-800'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {s.role === 'water' ? 'Agua Directa' : 'Agua en Pulpa'}
                                </span>
                              </td>
                              <td className="py-1.5 px-2 text-right w-32">
                                <DecimalInput
                                  min={0}
                                  decimals={2}
                                  value={
                                    userInput.waterFlow !== undefined && userInput.waterFlow !== null
                                      ? userInput.waterFlow
                                      : s.waterFlow
                                  }
                                  placeholder="Falta m³/h"
                                  onCommit={(val) => updateStreamInput(s.edgeId, { waterFlow: val })}
                                  className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${
                                    s.missingWater || s.missingSolidsPct
                                      ? 'bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold'
                                      : s.waterFlowSource === 'calc'
                                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold'
                                      : 'bg-white border border-cyan-400 text-cyan-950 font-bold'
                                  }`}
                                />
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-slate-700">{fmt(waterDay, 0)}</td>
                              <td className="py-2 px-3 text-right font-mono text-slate-700">
                                {s.solidsPct !== null ? `${s.solidsPct.toFixed(1)}%` : '—'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-cyan-800 font-semibold">
                                {ratio !== null ? ratio.toFixed(2) : '—'}
                              </td>
                              {onInsertSummaryTable && !isStandaloneWindow && (
                                <td className="py-1.5 px-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleInsertLinkedCajetin('water', s.edgeId, 'layer_reagents')}
                                    className="px-2 py-1 bg-cyan-50 hover:bg-cyan-600 text-cyan-800 hover:text-white border border-cyan-300 rounded text-[10px] font-bold transition-colors cursor-pointer"
                                  >
                                    + Cajetín Agua
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Water by Equipment Table */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                  <div className="px-4 py-2 bg-slate-800 text-white text-xs font-bold">
                    Balance de Agua por Equipo (Entradas vs Salidas)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-200">
                          <th className="py-2 px-3 text-left">Equipo</th>
                          <th className="py-2 px-3 text-right">Agua Fresca In (m³/h)</th>
                          <th className="py-2 px-3 text-right">Agua en Pulpa In (m³/h)</th>
                          <th className="py-2 px-3 text-right">Total Agua In (m³/h)</th>
                          <th className="py-2 px-3 text-right">Total Agua Out (m³/h)</th>
                          <th className="py-2 px-3 text-right">Diferencia (m³/h)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {solved.waterByEquipment.map((row) => (
                          <tr key={row.nodeId} className="hover:bg-slate-50">
                            <td className="py-2 px-3">
                              <span className="font-mono font-bold text-slate-900 mr-1.5">{row.tag}</span>
                              <span className="text-slate-600">{row.name}</span>
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-cyan-700 font-semibold">
                              {fmt(row.freshWaterInM3h, 1)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-slate-700">
                              {fmt(row.slurryWaterInM3h, 1)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              {fmt(row.totalWaterInM3h, 1)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-blue-900">
                              {fmt(row.waterOutM3h, 1)}
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-mono font-bold ${
                                Math.abs(row.netDiffM3h) < 0.2 ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {row.netDiffM3h >= 0 ? '+' : ''}
                              {fmt(row.netDiffM3h, 1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB: REAGENTS BALANCE (SUMMED BY REAGENT & BY EQUIPMENT) */}
            {activeSubTab === 'reagents' && (
              <div className="space-y-4">
                {solved.reagentLines.length === 0 ? (
                  <div className="bg-white border border-purple-200 rounded-xl p-8 text-center">
                    <FlaskConical size={28} className="text-purple-500 mx-auto mb-2" />
                    <h4 className="text-sm font-bold text-slate-800">
                      No hay líneas de adición de reactivos conectadas todavía
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      En el editor, abre la capa <strong>Reactivos y Agua</strong>, coloca cuadros con <strong>+ Reactivo</strong> (ej. NaCl, HCl, Cal, Xantato) y conéctalos con una flecha a tus molinos o celdas. Automáticamente se listarán y sumarán aquí.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Summed Totals by Reagent Name */}
                    <div className="bg-white border border-purple-200 rounded-xl shadow-xs overflow-hidden">
                      <div className="px-4 py-2.5 bg-purple-950 text-white flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          <FlaskConical size={14} className="text-purple-300" />
                          Resumen Sumado por Reactivo (Consumo Total de Planta)
                        </span>
                        <span className="text-[11px] font-mono text-purple-200">
                          Total: {fmt(solved.summary.totalReagentKgDay, 1)} kg/día
                          {solved.summary.totalReagentDailyCostUsd > 0
                            ? ` · $${fmt(solved.summary.totalReagentDailyCostUsd, 0)}/día`
                            : ''}
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-xs">
                          <thead>
                            <tr className="bg-purple-50 text-purple-950 text-[11px] border-b border-purple-200">
                              <th className="py-2 px-3 text-left">Reactivo</th>
                              <th className="py-2 px-3 text-left">Equipos donde se dosifica</th>
                              <th className="py-2 px-3 text-right">Dosif. Total (g/t)</th>
                              <th className="py-2 px-3 text-right">Consumo (kg/h)</th>
                              <th className="py-2 px-3 text-right">Consumo (kg/día)</th>
                              <th className="py-2 px-3 text-right">Consumo (t/mes)</th>
                              <th className="py-2 px-3 text-right">Costo ($/día)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-purple-100">
                            {solved.reagentTotals.map((rt) => (
                              <tr key={rt.reagentName} className="hover:bg-purple-50/40">
                                <td className="py-2 px-3 font-bold text-purple-900">
                                  {rt.reagentName}{' '}
                                  <span className="text-[10px] font-normal text-purple-600">
                                    ({rt.pointsCount} {rt.pointsCount === 1 ? 'punto' : 'puntos'})
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-slate-700 font-mono text-[11px]">
                                  {rt.equipmentList.join(', ')}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-purple-900">
                                  {fmt(rt.totalDosageGt, 1)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                  {fmt(rt.totalKgH, 2)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                  {fmt(rt.totalKgDay, 1)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-slate-700">
                                  {fmt(rt.totalTonsMonth, 2)}
                                </td>
                                <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">
                                  {rt.totalDailyCostUsd > 0 ? `$${fmt(rt.totalDailyCostUsd, 0)}` : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Detailed Reagents by Equipment Addition Point */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                      <div className="px-4 py-2 bg-slate-900 text-white text-xs font-bold flex items-center justify-between">
                        <span>Detalle de Adición de Reactivos por Equipo</span>
                        <span className="text-[10px] text-slate-300">
                          Base Alimentación Fresca: {fmt(solved.summary.freshFeedTms, 1)} TMS/h
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-200">
                              <th className="py-2 px-3 text-left">Reactivo</th>
                              <th className="py-2 px-3 text-left">Equipo Destino</th>
                              <th className="py-2 px-2 text-right w-28">Dosificación (g/t)</th>
                              <th className="py-2 px-2 text-right w-28">Flujo (kg/h)</th>
                              <th className="py-2 px-2 text-right w-24">Conc. (%)</th>
                              <th className="py-2 px-2 text-right w-24">Solución (L/h)</th>
                              <th className="py-2 px-2 text-right w-24">kg/día</th>
                              <th className="py-2 px-2 text-right w-24">Costo ($/kg)</th>
                              {onInsertSummaryTable && !isStandaloneWindow && (
                                <th className="py-2 px-2 text-center w-24">Cajetín</th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {solved.reagentLines.map((rl) => {
                              const inp = balanceState.reagents?.[rl.edgeId] || {};
                              return (
                                <tr key={rl.edgeId} className={rl.missingDosage ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                                  <td className="py-1.5 px-2">
                                    <input
                                      type="text"
                                      value={inp.reagentName ?? rl.reagentName}
                                      onChange={(e) =>
                                        updateReagentInput(rl.edgeId, { reagentName: e.target.value })
                                      }
                                      className="w-full px-2 py-1 bg-white border border-purple-200 rounded font-bold text-purple-900 text-xs outline-none focus:border-purple-500"
                                    />
                                  </td>
                                  <td className="py-2 px-3">
                                    <span className="font-mono font-bold text-slate-900 mr-1.5">{rl.targetTag}</span>
                                    <span className="text-[11px] text-slate-500">{rl.targetName}</span>
                                  </td>
                                  <td className="py-1.5 px-2">
                                    <DecimalInput
                                      min={0}
                                      decimals={2}
                                      value={inp.dosageGt ?? rl.dosageGt}
                                      placeholder="Falta g/t"
                                      onCommit={(val) => updateReagentInput(rl.edgeId, { dosageGt: val })}
                                      className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${
                                        rl.missingDosage
                                          ? 'bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold'
                                          : 'bg-white border border-purple-300 text-slate-900 font-bold'
                                      }`}
                                    />
                                  </td>
                                  <td className="py-1.5 px-2">
                                    <DecimalInput
                                      min={0}
                                      decimals={2}
                                      value={inp.directKgH ?? rl.kgPerHour}
                                      placeholder="kg/h"
                                      onCommit={(val) => updateReagentInput(rl.edgeId, { directKgH: val })}
                                      className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${
                                        rl.missingDosage
                                          ? 'bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold'
                                          : inp.directKgH == null && rl.kgPerHour !== null
                                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold'
                                          : 'bg-white border border-blue-300 text-slate-900 font-bold'
                                      }`}
                                    />
                                  </td>
                                  <td className="py-1.5 px-2">
                                    <DecimalInput
                                      min={0}
                                      max={100}
                                      decimals={1}
                                      value={inp.concentrationPct}
                                      placeholder="Ej. 10"
                                      onCommit={(val) => updateReagentInput(rl.edgeId, { concentrationPct: val })}
                                      className="w-full px-2 py-1 rounded text-right font-mono text-xs bg-white border border-slate-200 outline-none focus:border-purple-500"
                                    />
                                  </td>
                                  <td className="py-2 px-2 text-right font-mono text-slate-700">
                                    {fmt(rl.solutionLph, 1)}
                                  </td>
                                  <td className="py-2 px-2 text-right font-mono font-bold text-slate-900">
                                    {fmt(rl.kgPerDay, 1)}
                                  </td>
                                  <td className="py-1.5 px-2">
                                    <DecimalInput
                                      min={0}
                                      decimals={2}
                                      value={inp.unitCostUsdKg}
                                      placeholder="$/kg"
                                      onCommit={(val) => updateReagentInput(rl.edgeId, { unitCostUsdKg: val })}
                                      className="w-full px-2 py-1 rounded text-right font-mono text-xs bg-white border border-slate-200 outline-none focus:border-emerald-500"
                                    />
                                  </td>
                                  {onInsertSummaryTable && !isStandaloneWindow && (
                                    <td className="py-1.5 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleInsertLinkedCajetin('reagents', rl.edgeId, 'layer_reagents')}
                                        className="px-2 py-1 bg-purple-50 hover:bg-purple-600 text-purple-800 hover:text-white border border-purple-200 rounded text-[10px] font-bold transition-colors cursor-pointer"
                                      >
                                        + Cajetín
                                      </button>
                                    </td>
                                  )}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* SUBTAB: ELECTRICAL POWER & ENERGY BALANCE */}
            {activeSubTab === 'electrical' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-amber-700 uppercase">Potencia Instalada Total</div>
                    <div className="text-2xl font-black text-amber-950 font-mono mt-1">
                      {fmt(solved.summary.totalInstalledKw, 1)} <span className="text-xs font-semibold">kW</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-orange-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-orange-700 uppercase">Potencia Operativa</div>
                    <div className="text-2xl font-black text-orange-950 font-mono mt-1">
                      {fmt(solved.summary.totalOperatingKw, 1)} <span className="text-xs font-semibold">kW</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-600 uppercase">Energía Diaria</div>
                    <div className="text-2xl font-black text-slate-900 font-mono mt-1">
                      {fmt(solved.summary.totalKwhPerDay, 0)} <span className="text-xs font-semibold">kWh/d</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-blue-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-blue-700 uppercase">Consumo Específico</div>
                    <div className="text-2xl font-black text-blue-950 font-mono mt-1">
                      {solved.summary.specificEnergyKwhPerTon !== null
                        ? solved.summary.specificEnergyKwhPerTon.toFixed(2)
                        : '—'}{' '}
                      <span className="text-xs font-semibold">kWh/TMS</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                  <div className="px-4 py-2.5 bg-amber-950 text-white flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Zap size={14} className="text-amber-300" />
                      Balance Eléctrico por Equipo (Sensores excluidos automáticamente)
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-[11px] border-b border-slate-200">
                          <th className="py-2 px-3 text-left">Tag</th>
                          <th className="py-2 px-3 text-left">Equipo</th>
                          <th className="py-2 px-2 text-right w-28">Pot. Instalada (kW)</th>
                          <th className="py-2 px-2 text-right w-24">Factor Carga (%)</th>
                          <th className="py-2 px-3 text-right">Pot. Operativa (kW)</th>
                          <th className="py-2 px-3 text-right">Energía (kWh/d)</th>
                          <th className="py-2 px-3 text-right">Específico (kWh/t)</th>
                          <th className="py-2 px-2 text-center w-24">Tensión</th>
                          {onInsertSummaryTable && !isStandaloneWindow && (
                            <th className="py-2 px-2 text-center w-24">Cajetín</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {solved.electricalItems.map((el) => {
                          const inp = balanceState.electrical?.[el.nodeId] || {};
                          return (
                            <tr key={el.nodeId} className={el.missingPower ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                              <td className="py-2 px-3 font-mono font-bold text-slate-900">
                                {el.tag}
                                {el.hasExplicitElectricalLink && (
                                  <span className="ml-1.5 text-[9px] bg-amber-100 text-amber-800 px-1 py-0.2 rounded font-bold">
                                    ⚡
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 font-medium text-slate-800">{el.name}</td>
                              <td className="py-1.5 px-2">
                                <DecimalInput
                                  min={0}
                                  decimals={1}
                                  value={inp.installedKw ?? el.installedKw}
                                  placeholder="Falta kW"
                                  onCommit={(val) => updateElectricalInput(el.nodeId, { installedKw: val })}
                                  className={`w-full px-2 py-1 rounded text-right font-mono text-xs outline-none ${
                                    el.missingPower
                                      ? 'bg-amber-100 border-2 border-amber-400 text-amber-950 font-bold'
                                      : 'bg-white border border-amber-300 text-slate-900 font-bold'
                                  }`}
                                />
                              </td>
                              <td className="py-1.5 px-2">
                                <DecimalInput
                                  min={0}
                                  max={120}
                                  decimals={0}
                                  value={inp.loadFactorPct ?? el.loadFactorPct}
                                  onCommit={(val) =>
                                    updateElectricalInput(el.nodeId, { loadFactorPct: val ?? 85 })
                                  }
                                  className="w-full px-2 py-1 rounded text-right font-mono text-xs bg-white border border-slate-200 outline-none focus:border-amber-500"
                                />
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-orange-900">
                                {fmt(el.operatingKw, 1)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-slate-700">
                                {fmt(el.kwhPerDay, 0)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-semibold text-blue-800">
                                {el.kwhPerTon !== null ? el.kwhPerTon.toFixed(2) : '—'}
                              </td>
                              <td className="py-1.5 px-2">
                                <input
                                  type="text"
                                  value={inp.voltage ?? el.voltage}
                                  onChange={(e) =>
                                    updateElectricalInput(el.nodeId, { voltage: e.target.value })
                                  }
                                  className="w-full px-1.5 py-1 text-center font-mono text-[11px] bg-slate-50 border border-slate-200 rounded outline-none focus:bg-white focus:border-amber-500"
                                />
                              </td>
                              {onInsertSummaryTable && !isStandaloneWindow && (
                                <td className="py-1.5 px-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleInsertLinkedCajetin('electrical', el.nodeId, 'layer_electrical')
                                    }
                                    className="px-2 py-1 bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white border border-amber-300 rounded text-[10px] font-bold transition-colors cursor-pointer"
                                  >
                                    + Cajetín
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 2: EQUIPMENT NODE CLOSURE & SPLITTERS */}
            {activeSubTab === 'nodes' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {solved.nodeChecks.map((nc) => {
                  const statusBadge =
                    nc.status === 'balanced'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : nc.status === 'imbalanced'
                      ? 'bg-red-100 text-red-800 border-red-300'
                      : nc.status === 'missing'
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-slate-100 text-slate-700 border-slate-300';

                  const statusLabel =
                    nc.status === 'balanced'
                      ? 'Balance Cerrado OK'
                      : nc.status === 'imbalanced'
                      ? 'Desbalance'
                      : nc.status === 'missing'
                      ? 'Falta Información'
                      : 'Terminal';

                  return (
                    <div
                      key={nc.nodeId}
                      className={`bg-white rounded-xl border p-3.5 shadow-2xs space-y-2.5 ${
                        nc.status === 'imbalanced'
                          ? 'border-red-300'
                          : nc.status === 'missing'
                          ? 'border-amber-300'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-black bg-slate-900 text-white px-2 py-0.5 rounded">
                              {nc.tag}
                            </span>
                            <span className="text-xs font-bold text-slate-800">{nc.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{nc.message}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusBadge}`}>
                          {statusLabel}
                        </span>
                      </div>

                      {/* In vs Out Mini Balance Table */}
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                          <div className="font-bold text-slate-600 uppercase text-[10px] mb-1">
                            Entradas ({nc.inEdges.length})
                          </div>
                          {nc.inEdges.length === 0 ? (
                            <span className="text-slate-400 italic text-[10px]">Sin entradas</span>
                          ) : (
                            <div className="space-y-1">
                              {nc.inEdges.map((e) => (
                                <div key={e.edgeId} className="flex justify-between gap-1">
                                  <span className="truncate text-slate-700">{e.code} ({e.sourceTag})</span>
                                  <span className="font-mono font-semibold text-slate-900 shrink-0">
                                    {e.tms !== null ? `${e.tms.toFixed(1)}t` : '⚠️'} · {e.waterFlow !== null ? `${e.waterFlow.toFixed(1)}m³` : '⚠️'}
                                  </span>
                                </div>
                              ))}
                              <div className="pt-1 mt-1 border-t border-slate-200 flex justify-between font-bold text-blue-900">
                                <span>∑ Entradas:</span>
                                <span className="font-mono">
                                  {fmt(nc.inTms, 1)} t/h · {fmt(nc.inWater, 1)} m³/h
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-200">
                          <div className="font-bold text-slate-600 uppercase text-[10px] mb-1">
                            Salidas ({nc.outEdges.length})
                          </div>
                          {nc.outEdges.length === 0 ? (
                            <span className="text-slate-400 italic text-[10px]">Sin salidas</span>
                          ) : (
                            <div className="space-y-1">
                              {nc.outEdges.map((e) => (
                                <div key={e.edgeId} className="flex justify-between gap-1">
                                  <span className="truncate text-slate-700">{e.code} ({e.targetTag})</span>
                                  <span className="font-mono font-semibold text-slate-900 shrink-0">
                                    {e.tms !== null ? `${e.tms.toFixed(1)}t` : '⚠️'} · {e.waterFlow !== null ? `${e.waterFlow.toFixed(1)}m³` : '⚠️'}
                                  </span>
                                </div>
                              ))}
                              <div className="pt-1 mt-1 border-t border-slate-200 flex justify-between font-bold text-indigo-900">
                                <span>∑ Salidas:</span>
                                <span className="font-mono">
                                  {fmt(nc.outTms, 1)} t/h · {fmt(nc.outWater, 1)} m³/h
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Splitter Mass-Pull / Partition Configuration */}
                      {nc.isSplitter && (
                        <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-2.5 space-y-1.5">
                          <div className="text-[10px] font-bold text-blue-900 uppercase flex items-center gap-1">
                            <Info size={12} />
                            <span>Partición de Sólidos (% Mass Pull) — Opcional para resolver salidas</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {nc.outEdges
                              .filter((o) => o.role !== 'water' && o.role !== 'reagent')
                              .map((outE) => {
                                const curSplit = balanceState.nodeSplits?.[nc.nodeId]?.[outE.edgeId];
                                return (
                                  <label key={outE.edgeId} className="flex items-center justify-between gap-1.5 bg-white px-2 py-1 rounded border border-blue-200 text-[11px]">
                                    <span className="truncate font-semibold text-slate-700">
                                      {outE.code} → {outE.targetTag}
                                    </span>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.5"
                                        placeholder="%"
                                        value={curSplit ?? ''}
                                        onChange={(e) => updateNodeSplit(nc.nodeId, outE.edgeId, e.target.value)}
                                        className={`w-14 px-1.5 py-0.5 rounded text-right font-mono text-xs outline-none ${
                                          outE.missingTms
                                            ? 'bg-amber-100 border border-amber-400 text-amber-950 font-bold'
                                            : 'border border-slate-300'
                                        }`}
                                      />
                                      <span className="text-slate-500 font-bold">%</span>
                                    </div>
                                  </label>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* SUBTAB 3: GLOBAL PLANT & WATER BALANCE SUMMARY */}
            {activeSubTab === 'summary' && (
              <div className="space-y-4 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">Alimentación Fresca</div>
                    <div className="text-2xl font-black text-slate-900 mt-1 font-mono">
                      {fmt(solved.summary.freshFeedTms, 1)} <span className="text-xs font-semibold text-slate-500">TMS/h</span>
                    </div>
                    <div className="text-[11px] text-blue-700 font-semibold mt-1">
                      {fmt(solved.summary.freshFeedTpd, 0)} TMS/día ({balanceState.operatingHoursPerDay} h/d)
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-cyan-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-cyan-700 uppercase flex items-center gap-1">
                      <Droplets size={13} /> Agua Fresca (Make-up)
                    </div>
                    <div className="text-2xl font-black text-cyan-900 mt-1 font-mono">
                      {fmt(solved.summary.freshWaterM3h, 1)} <span className="text-xs font-semibold text-cyan-600">m³/h</span>
                    </div>
                    <div className="text-[11px] text-cyan-700 font-semibold mt-1">
                      Ratio: {solved.summary.waterConsumptionM3PerTon !== null ? `${solved.summary.waterConsumptionM3PerTon.toFixed(2)} m³/TMS` : '—'}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-amber-700 uppercase">Concentrado Final</div>
                    <div className="text-2xl font-black text-amber-900 mt-1 font-mono">
                      {fmt(solved.summary.concentrateTms, 1)} <span className="text-xs font-semibold text-amber-600">TMS/h</span>
                    </div>
                    <div className="text-[11px] text-amber-700 font-semibold mt-1">
                      Recup. {balanceState.metalName}:{' '}
                      {solved.summary.overallRecoveryPct !== null
                        ? `${solved.summary.overallRecoveryPct.toFixed(1)}%`
                        : 'Ingresa leyes'}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">Relaves Totales</div>
                    <div className="text-2xl font-black text-slate-800 mt-1 font-mono">
                      {fmt(solved.summary.tailingsTms, 1)} <span className="text-xs font-semibold text-slate-500">TMS/h</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-semibold mt-1">
                      Agua recirculada: {fmt(solved.summary.reclaimWaterM3h, 1)} m³/h
                    </div>
                  </div>
                </div>

                {/* Progress Bar & Operating Hours Config */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Estado de Completitud del Balance</h4>
                      <p className="text-xs text-slate-500">
                        {solved.summary.completeStreams} de {solved.summary.totalStreams} corrientes completamente resueltas (Masa + Agua + Densidad + Caudal Volumétrico).
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 font-medium">Horas Operación / Día:</span>
                      <input
                        type="number"
                        min="1"
                        max="24"
                        step="0.5"
                        value={balanceState.operatingHoursPerDay}
                        onChange={(e) =>
                          onChangeBalanceState({
                            ...balanceState,
                            operatingHoursPerDay: parseFloat(e.target.value) || 24,
                          })
                        }
                        className="w-16 px-2 py-1 border border-slate-300 rounded font-mono font-bold text-center"
                      />
                    </div>
                  </div>

                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className={`h-full transition-all duration-300 ${
                        solved.summary.completionPct === 100
                          ? 'bg-emerald-500'
                          : solved.summary.completionPct >= 50
                          ? 'bg-blue-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${solved.summary.completionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
