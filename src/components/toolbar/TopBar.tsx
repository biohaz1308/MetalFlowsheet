import React, { useState } from 'react';
import {
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid,
  Magnet,
  Download,
  FilePlus,
  BookOpen,
  Settings,
  Type,
  Activity,
  CheckCircle2,
  ChevronDown,
  FileText,
  Image,
  Presentation,
  Code,
  FolderKanban,
  Save,
  Minimize2,
  PanelLeft,
  PanelRight,
  MousePointer,
  BoxSelect,
  Cloud,
  User,
  LogIn,
  LogOut,
  Sparkles,
  Menu,
  Layers,
  Scale,
  Columns2,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FlowsheetLayer } from '../../types/equipment';

interface TopBarProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onAddTextNode: () => void;
  onOpenTemplates: () => void;
  onOpenPageSettings: () => void;
  onOpenLibrary?: () => void;
  onQuickSave?: () => void;
  isLeftCollapsed?: boolean;
  onToggleLeft?: () => void;
  isRightCollapsed?: boolean;
  onToggleRight?: () => void;
  isCanvasMaximized?: boolean;
  onToggleMaximizeCanvas?: () => void;
  selectionMode?: 'pointer' | 'marquee';
  onSetSelectionMode?: (mode: 'pointer' | 'marquee') => void;
  onNewFlowsheet: () => void;
  onExport: (format: 'png' | 'pptx' | 'svg' | 'pdf' | 'json') => void;
  onImportJson: () => void;
  lastSavedTime?: string;
  onOpenAuth?: () => void;
  onOpenProjects?: () => void;
  activeWorkspace?: 'flowsheet' | 'balance';
  onChangeWorkspace?: (workspace: 'flowsheet' | 'balance') => void;
  isLayersOpen?: boolean;
  onToggleLayers?: () => void;
  activeLayer?: FlowsheetLayer;
  visibleLayerCount?: number;
  totalLayerCount?: number;
  missingBalanceCount?: number;
  onAddStage?: (
    direction: 'right' | 'left',
    preset?: { code: string; title: string; subtitle?: string; color: string }
  ) => void;
  showStages?: boolean;
  stageCount?: number;
  onToggleStages?: () => void;
  onBackToPortal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  projectName,
  onProjectNameChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  showGrid,
  onToggleGrid,
  snapToGrid,
  onToggleSnapToGrid,
  isSimulating,
  onToggleSimulation,
  onAddTextNode,
  onOpenTemplates,
  onOpenPageSettings,
  onOpenLibrary,
  onQuickSave,
  isLeftCollapsed,
  onToggleLeft,
  isRightCollapsed,
  onToggleRight,
  isCanvasMaximized,
  onToggleMaximizeCanvas,
  selectionMode = 'pointer',
  onSetSelectionMode,
  onNewFlowsheet,
  onExport,
  onImportJson,
  lastSavedTime = 'Ahora',
  onOpenAuth,
  onOpenProjects,
  activeWorkspace = 'flowsheet',
  onChangeWorkspace,
  isLayersOpen = false,
  onToggleLayers,
  activeLayer,
  visibleLayerCount,
  totalLayerCount,
  missingBalanceCount = 0,
  onAddStage,
  showStages = true,
  stageCount = 0,
  onToggleStages,
  onBackToPortal,
}) => {
  const { user, signOut } = useAuth();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showStageMenu, setShowStageMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-2 sm:px-3 flex items-center justify-between select-none z-[100] relative shadow-xs overflow-visible min-w-0 gap-1.5 sm:gap-2">
      {/* Left: Brand, Library Drawer Toggle (Mobile/Tablet) & Project Name */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onToggleLeft && (
          <button
            onClick={onToggleLeft}
            className="lg:hidden p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center transition-colors cursor-pointer"
            title={isLeftCollapsed ? 'Abrir Biblioteca de Equipos' : 'Cerrar Biblioteca'}
          >
            <PanelLeft size={16} />
          </button>
        )}

        {onBackToPortal && (
          <button
            onClick={onBackToPortal}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200/80 px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors shrink-0"
            title="Volver al Portal MetalProcess Suite"
          >
            <ArrowLeft size={13} />
            <span className="hidden sm:inline">Portal</span>
          </button>
        )}

        <div className="flex items-center gap-1.5">
          {/* Brand Logo: Technical Flowsheet icon */}
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm font-bold text-xs tracking-tight shrink-0">
            MF
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-900 tracking-tight leading-none">
              MetalFlow
            </span>
            <span className="text-[9px] text-blue-600 font-semibold tracking-wider uppercase leading-tight hidden xs:inline">
              Flowsheet
            </span>
          </div>
        </div>

        <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

        {/* Project Name editable */}
        <div className="flex items-center gap-1">
          {isEditingName ? (
            <input
              type="text"
              value={projectName}
              autoFocus
              onChange={(e) => onProjectNameChange(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setIsEditingName(false);
              }}
              className="text-xs font-semibold text-slate-800 bg-white border border-blue-500 rounded px-2 py-1 outline-none shadow-xs w-28 sm:w-44"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="text-xs font-semibold text-slate-800 hover:text-blue-600 hover:bg-slate-100 px-1 py-0.5 rounded transition-colors text-left max-w-[90px] sm:max-w-[150px] md:max-w-[180px] truncate"
              title="Haz clic para renombrar proyecto"
            >
              {projectName}
            </button>
          )}

          {/* Autosave status indicator */}
          <div className="hidden xl:flex items-center gap-1 text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
            <CheckCircle2 size={10} />
            <span>Guardado</span>
          </div>
        </div>
      </div>

      {/* Center: Tools (Selection Mode, Undo/Redo, Zoom, Grid, Simulation, Text) - hidden on tablet/mobile screens (< 1280px) to prevent bar overflow */}
      <div className="hidden xl:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
        {/* Pointer vs Marquee Multi-Select Tool */}
        <div className="flex items-center bg-white rounded border border-slate-200 p-0.5 shadow-2xs">
          <button
            onClick={() => onSetSelectionMode && onSetSelectionMode('pointer')}
            className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs font-semibold ${
              selectionMode === 'pointer'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Herramienta Puntero: Haz clic para seleccionar o desplazar el lienzo"
          >
            <MousePointer size={14} />
            <span className="hidden 2xl:inline text-[11px]">Puntero</span>
          </button>
          <button
            onClick={() => onSetSelectionMode && onSetSelectionMode('marquee')}
            className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs font-semibold ${
              selectionMode === 'marquee'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Seleccionar Varios: Arrastra un recuadro sobre varios equipos para moverlos juntos"
          >
            <BoxSelect size={14} />
            <span className="hidden 2xl:inline text-[11px]">Seleccionar Varios</span>
          </button>
        </div>

        <div className="h-4 w-px bg-slate-300 mx-0.5" />

        {/* Undo & Redo */}
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-1.5 rounded hover:bg-white text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          title="Deshacer (Ctrl + Z)"
        >
          <Undo size={14} />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="p-1.5 rounded hover:bg-white text-slate-700 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          title="Rehacer (Ctrl + Y)"
        >
          <Redo size={14} />
        </button>

        <div className="h-4 w-px bg-slate-300 mx-0.5" />

        {/* Zoom controls */}
        <button
          onClick={onZoomIn}
          className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors"
          title="Acercar (+)"
        >
          <ZoomIn size={14} />
        </button>
        <button
          onClick={onZoomOut}
          className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors"
          title="Alejar (-)"
        >
          <ZoomOut size={14} />
        </button>
        <button
          onClick={onFitView}
          className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors"
          title="Ajustar a pantalla"
        >
          <Maximize2 size={14} />
        </button>

        {/* Desktop-only secondary tools */}
        <div className="hidden xl:flex items-center gap-1">
          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Grid & Snap */}
          <button
            onClick={onToggleGrid}
            className={`p-1.5 rounded transition-colors ${
              showGrid ? 'bg-white text-blue-600 shadow-xs font-semibold' : 'text-slate-600 hover:bg-white'
            }`}
            title={showGrid ? 'Ocultar cuadrícula' : 'Mostrar cuadrícula'}
          >
            <Grid size={14} />
          </button>
          <button
            onClick={onToggleSnapToGrid}
            className={`p-1.5 rounded transition-colors ${
              snapToGrid ? 'bg-white text-blue-600 shadow-xs font-semibold' : 'text-slate-600 hover:bg-white'
            }`}
            title={snapToGrid ? 'Desactivar ajuste a cuadrícula' : 'Activar ajuste a cuadrícula'}
          >
            <Magnet size={14} />
          </button>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Add Text Annotation */}
          <button
            onClick={onAddTextNode}
            className="p-1.5 rounded hover:bg-white text-slate-700 flex items-center gap-1 text-xs font-medium transition-colors"
            title="Agregar anotación o etiqueta de texto"
          >
            <Type size={14} />
            <span>Texto</span>
          </button>

          {/* Flow Simulation toggle */}
          <button
            onClick={onToggleSimulation}
            className={`px-2 py-1 rounded flex items-center gap-1.5 text-xs font-medium transition-colors ${
              isSimulating
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'hover:bg-white text-slate-700'
            }`}
            title="Simular visualmente el flujo de pulpa en vivo"
          >
            <Activity size={13} className={isSimulating ? 'animate-pulse' : ''} />
            <span>{isSimulating ? 'Flujo Activo' : 'Simular'}</span>
          </button>
        </div>

        <div className="h-4 w-px bg-slate-300 mx-1" />

        {/* Panels Visibility & Canvas Maximize */}
        <div className="flex items-center gap-1 bg-slate-200/60 p-0.5 rounded-lg border border-slate-300/80">
          {onToggleLeft && (
            <button
              onClick={onToggleLeft}
              className={`p-1 rounded text-xs transition-all ${
                isLeftCollapsed
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
              title={isLeftCollapsed ? 'Mostrar Biblioteca de Equipos (Izquierda)' : 'Minimizar Biblioteca (Izquierda)'}
            >
              <PanelLeft size={14} />
            </button>
          )}

          {onToggleMaximizeCanvas && (
            <button
              onClick={onToggleMaximizeCanvas}
              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 transition-all ${
                isCanvasMaximized
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
              title="Pantalla Completa de Lienzo: Minimiza ambos paneles laterales para maximizar el área de trabajo"
            >
              {isCanvasMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              <span className="hidden xl:inline">{isCanvasMaximized ? 'Restaurar' : 'Pantalla Completa'}</span>
            </button>
          )}

          {onToggleRight && (
            <button
              onClick={onToggleRight}
              className={`p-1 rounded text-xs transition-all ${
                isRightCollapsed
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
              title={isRightCollapsed ? 'Mostrar Panel de Propiedades (Derecha)' : 'Minimizar Propiedades (Derecha)'}
            >
              <PanelRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Right: Actions (Capas, Balance, Guardar, Biblioteca, Plantillas, Página, Exportar, Nuevo) */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* + Etapa / Hoja Button (Multi-stage dashed section divider) + 1-click Show/Hide Etapas toggle */}
        {onAddStage && activeWorkspace === 'flowsheet' && (
          <div className="relative flex items-center gap-1">
            {onToggleStages && stageCount > 0 && (
              <button
                onClick={onToggleStages}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors border cursor-pointer shrink-0 ${
                  showStages
                    ? 'bg-white hover:bg-teal-50 text-teal-800 border-teal-300'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 shadow-xs'
                }`}
                title={
                  showStages
                    ? `Ocultar los ${stageCount} marcos de etapas para trabajar limpio en el flowsheet`
                    : `Mostrar los ${stageCount} marcos de etapas ocultos`
                }
              >
                {showStages ? <Eye size={14} className="text-teal-700" /> : <EyeOff size={14} className="text-amber-700" />}
                <span className="hidden lg:inline">{showStages ? 'Etapas' : 'Mostrar Etapas'}</span>
              </button>
            )}

            <button
              onClick={() => setShowStageMenu(!showStageMenu)}
              className="px-2 sm:px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Agregar hoja/sección de siguiente etapa (Chancado, Molienda, Flotación...) separada con línea punteada"
            >
              <Columns2 size={14} className="text-teal-700" />
              <span className="hidden md:inline">+ Etapa</span>
              <ChevronDown size={12} className="text-teal-600" />
            </button>

            {showStageMenu && (
              <div
                className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-1.5 z-[9999] text-xs animate-in fade-in duration-100"
                onMouseLeave={() => setShowStageMenu(false)}
              >
                {onToggleStages && stageCount > 0 && (
                  <>
                    <button
                      onClick={() => {
                        setShowStageMenu(false);
                        onToggleStages();
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between font-bold cursor-pointer ${
                        showStages
                          ? 'hover:bg-amber-50 text-amber-800'
                          : 'hover:bg-teal-50 text-teal-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {showStages ? <EyeOff size={14} /> : <Eye size={14} />}
                        <span>{showStages ? `Ocultar Marcos de Etapas (${stageCount})` : `Mostrar Marcos de Etapas (${stageCount})`}</span>
                      </span>
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                  </>
                )}
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Agregar Hoja / Etapa Separada
                </div>
                <button
                  onClick={() => {
                    setShowStageMenu(false);
                    onAddStage('right');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-teal-50 flex items-center gap-2 text-teal-900 font-bold cursor-pointer"
                >
                  <ArrowRight size={14} className="text-teal-600 shrink-0" />
                  <span>Siguiente Etapa a la Derecha →</span>
                </button>
                <button
                  onClick={() => {
                    setShowStageMenu(false);
                    onAddStage('left');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-teal-50 flex items-center gap-2 text-slate-700 font-semibold cursor-pointer"
                >
                  <ArrowLeft size={14} className="text-slate-500 shrink-0" />
                  <span>← Etapa Previa a la Izquierda</span>
                </button>

                <div className="my-1 border-t border-slate-100" />
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Plantillas de Etapa (Derecha)
                </div>
                {[
                  { code: 'ÁREA 1000', title: 'CHANCADO Y ZARANDERO', subtitle: 'Etapa Seca', color: '#92400E' },
                  { code: 'ÁREA 2000', title: 'MOLIENDA Y CLASIFICACIÓN', subtitle: 'Etapa Húmeda', color: '#1E40AF' },
                  { code: 'ÁREA 3000', title: 'FLOTACIÓN Y REMOLIENDA', subtitle: 'Concentración', color: '#0891B2' },
                  { code: 'ÁREA 4000', title: 'ESPESAMIENTO Y FILTRADO', subtitle: 'Desaguado y Relaves', color: '#059669' },
                  { code: 'ÁREA 5000', title: 'REFINERÍA / LIXIVIACIÓN CIL-CIP', subtitle: 'Hidrometalurgia', color: '#7C3AED' },
                ].map((preset) => (
                  <button
                    key={preset.code}
                    onClick={() => {
                      setShowStageMenu(false);
                      onAddStage('right', preset);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: preset.color }}
                    />
                    <div className="min-w-0">
                      <span className="font-bold block text-[11px] truncate">{preset.title}</span>
                      <span className="text-[10px] text-slate-400 block">{preset.code} · {preset.subtitle}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Layers Toggle Button (Always visible on Flowsheet workspace) */}
        {onToggleLayers && activeWorkspace === 'flowsheet' && (
          <button
            onClick={onToggleLayers}
            className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border cursor-pointer shrink-0 ${
              isLayersOpen
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
            }`}
            title="Administrar Capas del Flowsheet (Reactivos, Instrumentación, Electricidad, Sensores)"
          >
            <Layers size={14} className={isLayersOpen ? 'text-blue-400' : 'text-purple-600'} />
            <span className="hidden sm:inline">Capas</span>
            {activeLayer && (
              <span
                className="w-2 h-2 rounded-full border border-white/80 shrink-0"
                style={{ backgroundColor: activeLayer.color }}
              />
            )}
            {visibleLayerCount !== undefined && totalLayerCount !== undefined && (
              <span className={`text-[10px] font-mono hidden md:inline ${isLayersOpen ? 'text-slate-300' : 'text-purple-600'}`}>
                {visibleLayerCount}/{totalLayerCount}
              </span>
            )}
          </button>
        )}

        {/* Mass & Water Balance Workspace Switcher */}
        {onChangeWorkspace && (
          <button
            onClick={() => onChangeWorkspace(activeWorkspace === 'balance' ? 'flowsheet' : 'balance')}
            className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border cursor-pointer shrink-0 ${
              activeWorkspace === 'balance'
                ? 'bg-cyan-600 hover:bg-cyan-700 text-white border-cyan-700 shadow-xs'
                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-300'
            }`}
            title="Abrir pestaña de Balance de Masa y Balance de Agua del flowsheet actual"
          >
            <Scale size={14} className={activeWorkspace === 'balance' ? 'text-white' : 'text-cyan-700'} />
            <span className="hidden sm:inline">
              {activeWorkspace === 'balance' ? 'Ver Flowsheet' : 'Balance'}
            </span>
            {activeWorkspace === 'flowsheet' && missingBalanceCount > 0 && (
              <span
                className="px-1.5 py-0.2 bg-amber-400 text-amber-950 text-[9px] font-black rounded-full"
                title={`${missingBalanceCount} datos faltantes en el balance`}
              >
                {missingBalanceCount}
              </span>
            )}
          </button>
        )}

        {/* Desktop-only Action Buttons (screens >= 1280px) */}
        <div className="hidden xl:flex items-center gap-1.5">
          {/* Quick Save to Library */}
          {onQuickSave && (
            <button
              onClick={onQuickSave}
              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-emerald-300 shadow-xs"
              title="Guardar flowsheet en la biblioteca de proyectos"
            >
              <Save size={14} />
              <span className="hidden xl:inline">Guardar</span>
            </button>
          )}

          {/* Project Library modal trigger */}
          {onOpenLibrary && (
            <button
              onClick={onOpenLibrary}
              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-indigo-200"
              title="Abrir tu biblioteca de flowsheets y proyectos guardados"
            >
              <FolderKanban size={14} />
              <span className="hidden xl:inline">Biblioteca</span>
            </button>
          )}

          {/* Plantillas modal trigger */}
          <button
            onClick={onOpenTemplates}
            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border border-blue-200"
            title="Abrir galería de plantillas de plantas concentradoras"
          >
            <BookOpen size={14} />
            <span className="hidden xl:inline">Plantillas</span>
          </button>

          {/* Page Configuration */}
          <button
            onClick={onOpenPageSettings}
            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            title="Configuración de página y marco"
          >
            <Settings size={15} />
          </button>

          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download size={13} />
              <span>Exportar</span>
              <ChevronDown size={13} />
            </button>

            {showExportMenu && (
              <div
                className="absolute right-0 mt-1 w-56 bg-white rounded-lg shadow-2xl border border-slate-200 py-1.5 z-[9999] text-xs animate-in fade-in duration-100"
                onMouseLeave={() => setShowExportMenu(false)}
              >
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Formatos de Exportación
                </div>
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onExport('png');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 text-slate-700"
                >
                  <Image size={15} className="text-blue-600" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Imagen PNG HD</span>
                    <span className="text-[10px] text-slate-400">Alta resolución para informes</span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onExport('pptx');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 text-slate-700"
                >
                  <Presentation size={15} className="text-orange-600" />
                  <div className="flex flex-col">
                    <span className="font-semibold">PowerPoint (.pptx)</span>
                    <span className="text-[10px] text-slate-400">Diapositiva 16:9 con diagrama nítido</span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onExport('svg');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 text-slate-700"
                >
                  <Code size={15} className="text-indigo-600" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Vector SVG</span>
                    <span className="text-[10px] text-slate-400">Gráfico vectorial escalable</span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onExport('pdf');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 text-slate-700"
                >
                  <FileText size={15} className="text-red-600" />
                  <div className="flex flex-col">
                    <span className="font-semibold">Documento PDF</span>
                    <span className="text-[10px] text-slate-400">Plano de ingeniería para impresión</span>
                  </div>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Proyecto MetalFlow
                </div>
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onExport('json');
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-medium"
                >
                  <span>Descargar Proyecto (.json)</span>
                </button>
                <button
                  onClick={() => {
                    setShowExportMenu(false);
                    onImportJson();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 font-medium"
                >
                  <span>Cargar Proyecto (.json)</span>
                </button>
              </div>
            )}
          </div>

          {/* New Flowsheet */}
          <button
            onClick={onNewFlowsheet}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors border border-slate-200"
            title="Crear un nuevo diagrama en blanco"
          >
            <FilePlus size={14} />
            <span>Nuevo</span>
          </button>
        </div>

        {/* Mobile & Tablet Tools Dropdown Menu (screens < 1280px like iPad / Android tablets / mobile) */}
        <div className="relative xl:hidden">
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors border border-slate-200 cursor-pointer shrink-0"
            title="Menú de herramientas"
          >
            <Menu size={16} />
            <span className="hidden sm:inline">Menú</span>
          </button>

          {showMobileMenu && (
            <div
              className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-[9999] text-xs animate-in fade-in duration-150 divide-y divide-slate-100"
              onMouseLeave={() => setShowMobileMenu(false)}
            >
              <div className="p-1.5 space-y-0.5">
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onNewFlowsheet();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <FilePlus size={15} className="text-slate-500" />
                  <span>Nuevo Flowsheet en Blanco</span>
                </button>
                {onQuickSave && (
                  <button
                    onClick={() => {
                      setShowMobileMenu(false);
                      onQuickSave();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-emerald-50 rounded-lg flex items-center gap-2.5 text-emerald-700 font-medium"
                  >
                    <Save size={15} className="text-emerald-600" />
                    <span>Guardar Flowsheet</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onOpenTemplates();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-blue-50 rounded-lg flex items-center gap-2.5 text-blue-700 font-medium"
                >
                  <BookOpen size={15} className="text-blue-600" />
                  <span>Plantillas de Concentradora</span>
                </button>
                {onOpenLibrary && (
                  <button
                    onClick={() => {
                      setShowMobileMenu(false);
                      onOpenLibrary();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-indigo-50 rounded-lg flex items-center gap-2.5 text-indigo-700 font-medium"
                  >
                    <FolderKanban size={15} className="text-indigo-600" />
                    <span>Biblioteca de Proyectos</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onOpenPageSettings();
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <Settings size={15} className="text-slate-500" />
                  <span>Configuración de Plano / Página</span>
                </button>
              </div>

              {/* Mobile Export options */}
              <div className="p-1.5 space-y-0.5">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Exportar Plano
                </div>
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onExport('png');
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <Image size={15} className="text-blue-600" />
                  <span>Exportar Imagen PNG HD</span>
                </button>
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onExport('pdf');
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <FileText size={15} className="text-red-600" />
                  <span>Exportar Documento PDF</span>
                </button>
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onExport('pptx');
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <Presentation size={15} className="text-orange-600" />
                  <span>Exportar PowerPoint (.pptx)</span>
                </button>
                <button
                  onClick={() => {
                    setShowMobileMenu(false);
                    onExport('json');
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 rounded-lg flex items-center gap-2.5 text-slate-700 font-medium"
                >
                  <Download size={15} className="text-indigo-600" />
                  <span>Descargar Archivo .json</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-slate-200" />

        {/* Cloud Flowsheets Button (ALWAYS VISIBLE on all viewports) */}
        <button
          onClick={() => {
            if (user) {
              onOpenProjects?.();
            } else {
              onOpenAuth?.();
            }
          }}
          className="px-2 sm:px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          title="Ver o guardar tus flowsheets en la nube"
        >
          <Cloud size={14} className="text-blue-600 shrink-0" />
          <span className="hidden sm:inline">Mis Flowsheets</span>
          <span className="sm:hidden text-[11px]">Nube</span>
          {user && (
            <span
              className={`px-1.5 py-0.2 text-white text-[10px] font-bold rounded-full ${
                user.plan === 'enterprise'
                  ? 'bg-cyan-600'
                  : user.plan === 'pro'
                  ? 'bg-orange-500'
                  : 'bg-blue-600'
              }`}
            >
              {user.plan === 'enterprise' ? 'Ent' : user.plan === 'pro' ? 'Pro' : 'Free'}
            </span>
          )}
        </button>

        {/* User Auth Profile / Login Button (ALWAYS VISIBLE on all viewports) */}
        {!user ? (
          <button
            onClick={onOpenAuth}
            className="px-2.5 sm:px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <User size={13} className="shrink-0" />
            <span className="whitespace-nowrap">Iniciar Sesión</span>
          </button>
        ) : (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-1.5 p-1 pr-1.5 sm:pr-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shrink-0"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || user.email}
                  className="w-6 h-6 rounded-full object-cover border border-slate-300 shrink-0"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                  {(user.name || user.email || 'U').substring(0, 2).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-bold text-slate-800 max-w-[65px] sm:max-w-[85px] md:max-w-[110px] truncate">
                {user.name || user.email.split('@')[0]}
              </span>
              <ChevronDown size={12} className="text-slate-400 shrink-0" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-2 animate-in fade-in">
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="font-bold text-xs text-slate-900 truncate">{user.name || 'Usuario MetalFlow'}</div>
                  <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        user.plan === 'free'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {user.plan === 'enterprise'
                        ? 'Plan Enterprise (Ilimitado)'
                        : user.plan === 'pro'
                        ? 'Plan Ingeniero Pro (Ilimitado)'
                        : 'Plan Freemium (2 Flowsheets)'}
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenProjects?.();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Cloud size={14} className="text-blue-600" />
                    <span>Mis Proyectos en la Nube</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      alert('MetalFlow Pro: Proyectos ilimitados, colaboración multi-usuario y exportación HD sin marcas de agua. ¡Pronto disponible!');
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-amber-50 text-amber-800 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Sparkles size={14} className="text-amber-600" />
                    <span>Mejorar a Plan Pro</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      signOut();
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut size={13} />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
