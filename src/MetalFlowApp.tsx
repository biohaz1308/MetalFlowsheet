import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  reconnectEdge,
  ConnectionMode,
  Connection,
  Edge,
  Node,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useReactFlow,
  MarkerType,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { EquipmentNode } from './components/nodes/EquipmentNode';
import { AnnotationNode } from './components/nodes/AnnotationNode';
import { ShapeNode } from './components/nodes/ShapeNode';
import { ImageNode } from './components/nodes/ImageNode';
import { TableNode } from './components/nodes/TableNode';
import { ProcessEdge } from './components/edges/ProcessEdge';
import { TopBar } from './components/toolbar/TopBar';
import {
  FormatToolbar,
  UniversalFormatPatch,
  ResolvedFormatState,
  computeAutoFitTableMetrics,
  FONT_FAMILIES,
} from './components/toolbar/FormatToolbar';
import { EquipmentLibrary } from './components/sidebar/EquipmentLibrary';
import { PropertiesPanel } from './components/inspector/PropertiesPanel';
import { EquipmentDesignerModal } from './components/modals/EquipmentDesignerModal';
import { ChevronLeft, ChevronRight, BoxSelect, AlignCenter, Copy } from 'lucide-react';
import { TemplatesModal } from './components/modals/TemplatesModal';
import { PageSettingsModal } from './components/modals/PageSettingsModal';
import { PortEditorModal } from './components/modals/PortEditorModal';
import { ProjectLibraryModal } from './components/modals/ProjectLibraryModal';
import { AuthModal } from './components/auth/AuthModal';
import { useAuth } from './context/AuthContext';
import { MyProjectsModal } from './components/modals/MyProjectsModal';
import { SavedFlowsheet } from './services/flowsheetService';
import { DraggableCommentsDialog } from './components/common/DraggableCommentsDialog';
import { ContextMenu } from './components/common/ContextMenu';
import { TitleBlockNode } from './components/nodes/TitleBlockNode';
import { StageSectionNode } from './components/nodes/StageSectionNode';
import { LayersPanel } from './components/canvas/LayersPanel';
import { MassBalanceView } from './components/balance/MassBalanceView';
import {
  solveMassBalance,
  buildLinkedCajetinData,
  resolveBalanceVariableValue,
} from './utils/massBalanceSolver';
import { FLOWSHEET_TEMPLATES, FlowsheetTemplate } from './data/templates';
import { EQUIPMENT_CATALOG, STREAM_TYPES } from './data/equipmentCatalog';
import {
  EquipmentDefinition,
  EquipmentNodeData,
  ProcessEdgeData,
  ShapeType,
  ShapeNodeData,
  LineComment,
  PortDefinition,
  StreamType,
  FlowsheetLayer,
  DEFAULT_LAYERS,
  MassBalanceState,
  TableCellBinding,
} from './types/equipment';
import {
  exportToPng,
  exportToSvg,
  exportToPdf,
  exportToPptx,
  exportToJson,
  importFromJson,
  ProjectData,
} from './utils/exportUtils';
import { saveCurrentProject, loadCurrentProject, saveProjectToLibrary } from './utils/storageUtils';
import {
  SheetFormatId,
  SheetOrientation,
  DEFAULT_SHEET_FORMAT,
  DEFAULT_SHEET_ORIENTATION,
  SHEET_GAP_PX,
  DEFAULT_TITLEBLOCK_W,
  DEFAULT_TITLEBLOCK_H,
  getSheetDimensions,
  getTitleBlockCornerPosition,
  buildDefaultSheetNodes,
} from './utils/sheetFormats';

const nodeTypes = {
  equipment: EquipmentNode,
  annotation: AnnotationNode,
  shape: ShapeNode,
  image: ImageNode,
  table: TableNode,
  titleblock: TitleBlockNode,
  stage: StageSectionNode,
};

const defaultTitleBlockNode: Node = {
  id: 'node_title_block_main',
  type: 'titleblock',
  position: { x: 2000, y: 560 },
  data: {
    plantTitle: 'PLANTA CONCENTRADORA MINERA',
    companyLogoText: 'METALFLOW',
    projectName: 'Flowsheet Molienda y Clasificación (SAG-Bolas-Ciclones)',
    drawingType: 'FLOWSHEET PFD',
    scale: 'S/E (ESQUEMÁTICO)',
    drawingNumber: 'DWG-MET-001',
    revision: 'Rev B',
    date: '26/11/2026',
    designedBy: 'Ing. Metalurgista',
    approvedBy: 'Superintendencia Planta',
    customFields: [
      { id: 'f1', label: 'ÁREA', value: '3100 - Molienda' },
    ],
    width: 340,
    height: 180,
  },
};

const edgeTypes = {
  process: ProcessEdge,
};

function FlowsheetEditor({ onBackToPortal }: { onBackToPortal?: () => void }) {
  const { user, isLoading } = useAuth();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView, zoomIn, zoomOut } = useReactFlow();

  // Load initial project from storage or default to a clean framed engineering sheet + bottom-right TitleBlock
  const initialProject = useMemo(() => {
    const saved = loadCurrentProject();
    if (saved && saved.nodes?.length > 0) {
      const savedFormat: SheetFormatId =
        (saved.pageSettings?.pageSize as SheetFormatId) || DEFAULT_SHEET_FORMAT;
      const savedOrient: SheetOrientation =
        (saved.pageSettings?.orientation as SheetOrientation) || DEFAULT_SHEET_ORIENTATION;
      const dims = getSheetDimensions(savedFormat, savedOrient);

      // Migrate any old grey fills to crisp white
      let cleanedNodes = saved.nodes.map((n) => ({
        ...n,
        data: {
          ...(n.data as any),
          fillColor: (n.data as any)?.fillColor === '#F8FAFC' ? '#FFFFFF' : (n.data as any)?.fillColor || '#FFFFFF',
        },
      }));

      const hasStageSheet = cleanedNodes.some((n) => n.type === 'stage');
      const hasTitleBlock = cleanedNodes.some((n) => n.type === 'titleblock');
      const hasProcessContent = cleanedNodes.some(
        (n) => n.type !== 'titleblock' && n.type !== 'stage'
      );

      if (!hasStageSheet) {
        // Always ensure a framed engineering sheet exists around the workspace
        let sheetX = 40;
        let sheetY = 40;
        let sheetW = dims.width;
        let sheetH = dims.height;

        if (hasProcessContent) {
          const contentNodes = cleanedNodes.filter(
            (n) => n.type !== 'titleblock' && n.type !== 'stage'
          );
          const xs = contentNodes.map((n) => n.position.x);
          const ys = contentNodes.map((n) => n.position.y);
          sheetX = Math.round(Math.min(...xs) - 80);
          sheetY = Math.round(Math.min(...ys) - 80);
          sheetW = Math.max(dims.width, Math.round(Math.max(...xs) + 360 - sheetX));
          sheetH = Math.max(dims.height, Math.round(Math.max(...ys) + 260 - sheetY));
        }

        const sheetNode: Node = {
          id: `stage_${Date.now()}_sheet1`,
          type: 'stage',
          zIndex: -10,
          position: { x: sheetX, y: sheetY },
          data: {
            stageCode: 'ÁREA 1000',
            title: 'ETAPA 1: PROCESO PRINCIPAL',
            subtitle: 'Doble clic para renombrar (ej. Chancado)',
            accentColor: '#1E40AF',
            width: sheetW,
            height: sheetH,
            sheetFormatLabel: dims.badge,
          },
        };

        // If the project was empty except for a floating titleblock, snap it cleanly to bottom-right!
        if (!hasProcessContent && hasTitleBlock) {
          cleanedNodes = cleanedNodes.map((n) => {
            if (n.type !== 'titleblock') return n;
            const tbW = (n.data as any)?.width || DEFAULT_TITLEBLOCK_W;
            const tbH = (n.data as any)?.height || DEFAULT_TITLEBLOCK_H;
            return {
              ...n,
              position: getTitleBlockCornerPosition({ x: sheetX, y: sheetY }, sheetW, sheetH, tbW, tbH),
            };
          });
        }

        cleanedNodes = [sheetNode, ...cleanedNodes];
      }

      if (!hasTitleBlock) {
        const firstStage = cleanedNodes.find((n) => n.type === 'stage');
        const tbPos = firstStage
          ? getTitleBlockCornerPosition(
              firstStage.position,
              (firstStage.data as any)?.width || dims.width,
              (firstStage.data as any)?.height || dims.height
            )
          : getTitleBlockCornerPosition({ x: 40, y: 40 }, dims.width, dims.height);
        cleanedNodes = [
          ...cleanedNodes,
          {
            ...defaultTitleBlockNode,
            position: tbPos,
            data: {
              ...defaultTitleBlockNode.data,
              projectName: saved.projectName || 'Nuevo Flowsheet de Planta',
            },
          },
        ];
      }

      return {
        ...saved,
        nodes: cleanedNodes,
        pageSettings: { pageSize: savedFormat, orientation: savedOrient },
      };
    }

    // Default first-visit canvas: crisp dashed A3 Horizontal engineering sheet + TitleBlock in bottom-right corner
    return {
      projectName: 'Nuevo Flowsheet de Planta',
      nodes: buildDefaultSheetNodes(
        DEFAULT_SHEET_FORMAT,
        DEFAULT_SHEET_ORIENTATION,
        'Nuevo Flowsheet de Planta'
      ),
      edges: [],
      pageSettings: {
        pageSize: DEFAULT_SHEET_FORMAT,
        orientation: DEFAULT_SHEET_ORIENTATION,
      },
    };
  }, []);

  const [projectName, setProjectName] = useState<string>(initialProject.projectName || 'Flowsheet Planta Concentradora');
  const [nodes, setNodes, onNodesChange] = useNodesState(initialProject.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialProject.edges);

  // Undo / Redo history
  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Canvas Settings
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>('Ahora');

  // Active stream type for new connections
  const [activeStreamType, setActiveStreamType] = useState<StreamType>('slurry');

  // Tool mode: 'pointer' (click & pan) vs 'marquee' (box select multiple nodes & move together)
  const [selectionMode, setSelectionMode] = useState<'pointer' | 'marquee'>('pointer');

  // Modals & Panels
  const [isTemplatesOpen, setIsTemplatesOpen] = useState<boolean>(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState<boolean>(false);
  const [isPageSettingsOpen, setIsPageSettingsOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isMyProjectsModalOpen, setIsMyProjectsModalOpen] = useState<boolean>(false);
  const [isLayersOpen, setIsLayersOpen] = useState<boolean>(false);

  // Active Workspace: Flowsheet Editor vs Mass & Water Balance Tab (also supports ?view=balance standalone window)
  const isStandaloneBalanceWindow = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('view') === 'balance';
  }, []);
  const [activeWorkspace, setActiveWorkspace] = useState<'flowsheet' | 'balance'>(() =>
    isStandaloneBalanceWindow ? 'balance' : 'flowsheet'
  );

  // CAD-Style Flowsheet Layers State
  const [layers, setLayers] = useState<FlowsheetLayer[]>(() => {
    const savedLayers = (initialProject as any)?.layers;
    if (Array.isArray(savedLayers) && savedLayers.length > 0) {
      return savedLayers;
    }
    return DEFAULT_LAYERS;
  });
  const [activeLayerId, setActiveLayerId] = useState<string>('layer_base');

  // Mass & Water Balance State
  const [massBalance, setMassBalance] = useState<MassBalanceState>(() => {
    const savedBal = (initialProject as any)?.massBalance;
    if (savedBal && typeof savedBal === 'object') {
      return {
        metalName: savedBal.metalName || 'Cu',
        metalUnit: savedBal.metalUnit || '%',
        defaultSg: savedBal.defaultSg || 2.7,
        operatingHoursPerDay: savedBal.operatingHoursPerDay || 24,
        streams: savedBal.streams || {},
        nodeSplits: savedBal.nodeSplits || {},
      };
    }
    return {
      metalName: 'Cu',
      metalUnit: '%',
      defaultSg: 2.7,
      operatingHoursPerDay: 24,
      streams: {},
      nodeSplits: {},
    };
  });
  const [portEditorState, setPortEditorState] = useState<{
    equipment: EquipmentDefinition | null;
    targetNodeId?: string | null;
  }>({ equipment: null, targetNodeId: null });
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Independent Draggable Line Comments Dialog State
  const [activeCommentsEdge, setActiveCommentsEdge] = useState<{
    edgeId: string;
    edgeLabel: string;
    streamColor: string;
    comments: LineComment[];
  } | null>(null);

  // Sidebar Collapse states (Full Screen Canvas Mode, responsive default for iPad/tablets/mobile)
  const [isLeftCollapsed, setIsLeftCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024;
    }
    return false;
  });
  const [isRightCollapsed, setIsRightCollapsed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1280;
    }
    return false;
  });

  // Left Panel Width state (resizable with drag)
  const [leftPanelWidth, setLeftPanelWidth] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('metalflow-left-width');
      return saved ? Math.max(220, Math.min(650, parseInt(saved, 10))) : 288;
    } catch {
      return 288;
    }
  });
  const [isResizingLeft, setIsResizingLeft] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('metalflow-left-width', String(leftPanelWidth));
    } catch {}
  }, [leftPanelWidth]);

  const handleLeftResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingLeft(true);
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(220, Math.min(650, startWidth + delta));
      setLeftPanelWidth(newWidth);
    };

    const onMouseUp = () => {
      setIsResizingLeft(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }, [leftPanelWidth]);

  // Equipment Paint Designer Modal State
  const [designerEquipment, setDesignerEquipment] = useState<{
    isOpen: boolean;
    equipment?: EquipmentDefinition | null;
    targetNodeId?: string | null;
  }>({ isOpen: false });

  // Page layout (default A3 Horizontal engineering sheet, persisted per project)
  const [pageSize, setPageSize] = useState<SheetFormatId>(
    ((initialProject as any)?.pageSettings?.pageSize as SheetFormatId) || DEFAULT_SHEET_FORMAT
  );
  const [orientation, setOrientation] = useState<SheetOrientation>(
    ((initialProject as any)?.pageSettings?.orientation as SheetOrientation) || DEFAULT_SHEET_ORIENTATION
  );
  const [showTitleBlock, setShowTitleBlock] = useState<boolean>(true);
  const [plantTitle, setPlantTitle] = useState<string>('PLANTA CONCENTRADORA MINERA');
  const [drawingNumber, setDrawingNumber] = useState<string>('DWG-MET-001');
  const [revision, setRevision] = useState<string>('Rev B');

  // Hydrate custom ports from localStorage on mount
  useEffect(() => {
    try {
      const savedCustomPorts = localStorage.getItem('metalflow-custom-ports');
      if (savedCustomPorts) {
        const parsed = JSON.parse(savedCustomPorts);
        Object.entries(parsed).forEach(([eqId, ports]) => {
          const eq = EQUIPMENT_CATALOG.find((e) => e.id === eqId);
          if (eq && Array.isArray(ports)) {
            eq.ports = ports as PortDefinition[];
          }
        });

        // Also update any nodes on canvas matching these custom ports
        setNodes((nds) =>
          nds.map((n) => {
            const eqId = (n.data as any)?.equipmentId;
            if (eqId && parsed[eqId]) {
              return {
                ...n,
                data: {
                  ...(n.data as any),
                  customPorts: parsed[eqId],
                },
              };
            }
            return n;
          })
        );
      }
    } catch (e) {
      console.error('Error hydrating custom ports:', e);
    }
  }, [setNodes]);

  // Listen for metalflow:open-comments event dispatched by edges
  useEffect(() => {
    const handleOpenComments = (e: any) => {
      if (e.detail) {
        setActiveCommentsEdge({
          edgeId: e.detail.edgeId,
          edgeLabel: e.detail.edgeLabel || e.detail.label || 'Línea de Proceso',
          streamColor: e.detail.streamColor || e.detail.color || '#374151',
          comments: e.detail.comments || [],
        });
      }
    };
    window.addEventListener('metalflow:open-comments' as any, handleOpenComments);
    return () => window.removeEventListener('metalflow:open-comments' as any, handleOpenComments);
  }, []);

  // Listen for metalflow node and edge update events (dragged labels, waypoints, resizing, table edits)
  useEffect(() => {
    const handleUpdateLabelPos = (e: any) => {
      if (e.detail?.edgeId) {
        setEdges((eds) =>
          eds.map((edge) => {
            if (edge.id === e.detail.edgeId) {
              return {
                ...edge,
                data: {
                  ...(edge.data as any),
                  labelOffsetX: e.detail.labelOffsetX,
                  labelOffsetY: e.detail.labelOffsetY,
                },
              };
            }
            return edge;
          })
        );
      }
    };

    const handleUpdateEdgeData = (e: any) => {
      const { edgeId, data } = e.detail || {};
      if (edgeId && data) {
        setEdges((eds) =>
          eds.map((edge) => {
            if (edge.id === edgeId) {
              return {
                ...edge,
                data: {
                  ...(edge.data as any),
                  ...data,
                },
              };
            }
            return edge;
          })
        );
      }
    };

    const handleUpdateNodeData = (e: any) => {
      const { id, nodeId, data } = e.detail || {};
      const targetId = id || nodeId;
      if (targetId && data) {
        setNodes((nds) =>
          nds.map((node) => {
            if (node.id === targetId) {
              return {
                ...node,
                data: {
                  ...(node.data as any),
                  ...data,
                },
              };
            }
            return node;
          })
        );
      }
    };

    window.addEventListener('metalflow:update-edge-label-pos' as any, handleUpdateLabelPos);
    window.addEventListener('metalflow:update-edge-data' as any, handleUpdateEdgeData);
    window.addEventListener('metalflow:update-node-data' as any, handleUpdateNodeData);

    return () => {
      window.removeEventListener('metalflow:update-edge-label-pos' as any, handleUpdateLabelPos);
      window.removeEventListener('metalflow:update-edge-data' as any, handleUpdateEdgeData);
      window.removeEventListener('metalflow:update-node-data' as any, handleUpdateNodeData);
    };
  }, [setEdges, setNodes]);

  // Clipboard
  const [clipboard, setClipboard] = useState<{ nodes: Node[]; edges: Edge[] } | null>(null);

  // Context Menu
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    targetType: 'canvas' | 'node' | 'edge';
    targetId?: string;
  } | null>(null);

  // Save state snapshot for undo/redo
  const takeSnapshot = useCallback(() => {
    setHistory((prev) => {
      const upToCurrent = prev.slice(0, historyIndex + 1);
      return [...upToCurrent, { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }];
    });
    setHistoryIndex((prev) => prev + 1);
  }, [nodes, edges, historyIndex]);

  // Load Cloud Project handler
  const handleLoadCloudProject = useCallback(
    (project: SavedFlowsheet) => {
      takeSnapshot();
      setProjectName(project.name || 'Flowsheet');
      setNodes(project.nodes || []);
      setEdges(project.edges || []);
      setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
      setSaveToast(`Flowsheet "${project.name}" cargado desde la nube`);
      setTimeout(() => setSaveToast(null), 3000);
    },
    [takeSnapshot, setNodes, setEdges, fitView]
  );

  // Autosave to localStorage (includes layers & massBalance for cross-tab sync)
  useEffect(() => {
    const timeout = setTimeout(() => {
      const projectData: ProjectData = {
        version: '1.1.0',
        projectName,
        updatedAt: new Date().toISOString(),
        nodes,
        edges,
        layers,
        massBalance,
        pageSettings: { pageSize, orientation },
      };
      saveCurrentProject(projectData);
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 800);

    return () => clearTimeout(timeout);
  }, [nodes, edges, projectName, pageSize, orientation, layers, massBalance]);

  // Cross-tab live synchronization when Balance window is open in a separate browser tab
  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === 'metalflow_active_project' && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue);
          if (parsed) {
            if (isStandaloneBalanceWindow) {
              if (Array.isArray(parsed.nodes)) setNodes(parsed.nodes);
              if (Array.isArray(parsed.edges)) setEdges(parsed.edges);
              if (parsed.projectName) setProjectName(parsed.projectName);
            } else if (parsed.massBalance) {
              setMassBalance(parsed.massBalance);
            }
          }
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [isStandaloneBalanceWindow, setNodes, setEdges]);

  // Layer management handlers
  // Selecting a layer isolates it cleanly:
  // - Selecting Base shows ONLY Base (hiding all overlay layers).
  // - Selecting an overlay layer (e.g. Reactivos) shows Base + ONLY that overlay layer.
  const handleSelectActiveLayer = useCallback((layerId: string) => {
    setActiveLayerId(layerId);
    setLayers((prev) =>
      prev.map((l) => ({
        ...l,
        visible: layerId === 'layer_base' ? !!l.isBase : !!l.isBase || l.id === layerId,
      }))
    );
    // Smart default line type matching the active layer
    if (layerId === 'layer_reagents') setActiveStreamType('reagents');
    else if (layerId === 'layer_electrical') setActiveStreamType('electrical');
    else if (layerId === 'layer_sensors') setActiveStreamType('sensor');
    else if (layerId === 'layer_instrumentation') setActiveStreamType('air');
    else if (layerId === 'layer_base') setActiveStreamType('slurry');
  }, []);

  const handleToggleLayerVisibility = useCallback((layerId: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, visible: !l.visible } : l))
    );
  }, []);

  const handleToggleLayerLock = useCallback((layerId: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, locked: !l.locked } : l))
    );
  }, []);

  const handleFocusBasePlusLayer = useCallback((layerId: string) => {
    setLayers((prev) =>
      prev.map((l) => ({
        ...l,
        visible: l.isBase || l.id === layerId,
      }))
    );
    setActiveLayerId(layerId);
  }, []);

  const handleShowAllLayers = useCallback(() => {
    setLayers((prev) => prev.map((l) => ({ ...l, visible: true })));
  }, []);

  const handleAddLayer = useCallback((name: string, color: string, description?: string) => {
    const id = `layer_${Date.now()}`;
    const newLayer: FlowsheetLayer = {
      id,
      name,
      color,
      visible: true,
      locked: false,
      description,
    };
    setLayers((prev) => [
      ...prev.map((l) => ({ ...l, visible: !!l.isBase })),
      newLayer,
    ]);
    setActiveLayerId(id);
  }, []);

  const handleDeleteLayer = useCallback(
    (layerId: string) => {
      setLayers((prev) => prev.filter((l) => l.id !== layerId || l.isBase));
      setNodes((nds) =>
        nds.map((n) =>
          (n.data as any)?.layerId === layerId
            ? { ...n, data: { ...(n.data as any), layerId: 'layer_base' } }
            : n
        )
      );
      setEdges((eds) =>
        eds.map((e) =>
          (e.data as any)?.layerId === layerId
            ? { ...e, data: { ...(e.data as any), layerId: 'layer_base' } }
            : e
        )
      );
      if (activeLayerId === layerId) {
        setActiveLayerId('layer_base');
      }
    },
    [activeLayerId, setNodes, setEdges]
  );

  const handleRenameLayer = useCallback((layerId: string, newName: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, name: newName } : l))
    );
  }, []);

  // Compute solved Mass, Water, Reagents, and Electrical Balance once
  const solvedBalance = useMemo(
    () => solveMassBalance(nodes, edges, massBalance),
    [nodes, edges, massBalance]
  );

  // Stage frames visibility toggle (hide/show dashed ÁREA 1000/2000 frames cleanly while working)
  const [showStages, setShowStages] = useState<boolean>(true);
  const stageCount = useMemo(
    () => nodes.filter((n) => n.type === 'stage').length,
    [nodes]
  );

  // Publish live balance snapshot so Cajetín Excel modal (TableNode) can offer per-cell live variable selection
  useEffect(() => {
    (window as any).__metalflowBalanceSnapshot = {
      solved: solvedBalance,
      state: massBalance,
    };
  }, [solvedBalance, massBalance]);

  // Compute ReactFlow visible/locked nodes and edges from active layers
  const layerMap = useMemo(() => {
    const map = new Map<string, FlowsheetLayer>();
    layers.forEach((l) => map.set(l.id, l));
    return map;
  }, [layers]);

  const allLayersVisible = useMemo(
    () => layers.length > 0 && layers.every((l) => l.visible),
    [layers]
  );

  const renderedNodes = useMemo(() => {
    return nodes.map((n) => {
      if (n.type === 'titleblock') return n;
      if (n.type === 'stage') {
        return {
          ...n,
          zIndex: -10,
          hidden: !showStages,
        };
      }
      const lid = (n.data as any)?.layerId || 'layer_base';
      const layer = layerMap.get(lid);
      let isHidden = layer ? !layer.visible : false;
      const isLocked = layer ? layer.locked : false;

      // Strict Cajetín (Table) layer isolation:
      // Base Cajetines only appear on Flowsheet Base (or when "Ver todas" is active),
      // while Water/Reagent/Electrical Cajetines only appear on their own layer!
      if (n.type === 'table' && !allLayersVisible && activeLayerId !== 'layer_base' && lid === 'layer_base') {
        isHidden = true;
      }

      // Live auto-sync for Cajetines linked to Mass / Water / Reagents / Electrical Balance
      let finalData = n.data;
      if (n.type === 'table') {
        const tbl = n.data as any;
        const bindings = tbl?.cellBindings as Record<string, TableCellBinding> | undefined;
        const hasCellBindings = bindings && Object.keys(bindings).length > 0;

        if (hasCellBindings && (tbl.customCellMode || !tbl.linkedStreamId)) {
          // Evaluate each individually bound cell live without overwriting user's custom rows/formulas
          const syncedData = { ...(tbl.data || {}) };
          Object.entries(bindings).forEach(([cellKey, b]) => {
            syncedData[cellKey] = resolveBalanceVariableValue(
              solvedBalance,
              massBalance,
              b.mode,
              b.targetId,
              b.varId
            );
          });
          finalData = {
            ...tbl,
            data: syncedData,
          };
        } else if (tbl?.linkedStreamId && tbl?.linkedBalanceMode) {
          const live = buildLinkedCajetinData(
            solvedBalance,
            massBalance,
            tbl.linkedBalanceMode,
            tbl.linkedStreamId,
            tbl.linkedVariables || []
          );
          if (live) {
            finalData = {
              ...tbl,
              rows: live.rows,
              cols: live.cols,
              data: live.data,
              cellBindings: live.cellBindings,
            };
          }
        }
      }

      return {
        ...n,
        data: finalData,
        hidden: isHidden,
        draggable: !isLocked,
        selectable: !isLocked,
      };
    });
  }, [nodes, layerMap, allLayersVisible, activeLayerId, solvedBalance, massBalance, showStages]);

  const renderedEdges = useMemo(() => {
    const hiddenNodeIds = new Set(renderedNodes.filter((n) => n.hidden).map((n) => n.id));
    return edges.map((e) => {
      const lid = (e.data as any)?.layerId || 'layer_base';
      const layer = layerMap.get(lid);
      const isLayerHidden = layer ? !layer.visible : false;
      const isEndpointHidden = hiddenNodeIds.has(e.source) || hiddenNodeIds.has(e.target);
      return {
        ...e,
        hidden: isLayerHidden || isEndpointHidden,
      };
    });
  }, [edges, renderedNodes, layerMap]);

  // Quick missing-balance badge count for TopBar
  const missingBalanceCount = useMemo(() => {
    if (edges.length === 0) return 0;
    return solvedBalance.diagnostics.length;
  }, [edges.length, solvedBalance]);

  const activeLayerObj = useMemo(
    () => layers.find((l) => l.id === activeLayerId) || layers[0],
    [layers, activeLayerId]
  );
  const visibleLayerCount = useMemo(
    () => layers.filter((l) => l.visible).length,
    [layers]
  );

  // Prevent browser window zoom on Ctrl + Wheel / Cmd + Wheel across the app
  useEffect(() => {
    const handleGlobalWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', handleGlobalWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleGlobalWheel);
  }, []);

  // Selected elements
  const selectedNodes = useMemo(() => nodes.filter((n) => n.selected), [nodes]);
  const selectedEdges = useMemo(() => edges.filter((e) => e.selected), [edges]);

  // Global & universal typography formatting ribbon state
  const [globalFormat, setGlobalFormat] = useState<ResolvedFormatState>({
    fontFamily: FONT_FAMILIES[0].value,
    fontSize: 12,
    bold: true,
    italic: false,
    underline: false,
    textColor: '#1E40AF',
    textBgColor: 'transparent',
  });

  const mapFormatPatchToNodeData = useCallback(
    (nodeType: string | undefined, patch: UniversalFormatPatch): Record<string, any> => {
      const out: Record<string, any> = {};
      if (nodeType === 'equipment') {
        if (patch.fontFamily !== undefined) out.labelFontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.labelFontSize = patch.fontSize;
        if (patch.bold !== undefined) out.labelBold = patch.bold;
        if (patch.italic !== undefined) out.labelItalic = patch.italic;
        if (patch.underline !== undefined) out.labelUnderline = patch.underline;
        if (patch.textColor !== undefined) out.labelColor = patch.textColor;
        if (patch.textBgColor !== undefined) out.labelBgColor = patch.textBgColor;
      } else if (nodeType === 'annotation') {
        if (patch.fontFamily !== undefined) out.fontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.fontSize = patch.fontSize;
        if (patch.bold !== undefined) out.fontBold = patch.bold;
        if (patch.italic !== undefined) out.fontItalic = patch.italic;
        if (patch.underline !== undefined) out.fontUnderline = patch.underline;
        if (patch.textColor !== undefined) out.color = patch.textColor;
        if (patch.textBgColor !== undefined) out.backgroundColor = patch.textBgColor;
      } else if (nodeType === 'shape') {
        if (patch.fontFamily !== undefined) out.fontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.fontSize = patch.fontSize;
        if (patch.bold !== undefined) out.bold = patch.bold;
        if (patch.italic !== undefined) out.italic = patch.italic;
        if (patch.underline !== undefined) out.underline = patch.underline;
        if (patch.textColor !== undefined) out.textColor = patch.textColor;
        if (patch.textBgColor !== undefined) out.textBgColor = patch.textBgColor;
      } else if (nodeType === 'table') {
        if (patch.fontFamily !== undefined) out.fontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.fontSize = patch.fontSize;
        if (patch.bold !== undefined) out.fontBold = patch.bold;
        if (patch.italic !== undefined) out.fontItalic = patch.italic;
        if (patch.underline !== undefined) out.fontUnderline = patch.underline;
        if (patch.textColor !== undefined) out.textColor = patch.textColor;
        if (patch.textBgColor !== undefined)
          out.cellBgColor = patch.textBgColor === 'transparent' ? '#FFFFFF' : patch.textBgColor;
      } else if (nodeType === 'titleblock') {
        if (patch.fontFamily !== undefined) out.fontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.fontSize = patch.fontSize;
        if (patch.bold !== undefined) out.fontBold = patch.bold;
        if (patch.italic !== undefined) out.fontItalic = patch.italic;
        if (patch.underline !== undefined) out.fontUnderline = patch.underline;
        if (patch.textColor !== undefined) out.textColor = patch.textColor;
        if (patch.textBgColor !== undefined)
          out.cellBgColor = patch.textBgColor === 'transparent' ? '#FFFFFF' : patch.textBgColor;
      } else if (nodeType === 'stage') {
        if (patch.fontFamily !== undefined) out.fontFamily = patch.fontFamily;
        if (patch.fontSize !== undefined) out.fontSize = patch.fontSize;
        if (patch.bold !== undefined) out.fontBold = patch.bold;
        if (patch.italic !== undefined) out.fontItalic = patch.italic;
        if (patch.underline !== undefined) out.fontUnderline = patch.underline;
        if (patch.textColor !== undefined) out.textColor = patch.textColor;
        if (patch.textBgColor !== undefined) out.textBgColor = patch.textBgColor;
      }
      return out;
    },
    []
  );

  const mapFormatPatchToEdgeData = useCallback((patch: UniversalFormatPatch): Record<string, any> => {
    const out: Record<string, any> = {};
    if (patch.fontFamily !== undefined) out.labelFontFamily = patch.fontFamily;
    if (patch.fontSize !== undefined) out.labelFontSize = patch.fontSize;
    if (patch.bold !== undefined) out.labelBold = patch.bold;
    if (patch.italic !== undefined) out.labelItalic = patch.italic;
    if (patch.underline !== undefined) out.labelUnderline = patch.underline;
    if (patch.textColor !== undefined) out.labelColor = patch.textColor;
    if (patch.textBgColor !== undefined) out.labelBgColor = patch.textBgColor;
    return out;
  }, []);

  const handleApplyFormat = useCallback(
    (patch: UniversalFormatPatch) => {
      setGlobalFormat((prev) => ({
        ...prev,
        ...(patch.fontFamily !== undefined ? { fontFamily: patch.fontFamily } : {}),
        ...(patch.fontSize !== undefined ? { fontSize: patch.fontSize } : {}),
        ...(patch.bold !== undefined ? { bold: patch.bold } : {}),
        ...(patch.italic !== undefined ? { italic: patch.italic } : {}),
        ...(patch.underline !== undefined ? { underline: patch.underline } : {}),
        ...(patch.textColor !== undefined ? { textColor: patch.textColor } : {}),
        ...(patch.textBgColor !== undefined ? { textBgColor: patch.textBgColor } : {}),
      }));

      if (selectedNodes.length === 0 && selectedEdges.length === 0) {
        setSaveToast('Selecciona un elemento para formatear o pulsa "Aplicar fuente a todo"');
        setTimeout(() => setSaveToast(null), 2200);
        return;
      }

      takeSnapshot();
      const selectedNodeIds = new Set(selectedNodes.map((n) => n.id));
      const selectedEdgeIds = new Set(selectedEdges.map((e) => e.id));

      if (selectedNodeIds.size > 0) {
        setNodes((nds) =>
          nds.map((n) => {
            if (!selectedNodeIds.has(n.id)) return n;
            const mapped = mapFormatPatchToNodeData(n.type, patch);
            if (Object.keys(mapped).length === 0) return n;
            return { ...n, data: { ...(n.data as any), ...mapped } };
          })
        );
      }

      if (selectedEdgeIds.size > 0) {
        const edgePatch = mapFormatPatchToEdgeData(patch);
        if (Object.keys(edgePatch).length > 0) {
          setEdges((eds) =>
            eds.map((e) =>
              selectedEdgeIds.has(e.id) ? { ...e, data: { ...(e.data as any), ...edgePatch } } : e
            )
          );
        }
      }
    },
    [
      selectedNodes,
      selectedEdges,
      takeSnapshot,
      setNodes,
      setEdges,
      mapFormatPatchToNodeData,
      mapFormatPatchToEdgeData,
    ]
  );

  const handleApplyFontToAll = useCallback(
    (patch: UniversalFormatPatch) => {
      takeSnapshot();
      if (patch.fontFamily) {
        setGlobalFormat((prev) => ({ ...prev, fontFamily: patch.fontFamily! }));
      }
      setNodes((nds) =>
        nds.map((n) => {
          const mapped = mapFormatPatchToNodeData(n.type, patch);
          if (Object.keys(mapped).length === 0) return n;
          return { ...n, data: { ...(n.data as any), ...mapped } };
        })
      );
      const edgePatch = mapFormatPatchToEdgeData(patch);
      if (Object.keys(edgePatch).length > 0) {
        setEdges((eds) => eds.map((e) => ({ ...e, data: { ...(e.data as any), ...edgePatch } })));
      }
      const fontLabel =
        FONT_FAMILIES.find((f) => f.value === patch.fontFamily)?.label || 'Tipo de letra';
      setSaveToast(`Fuente "${fontLabel}" aplicada a todo el flowsheet`);
      setTimeout(() => setSaveToast(null), 2600);
    },
    [takeSnapshot, setNodes, setEdges, mapFormatPatchToNodeData, mapFormatPatchToEdgeData]
  );

  // Connections handler with smart process styling
  const onConnect = useCallback(
    (params: Connection) => {
      takeSnapshot();
      const streamCfg = STREAM_TYPES[activeStreamType] || STREAM_TYPES.slurry;

      const newEdge: Edge = {
        id: `e_${params.source}_${params.target}_${Date.now()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle,
        targetHandle: params.targetHandle,
        type: 'process',
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 14,
          height: 14,
          color: streamCfg.color,
        },
        data: {
          streamType: activeStreamType,
          color: streamCfg.color,
          strokeWidth: streamCfg.strokeWidth,
          dashStyle:
            streamCfg.dashPattern === 'dot'
              ? 'dotted'
              : streamCfg.dashPattern === 'dash'
              ? 'dashed'
              : 'solid',
          animated: isSimulating,
          comments: [],
          layerId: activeLayerId,
        },
      };

      setEdges((eds) => {
        // If an identical edge already connects these two exact handles, replace or keep
        const exists = eds.some(
          (e) =>
            e.source === newEdge.source &&
            e.target === newEdge.target &&
            e.sourceHandle === newEdge.sourceHandle &&
            e.targetHandle === newEdge.targetHandle
        );
        if (exists) {
          return eds.map((e) =>
            e.source === newEdge.source &&
            e.target === newEdge.target &&
            e.sourceHandle === newEdge.sourceHandle &&
            e.targetHandle === newEdge.targetHandle
              ? { ...newEdge, id: e.id }
              : e
          );
        }
        return [...eds, newEdge];
      });
    },
    [setEdges, isSimulating, takeSnapshot, activeStreamType, activeLayerId]
  );

  // Smart fallback: If connection was released over a node but didn't hit a handle precisely,
  // automatically find the best nozzle and connect!
  const onConnectEnd = useCallback(
    (event: MouseEvent | TouchEvent, connectionState: any) => {
      if (connectionState?.isValid) return;

      const fromNode = connectionState?.fromNode;
      const fromHandle = connectionState?.fromHandle;
      if (!fromNode || !fromHandle) return;

      const clientX = 'clientX' in event ? event.clientX : event.touches?.[0]?.clientX;
      const clientY = 'clientY' in event ? event.clientY : event.touches?.[0]?.clientY;
      if (clientX === undefined || clientY === undefined) return;

      const el = document.elementFromPoint(clientX, clientY);
      if (!el) return;

      const nodeEl = el.closest('.react-flow__node');
      if (!nodeEl) {
        // Dropped on EMPTY CANVAS ("a la nada") -> create a clean free-ending stream terminal anchor!
        const dropPos = screenToFlowPosition({ x: clientX, y: clientY });
        const streamCfg = STREAM_TYPES[activeStreamType] || STREAM_TYPES.slurry;
        const endpointId = `endpoint_${Date.now()}`;
        const fromEq = nodes.find((n) => n.id === fromNode.id);
        const fromTag = (fromEq?.data as any)?.tag || '';
        const handleHint = String(fromHandle.id || '').toLowerCase();
        const autoTitle = handleHint.includes('overflow')
          ? `O/F ${fromTag}`.trim()
          : handleHint.includes('underflow')
          ? `U/F ${fromTag}`.trim()
          : handleHint.includes('concentrate')
          ? `Conc. ${fromTag}`.trim()
          : handleHint.includes('tail')
          ? `Relave ${fromTag}`.trim()
          : `Salida ${fromTag}`.trim();

        const endpointNode: Node = {
          id: endpointId,
          type: 'annotation',
          position: { x: Math.round(dropPos.x - 24), y: Math.round(dropPos.y - 12) },
          data: {
            title: autoTitle,
            fontSize: 11,
            color: streamCfg.color,
            backgroundColor: '#FFFFFF',
            borderColor: streamCfg.color,
            borderWidth: 1,
            borderStyle: 'solid',
            isEndpoint: true,
            streamType: activeStreamType,
            layerId: activeLayerId,
          },
        };
        setNodes((nds) => nds.concat(endpointNode));
        onConnect({
          source: fromNode.id,
          sourceHandle: fromHandle.id,
          target: endpointId,
          targetHandle: 'left-target',
        });
        return;
      }

      const targetNodeId = nodeEl.getAttribute('data-id');
      if (!targetNodeId || targetNodeId === fromNode.id) return;

      const targetNode = nodes.find((n) => n.id === targetNodeId);
      if (!targetNode) return;

      let targetHandleId: string | null = null;

      if (targetNode.type === 'equipment') {
        const eqData = targetNode.data as unknown as EquipmentNodeData;
        const eqDef = EQUIPMENT_CATALOG.find((e) => e.id === eqData.equipmentId);
        const ports = eqData.customPorts || eqDef?.ports || [];

        if (ports.length > 0) {
          const nodeRect = nodeEl.getBoundingClientRect();
          const dropXPercent = ((clientX - nodeRect.left) / nodeRect.width) * 100;
          const dropYPercent = ((clientY - nodeRect.top) / nodeRect.height) * 100;

          let closestPort = ports[0];
          let minDist = Infinity;
          ports.forEach((p) => {
            const dx = p.xPercent - dropXPercent;
            const dy = p.yPercent - dropYPercent;
            const dist = Math.sqrt(dx * dx + dy * dy);
            // Bias towards inlet / feed nozzles
            const bias =
              p.type === 'target' ||
              p.name.toLowerCase().includes('feed') ||
              p.name.toLowerCase().includes('alim')
                ? -15
                : 0;
            if (dist + bias < minDist) {
              minDist = dist + bias;
              closestPort = p;
            }
          });

          if (closestPort) {
            targetHandleId = closestPort.id.replace(/-source$/, '').replace(/-target$/, '');
          }
        }
      } else if (targetNode.type === 'shape' || targetNode.type === 'image') {
        targetHandleId = 'top';
      }

      onConnect({
        source: fromNode.id,
        sourceHandle: fromHandle.id,
        target: targetNode.id,
        targetHandle: targetHandleId,
      });
    },
    [nodes, onConnect, screenToFlowPosition, activeStreamType, activeLayerId, setNodes]
  );

  // Track the most recently selected equipment so the 1st click of a double-click on empty pane doesn't lose it!
  const lastSelectedEquipRef = useRef<{ id: string; timestamp: number } | null>(null);
  useEffect(() => {
    const selEq = nodes.find((n) => n.selected && n.type === 'equipment');
    if (selEq) {
      lastSelectedEquipRef.current = { id: selEq.id, timestamp: Date.now() };
    }
  }, [nodes]);

  // Double-clicking empty canvas space ("a la nada") creates a free-ending stream arrow!
  // If an equipment node is currently (or just was) selected (e.g. Hydrocyclone), draws an arrow from its output to the clicked spot.
  const handleCanvasDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      // Only trigger when double-clicking empty canvas pane (never on nodes, edges, or buttons)
      if (!target.classList.contains('react-flow__pane')) return;

      const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const streamCfg = STREAM_TYPES[activeStreamType] || STREAM_TYPES.slurry;
      const endpointId = `endpoint_${Date.now()}`;

      const recentId =
        lastSelectedEquipRef.current && Date.now() - lastSelectedEquipRef.current.timestamp < 5000
          ? lastSelectedEquipRef.current.id
          : null;
      const selectedEquip =
        nodes.find((n) => n.selected && n.type === 'equipment') ||
        (recentId ? nodes.find((n) => n.id === recentId && n.type === 'equipment') : undefined);
      if (selectedEquip) {
        lastSelectedEquipRef.current = null;
        const eqData = selectedEquip.data as unknown as EquipmentNodeData;
        const eqDef = EQUIPMENT_CATALOG.find((eq) => eq.id === eqData.equipmentId);
        const ports = eqData.customPorts || eqDef?.ports || [];
        // Prefer an unused source port (e.g. Overflow on a hydrocyclone!)
        const sourcePorts = ports.filter((p) => p.type === 'source' || p.type === 'both');
        const usedHandles = new Set(
          edges.filter((ed) => ed.source === selectedEquip.id).map((ed) => ed.sourceHandle?.replace(/-source$/, ''))
        );
        const preferredPort =
          sourcePorts.find((p) => !usedHandles.has(p.id.replace(/-source$/, ''))) ||
          sourcePorts[0] ||
          ports[0];

        const portBaseId = preferredPort ? preferredPort.id.replace(/-source$/, '').replace(/-target$/, '') : null;
        const labelGuess = preferredPort?.name?.toLowerCase().includes('overflow')
          ? `O/F ${eqData.tag}`
          : preferredPort?.name?.toLowerCase().includes('underflow')
          ? `U/F ${eqData.tag}`
          : `Salida ${eqData.tag}`;

        const endpointNode: Node = {
          id: endpointId,
          type: 'annotation',
          position: { x: Math.round(flowPos.x - 24), y: Math.round(flowPos.y - 12) },
          data: {
            title: labelGuess,
            fontSize: 11,
            color: streamCfg.color,
            backgroundColor: '#FFFFFF',
            borderColor: streamCfg.color,
            borderWidth: 1,
            borderStyle: 'solid',
            isEndpoint: true,
            streamType: activeStreamType,
            layerId: activeLayerId,
          },
        };
        takeSnapshot();
        setNodes((nds) => nds.concat(endpointNode));
        onConnect({
          source: selectedEquip.id,
          sourceHandle: portBaseId,
          target: endpointId,
          targetHandle: 'left-target',
        });
        setSaveToast(`Corriente libre "${labelGuess}" creada (incluida en el Balance de Masa)`);
        setTimeout(() => setSaveToast(null), 2800);
        return;
      }

      // If no equipment is selected, place a clean free stream terminal right where double-clicked
      const endpointNode: Node = {
        id: endpointId,
        type: 'annotation',
        position: { x: Math.round(flowPos.x - 36), y: Math.round(flowPos.y - 12) },
        selected: true,
        data: {
          title: 'Corriente Libre',
          fontSize: 11,
          color: streamCfg.color,
          backgroundColor: '#FFFFFF',
          borderColor: streamCfg.color,
          borderWidth: 1,
          borderStyle: 'solid',
          isEndpoint: true,
          streamType: activeStreamType,
          layerId: activeLayerId,
        },
      };
      takeSnapshot();
      setNodes((nds) => nds.concat(endpointNode));
    },
    [screenToFlowPosition, activeStreamType, activeLayerId, nodes, edges, onConnect, takeSnapshot, setNodes]
  );

  // Reconnect existing edge endpoints by dragging directly on canvas
  const onReconnect = useCallback(
    (oldEdge: Edge, newConnection: Connection) => {
      takeSnapshot();
      setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
    },
    [setEdges, takeSnapshot]
  );

  // Helper to initialize shape dimensions and defaults
  const getInitialShapeData = (shapeType: ShapeType) => {
    const isPill = shapeType === 'pill';

    let width = 120;
    let height = 80;
    let strokeColor = '#334155';
    let fillColor = '#FFFFFF';
    let strokeWidth = 2;
    let textColor = '#1E293B';
    let fontSize = 12;
    let label = '';
    let bold = false;

    if (shapeType === 'text') {
      width = 180;
      height = 40;
      fillColor = 'transparent';
      strokeColor = 'transparent';
      strokeWidth = 0;
      textColor = '#1E40AF';
      fontSize = 14;
      bold = true;
      label = 'Texto';
    } else if (shapeType === 'curly_bracket_left' || shapeType === 'curly_bracket_right') {
      width = 45;
      height = 160;
      fillColor = 'transparent';
      strokeColor = '#DC2626';
      strokeWidth = 3;
      label = '';
      textColor = '#DC2626';
      bold = true;
    } else if (shapeType === 'curly_bracket_top' || shapeType === 'curly_bracket_bottom') {
      width = 200;
      height = 45;
      fillColor = 'transparent';
      strokeColor = '#DC2626';
      strokeWidth = 3;
      label = '';
      textColor = '#DC2626';
      bold = true;
    } else if (shapeType === 'bracket_left' || shapeType === 'bracket_right') {
      width = 40;
      height = 150;
      fillColor = 'transparent';
      strokeColor = '#334155';
      strokeWidth = 3;
    } else if (shapeType === 'parenthesis_left' || shapeType === 'parenthesis_right') {
      width = 40;
      height = 150;
      fillColor = 'transparent';
      strokeColor = '#334155';
      strokeWidth = 3;
    } else if (isPill) {
      width = 160;
      height = 38;
      fillColor = '#2563EB';
      strokeColor = '#1D4ED8';
      strokeWidth = 1.5;
      textColor = '#FFFFFF';
      bold = true;
      label = 'Disposición Directa';
    } else if (shapeType === 'rounded_rectangle') {
      width = 160;
      height = 80;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Proceso Minero';
    } else if (shapeType === 'rectangle') {
      width = 160;
      height = 100;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Área de Proceso';
    } else if (shapeType === 'circle') {
      width = 80;
      height = 80;
      label = 'PI-01';
    } else if (shapeType === 'triangle') {
      width = 90;
      height = 80;
      label = 'Stockpile';
    } else if (shapeType === 'diamond') {
      width = 90;
      height = 80;
      label = 'Criterio';
    } else if (shapeType === 'check') {
      width = 120;
      height = 50;
      fillColor = '#ECFDF5';
      strokeColor = '#059669';
      label = 'Aprobado';
    } else if (shapeType === 'star') {
      width = 80;
      height = 80;
      fillColor = '#FEF08A';
      strokeColor = '#CA8A04';
      label = 'Crítico';
    } else if (shapeType === 'arrow_right') {
      width = 90;
      height = 40;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = 'Flujo';
    } else if (shapeType === 'callout') {
      width = 140;
      height = 80;
      fillColor = '#FEF3C7';
      strokeColor = '#D97706';
      label = 'Nota';
    } else if (
      shapeType === 'sticky_note' ||
      shapeType === 'sticky_note_blue' ||
      shapeType === 'sticky_note_green' ||
      shapeType === 'sticky_note_pink'
    ) {
      width = 140;
      height = 140;
      bold = false;
      fontSize = 13;
      if (shapeType === 'sticky_note_blue') {
        fillColor = '#BAE6FD';
        strokeColor = '#0284C7';
        textColor = '#0369A1';
        label = 'Nota / Idea';
      } else if (shapeType === 'sticky_note_green') {
        fillColor = '#BBF7D0';
        strokeColor = '#16A34A';
        textColor = '#15803D';
        label = 'Nota / Idea';
      } else if (shapeType === 'sticky_note_pink') {
        fillColor = '#FBCFE8';
        strokeColor = '#DB2777';
        textColor = '#BE185D';
        label = 'Nota / Idea';
      } else {
        fillColor = '#FEF08A';
        strokeColor = '#CA8A04';
        textColor = '#854D0E';
        label = 'Nota / Idea';
      }
    } else if (shapeType === 'lightning') {
      width = 60;
      height = 90;
      fillColor = '#FACC15';
      strokeColor = '#CA8A04';
      label = '';
    } else if (shapeType === 'flow_decision') {
      width = 110;
      height = 80;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Decisión';
    } else if (shapeType === 'flow_document') {
      width = 130;
      height = 80;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Documento';
    } else if (shapeType === 'flow_database') {
      width = 90;
      height = 100;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Base de Datos';
    } else if (shapeType === 'flow_predefined') {
      width = 140;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Subproceso';
    } else if (shapeType === 'flow_data') {
      width = 130;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Datos E/S';
    } else if (shapeType === 'flow_delay') {
      width = 110;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Retardo';
    } else if (shapeType === 'flow_manual_input') {
      width = 130;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Entrada Manual';
    } else if (shapeType === 'flow_connector') {
      width = 50;
      height = 50;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'A';
    } else if (shapeType === 'flow_sum') {
      width = 50;
      height = 50;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = '';
    } else if (shapeType === 'flow_or') {
      width = 50;
      height = 50;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = '';
    } else if (shapeType === 'flow_offpage') {
      width = 80;
      height = 80;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Pág 2';
    } else if (shapeType === 'flow_display') {
      width = 130;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Pantalla';
    } else if (shapeType === 'flow_internal_storage') {
      width = 130;
      height = 70;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Memoria';
    } else if (shapeType === 'cloud') {
      width = 150;
      height = 90;
      fillColor = '#F0F9FF';
      strokeColor = '#0284C7';
      textColor = '#0369A1';
      label = 'Revisión / Idea';
    } else if (shapeType === 'pentagon') {
      width = 90;
      height = 90;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Pentágono';
    } else if (shapeType === 'hexagon') {
      width = 100;
      height = 86;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Hexágono';
    } else if (shapeType === 'octagon') {
      width = 90;
      height = 90;
      fillColor = '#FFFFFF';
      strokeColor = '#334155';
      label = 'Alto';
    } else if (shapeType === 'cross') {
      width = 90;
      height = 90;
      fillColor = '#FEF2F2';
      strokeColor = '#DC2626';
      textColor = '#991B1B';
      label = '';
    } else if (shapeType === 'arrow_block_right' || shapeType === 'arrow_block_left') {
      width = 110;
      height = 50;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = '';
    } else if (shapeType === 'arrow_block_up' || shapeType === 'arrow_block_down') {
      width = 50;
      height = 110;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = '';
    } else if (shapeType === 'arrow_block_double_h') {
      width = 110;
      height = 50;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = '';
    } else if (shapeType === 'arrow_block_double_v') {
      width = 50;
      height = 110;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = '';
    } else if (shapeType === 'chevron') {
      width = 110;
      height = 50;
      fillColor = '#E2E8F0';
      strokeColor = '#1E293B';
      label = 'Etapa';
    }

    return {
      shapeType,
      label,
      text: label,
      fillColor,
      strokeColor,
      strokeWidth,
      strokeStyle: 'solid' as const,
      textColor,
      fontSize,
      bold,
      textAlign: 'center' as const,
      width,
      height,
    };
  };

  // Drag and drop from library
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // 1. Equipment drop
      const equipmentId = event.dataTransfer.getData('application/metalflow-equipment');
      if (equipmentId) {
        const equipmentDef = EQUIPMENT_CATALOG.find((eq) => eq.id === equipmentId);
        if (!equipmentDef) return;

        takeSnapshot();

        const nodeCount = nodes.filter((n) => (n.data as any)?.equipmentId === equipmentId).length + 1;
        const tag = `${equipmentDef.tagPrefix}-${nodeCount.toString().padStart(2, '0')}`;

        const newNode: Node = {
          id: `${equipmentDef.id}_${Date.now()}`,
          type: 'equipment',
          position,
          data: {
            equipmentId: equipmentDef.id,
            tag,
            name: equipmentDef.name,
            category: equipmentDef.category,
            description: equipmentDef.description,
            fillColor: '#FFFFFF',
            strokeColor: '#1E293B',
            strokeWidth: 2,
            rotation: 0,
            labelPosition: 'top',
            labelColor: '#1E40AF',
            labelFontSize: 12,
            labelBold: true,
            specs: { ...(equipmentDef.defaultSpecs || {}) },
            layerId: activeLayerId,
          },
        };

        setNodes((nds) => nds.concat(newNode));
        return;
      }

      // 2. Shape drop
      const shapeType = event.dataTransfer.getData('application/metalflow-shape') as ShapeType;
      if (shapeType) {
        takeSnapshot();
        const shapeDefaults = getInitialShapeData(shapeType);

        const newShapeNode: Node = {
          id: `shape_${Date.now()}`,
          type: 'shape',
          position,
          data: {
            ...shapeDefaults,
            layerId: activeLayerId,
          },
        };

        setNodes((nds) => nds.concat(newShapeNode));
        return;
      }

      // 3. Process Stream drop (sets active stream and places stream tag)
      const streamDataRaw = event.dataTransfer.getData('application/metalflow-stream');
      if (streamDataRaw) {
        try {
          const { streamType, dashStyle } = JSON.parse(streamDataRaw);
          if (streamType && STREAM_TYPES[streamType as StreamType]) {
            setActiveStreamType(streamType as StreamType);
            takeSnapshot();
            const cfg = STREAM_TYPES[streamType as StreamType];
            const streamAnnotation: Node = {
              id: `stream_tag_${Date.now()}`,
              type: 'annotation',
              position,
              data: {
                title: cfg.label,
                fontSize: 12,
                color: cfg.color,
                backgroundColor: '#FFFFFF',
                borderColor: cfg.color,
                borderWidth: 1.5,
                borderStyle: dashStyle === 'dashed' || dashStyle === 'dotted' ? 'dashed' : 'solid',
                isHeader: false,
                streamType: streamType as StreamType,
                layerId: activeLayerId,
              },
            };
            setNodes((nds) => nds.concat(streamAnnotation));
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }

      // 4. Image drop from sidebar library
      const imageRaw = event.dataTransfer.getData('application/metalflow-image');
      if (imageRaw) {
        try {
          const imgData = JSON.parse(imageRaw);
          takeSnapshot();
          const newImageNode: Node = {
            id: `image_${Date.now()}`,
            type: 'image',
            position,
            data: {
              src: imgData.src,
              name: imgData.name || 'Imagen',
              caption: imgData.name || '',
              width: 240,
              height: 160,
              opacity: 1,
              fit: 'contain',
              borderRadius: 4,
              layerId: activeLayerId,
            },
          };
          setNodes((nds) => nds.concat(newImageNode));
          return;
        } catch (e) {
          console.error(e);
        }
      }

      // 5. Direct file drop from OS (user drags an image file from desktop / explorer directly onto the canvas)
      if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
        const file = event.dataTransfer.files[0];
        if (file.type.startsWith('image/')) {
          takeSnapshot();
          const reader = new FileReader();
          reader.onload = (re) => {
            const src = re.target?.result as string;
            if (src) {
              const newImageNode: Node = {
                id: `image_${Date.now()}`,
                type: 'image',
                position,
                data: {
                  src,
                  name: file.name,
                  caption: file.name.replace(/\.[^/.]+$/, ''),
                  width: 260,
                  height: 180,
                  opacity: 1,
                  fit: 'contain',
                  borderRadius: 4,
                },
              };
              setNodes((nds) => nds.concat(newImageNode));
            }
          };
          reader.readAsDataURL(file);
          return;
        }
      }
      // 6. Cajetín / Table drop from library
      const tableRaw = event.dataTransfer.getData('application/metalflow-table');
      if (tableRaw) {
        try {
          const tablePreset = JSON.parse(tableRaw);
          takeSnapshot();
          const newTableNode: Node = {
            id: `table_${Date.now()}`,
            type: 'table',
            position,
            data: {
              title: tablePreset.title || 'Cajetín Metalúrgico',
              rows: tablePreset.rows || 3,
              cols: tablePreset.cols || 2,
              data: tablePreset.data || {
                A1: 'Flujo Pulpa',
                B1: '1200',
                A2: 'Flujo Agua',
                B2: '400',
                A3: 'Relación L/S',
                B3: '=B2/B1',
              },
              width: Math.max(120, (tablePreset.cols || 2) * 65),
              height: 22 + (tablePreset.rows || 3) * 20,
              layerId: activeLayerId,
            },
          };
          setNodes((nds) => nds.concat(newTableNode));
          return;
        } catch (e) {
          console.error(e);
        }
      }

      // 7. Title Block drop from library
      const titleblockRaw = event.dataTransfer.getData('application/metalflow-titleblock');
      if (titleblockRaw) {
        takeSnapshot();
        const newTitleBlockNode: Node = {
          id: `titleblock_${Date.now()}`,
          type: 'titleblock',
          position,
          data: {
            plantTitle: 'PLANTA CONCENTRADORA MINERA',
            companyLogoText: 'METALFLOW',
            projectName: projectName || 'Flowsheet de Operación',
            drawingType: 'FLOWSHEET PFD',
            scale: 'S/E (ESQUEMÁTICO)',
            drawingNumber: 'DWG-MET-001',
            revision: 'Rev B',
            date: new Date().toLocaleDateString(),
            designedBy: 'Ing. Metalurgista',
            approvedBy: 'Superintendencia Planta',
            customFields: [],
            width: 340,
            height: 180,
          },
        };
        setNodes((nds) => nds.concat(newTitleBlockNode));
        return;
      }
    },
    [screenToFlowPosition, nodes, setNodes, takeSnapshot, projectName, activeLayerId]
  );

  // Helper: place any newly created element right in the center of the user's current visible canvas!
  // If canvas is unmounted (e.g. triggered from the Balance tab), fall back to the centroid of existing process nodes.
  const getViewportCenterPosition = useCallback(
    (itemW = 140, itemH = 100) => {
      if (reactFlowWrapper.current) {
        const rect = reactFlowWrapper.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const flowPos = screenToFlowPosition({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          });
          return {
            x: Math.round(flowPos.x - itemW / 2 + (Math.random() * 24 - 12)),
            y: Math.round(flowPos.y - itemH / 2 + (Math.random() * 24 - 12)),
          };
        }
      }
      // Fallback when Flowsheet canvas is unmounted: center over existing flowsheet equipment
      const contentNodes = nodes.filter(
        (n) => n.type !== 'titleblock' && n.type !== 'stage' && n.type !== 'table'
      );
      if (contentNodes.length > 0) {
        const xs = contentNodes.map((n) => n.position.x);
        const ys = contentNodes.map((n) => n.position.y);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        return {
          x: Math.round(cx - itemW / 2),
          y: Math.round(cy - itemH / 2),
        };
      }
      return { x: 450, y: 250 };
    },
    [screenToFlowPosition, nodes]
  );

  // Resize all working sheets & snap TitleBlock cleanly to bottom-right when user switches sheet format or orientation
  const handleChangeSheetLayout = useCallback(
    (nextSize: SheetFormatId, nextOrientation: SheetOrientation) => {
      takeSnapshot();
      setPageSize(nextSize);
      setOrientation(nextOrientation);
      setShowStages(true);

      const dims = getSheetDimensions(nextSize, nextOrientation);

      setNodes((nds) => {
        const existingStages = nds
          .filter((n) => n.type === 'stage')
          .sort((a, b) => a.position.x - b.position.x);

        let updatedNodes = [...nds];
        let anchorStagePos = { x: 40, y: 40 };

        if (existingStages.length === 0) {
          const contentNodes = nds.filter(
            (n) => n.type !== 'titleblock' && n.type !== 'stage'
          );
          if (contentNodes.length > 0) {
            const minX = Math.min(...contentNodes.map((n) => n.position.x));
            const minY = Math.min(...contentNodes.map((n) => n.position.y));
            anchorStagePos = { x: Math.round(minX - 80), y: Math.round(minY - 80) };
          }
          const newSheet: Node = {
            id: `stage_${Date.now()}_sheet1`,
            type: 'stage',
            zIndex: -10,
            position: anchorStagePos,
            data: {
              stageCode: 'ÁREA 1000',
              title: 'ETAPA 1: PROCESO PRINCIPAL',
              subtitle: 'Doble clic para renombrar (ej. Chancado)',
              accentColor: '#1E40AF',
              width: dims.width,
              height: dims.height,
              sheetFormatLabel: dims.badge,
            },
          };
          updatedNodes = [newSheet, ...updatedNodes];
        } else {
          // Keep leftmost sheet's top-left anchor and lay out all sheets side-by-side in the new paper format
          const originX = existingStages[0].position.x;
          const originY = existingStages[0].position.y;
          const stagePosMap = new Map<string, { x: number; y: number }>();
          existingStages.forEach((st, idx) => {
            const px = Math.round(originX + idx * (dims.width + SHEET_GAP_PX));
            stagePosMap.set(st.id, { x: px, y: Math.round(originY) });
          });

          const lastStage = existingStages[existingStages.length - 1];
          anchorStagePos = stagePosMap.get(lastStage.id) || { x: originX, y: originY };

          updatedNodes = updatedNodes.map((n) => {
            if (n.type !== 'stage') return n;
            const nextPos = stagePosMap.get(n.id) || n.position;
            return {
              ...n,
              position: nextPos,
              data: {
                ...(n.data as any),
                width: dims.width,
                height: dims.height,
                sheetFormatLabel: dims.badge,
              },
            };
          });
        }

        // Snap TitleBlock(s) cleanly into the bottom-right corner of the primary/rightmost sheet
        updatedNodes = updatedNodes.map((n) => {
          if (n.type !== 'titleblock') return n;
          const tbData = (n.data || {}) as any;
          const existingCustom = Array.isArray(tbData.customFields) ? tbData.customFields : [];
          const tbW = Math.max(260, tbData.width || DEFAULT_TITLEBLOCK_W);
          const tbH = Math.max(DEFAULT_TITLEBLOCK_H, (tbData.height || 220) + existingCustom.length * 22);
          const tbPos = getTitleBlockCornerPosition(
            anchorStagePos,
            dims.width,
            dims.height,
            tbW,
            tbH
          );
          const hasFormatField = existingCustom.some(
            (f: any) => String(f.label || '').toUpperCase() === 'FORMATO'
          );
          const nextCustom = hasFormatField
            ? existingCustom.map((f: any) =>
                String(f.label || '').toUpperCase() === 'FORMATO'
                  ? {
                      ...f,
                      value: `${dims.spec.shortLabel} (${
                        nextOrientation === 'portrait' ? 'Vert.' : 'Horiz.'
                      })`,
                    }
                  : f
              )
            : existingCustom;

          return {
            ...n,
            position: tbPos,
            data: {
              ...tbData,
              customFields: nextCustom,
            },
          };
        });

        return updatedNodes;
      });

      setSaveToast(`Formato de hoja: ${dims.badge}`);
      setTimeout(() => setSaveToast(null), 2600);
      setTimeout(() => fitView({ padding: 0.08, duration: 350 }), 70);
    },
    [takeSnapshot, setNodes, fitView]
  );

  // Add Multi-Stage Dashed Sheet / Section Frame to the Right or Left (always matching active paper format!)
  const handleAddStage = useCallback(
    (
      direction: 'right' | 'left',
      preset?: { code: string; title: string; subtitle?: string; color: string },
      referenceStageId?: string
    ) => {
      takeSnapshot();
      setShowStages(true);
      const dims = getSheetDimensions(pageSize, orientation);
      const STAGE_W = dims.width;
      const STAGE_H = dims.height;
      const GAP = SHEET_GAP_PX;
      const stagePalette = ['#1E40AF', '#0891B2', '#059669', '#D97706', '#7C3AED', '#92400E'];

      const existingStages = nodes.filter((n) => n.type === 'stage');
      const nextIndex = existingStages.length + 1;

      const defaultStageNames = [
        { code: 'ÁREA 1000', title: 'ETAPA 1: CHANCADO', subtitle: 'Etapa Seca', color: '#92400E' },
        { code: 'ÁREA 2000', title: 'ETAPA 2: MOLIENDA', subtitle: 'Etapa Húmeda', color: '#1E40AF' },
        { code: 'ÁREA 3000', title: 'ETAPA 3: FLOTACIÓN', subtitle: 'Concentración', color: '#0891B2' },
        { code: 'ÁREA 4000', title: 'ETAPA 4: ESPESAMIENTO Y FILTRADO', subtitle: 'Desaguado', color: '#059669' },
        { code: 'ÁREA 5000', title: 'ETAPA 5: REFINERÍA / CIL-CIP', subtitle: 'Hidrometalurgia', color: '#7C3AED' },
      ];

      // If no stage frames exist yet, wrap the current flowsheet area as Stage 1 AND create Stage 2 next to it!
      if (existingStages.length === 0) {
        const contentNodes = nodes.filter((n) => n.type !== 'titleblock' && n.type !== 'stage');
        let baseX = 40;
        let baseY = 40;
        let baseW = STAGE_W;
        let baseH = STAGE_H;

        if (contentNodes.length > 0) {
          const xs = contentNodes.map((n) => n.position.x);
          const ys = contentNodes.map((n) => n.position.y);
          const minX = Math.min(...xs) - 80;
          const maxX = Math.max(...xs) + 240;
          const minY = Math.min(...ys) - 80;
          const maxY = Math.max(...ys) + 200;
          baseX = Math.round(minX);
          baseY = Math.round(minY);
          baseW = Math.max(STAGE_W, Math.round(maxX - minX));
          baseH = Math.max(STAGE_H, Math.round(maxY - minY));
        }

        const stage1: Node = {
          id: `stage_${Date.now()}_1`,
          type: 'stage',
          zIndex: -10,
          position: { x: baseX, y: baseY },
          data: {
            stageCode: 'ÁREA 1000',
            title: 'ETAPA 1: PROCESO ACTUAL',
            subtitle: 'Doble clic para renombrar (ej. Chancado)',
            accentColor: '#92400E',
            width: baseW,
            height: baseH,
            sheetFormatLabel: dims.badge,
          },
        };

        const secondMeta = preset || defaultStageNames[1];
        const stage2X = direction === 'right' ? baseX + baseW + GAP : baseX - STAGE_W - GAP;
        const stage2: Node = {
          id: `stage_${Date.now()}_2`,
          type: 'stage',
          zIndex: -10,
          position: { x: stage2X, y: baseY },
          data: {
            stageCode: secondMeta.code,
            title: secondMeta.title,
            subtitle: secondMeta.subtitle,
            accentColor: secondMeta.color,
            width: STAGE_W,
            height: baseH,
            sheetFormatLabel: dims.badge,
          },
        };

        setNodes((nds) => [stage1, stage2, ...nds]);
        setSaveToast(`Nueva hoja ${dims.spec.shortLabel} "${secondMeta.title}" agregada a la ${direction === 'right' ? 'derecha' : 'izquierda'}`);
        setTimeout(() => setSaveToast(null), 3200);
        setTimeout(() => fitView({ padding: 0.1, duration: 400 }), 80);
        return;
      }

      // Position relative to referenced stage or outermost stage
      let refStage = referenceStageId
        ? existingStages.find((s) => s.id === referenceStageId)
        : undefined;

      if (!refStage) {
        refStage = existingStages.reduce((best, cur) =>
          direction === 'right'
            ? cur.position.x > best.position.x
              ? cur
              : best
            : cur.position.x < best.position.x
            ? cur
            : best
        );
      }

      const refW = (refStage.data as any)?.width || STAGE_W;
      const refH = (refStage.data as any)?.height || STAGE_H;
      const newX =
        direction === 'right'
          ? refStage.position.x + refW + GAP
          : refStage.position.x - STAGE_W - GAP;

      const meta =
        preset ||
        defaultStageNames[(nextIndex - 1) % defaultStageNames.length] || {
          code: `ÁREA ${nextIndex}000`,
          title: `ETAPA ${nextIndex}`,
          subtitle: 'Nueva Hoja',
          color: stagePalette[(nextIndex - 1) % stagePalette.length],
        };

      const newStage: Node = {
        id: `stage_${Date.now()}`,
        type: 'stage',
        zIndex: -10,
        position: { x: Math.round(newX), y: Math.round(refStage.position.y) },
        data: {
          stageCode: meta.code,
          title: meta.title,
          subtitle: meta.subtitle,
          accentColor: meta.color,
          width: STAGE_W,
          height: refH,
          sheetFormatLabel: dims.badge,
        },
      };

      setNodes((nds) => [newStage, ...nds]);
      setSaveToast(`Nueva hoja ${dims.spec.shortLabel} "${meta.title}" agregada a la ${direction === 'right' ? 'derecha' : 'izquierda'}`);
      setTimeout(() => setSaveToast(null), 3000);
      setTimeout(() => fitView({ padding: 0.1, duration: 400 }), 80);
    },
    [nodes, setNodes, takeSnapshot, fitView, pageSize, orientation]
  );

  // Listen for stage node quick buttons (+ Izq / + Der / Delete)
  useEffect(() => {
    const onAddAdjacent = (e: any) => {
      if (e.detail?.direction) {
        handleAddStage(e.detail.direction, undefined, e.detail.referenceStageId);
      }
    };
    const onDeleteSingleNode = (e: any) => {
      if (e.detail?.nodeId) {
        takeSnapshot();
        setNodes((nds) => nds.filter((n) => n.id !== e.detail.nodeId));
      }
    };
    window.addEventListener('metalflow:add-adjacent-stage' as any, onAddAdjacent);
    window.addEventListener('metalflow:delete-node' as any, onDeleteSingleNode);
    return () => {
      window.removeEventListener('metalflow:add-adjacent-stage' as any, onAddAdjacent);
      window.removeEventListener('metalflow:delete-node' as any, onDeleteSingleNode);
    };
  }, [handleAddStage, takeSnapshot, setNodes]);

  // Add Title Block directly by click (snapped cleanly to bottom-right corner of the active sheet!)
  const handleAddTitleBlock = () => {
    takeSnapshot();
    const existingStages = nodes
      .filter((n) => n.type === 'stage')
      .sort((a, b) => a.position.x - b.position.x);
    const dims = getSheetDimensions(pageSize, orientation);
    const targetSheet = existingStages[existingStages.length - 1];
    const pos = targetSheet
      ? getTitleBlockCornerPosition(
          targetSheet.position,
          (targetSheet.data as any)?.width || dims.width,
          (targetSheet.data as any)?.height || dims.height,
          DEFAULT_TITLEBLOCK_W,
          DEFAULT_TITLEBLOCK_H
        )
      : getViewportCenterPosition(DEFAULT_TITLEBLOCK_W, DEFAULT_TITLEBLOCK_H);
    const newTitleBlockNode: Node = {
      id: `titleblock_${Date.now()}`,
      type: 'titleblock',
      position: pos,
      data: {
        plantTitle: plantTitle || 'PLANTA CONCENTRADORA MINERA',
        companyLogoText: 'METALFLOW',
        projectName: projectName || 'Flowsheet de Operación',
        drawingType: 'FLOWSHEET PFD',
        scale: 'S/E (ESQUEMÁTICO)',
        drawingNumber: drawingNumber || 'DWG-MET-001',
        revision: revision || 'Rev B',
        date: new Date().toLocaleDateString('es-ES'),
        designedBy: 'Ing. Metalurgista',
        approvedBy: 'Superintendencia Planta',
        customFields: [
          {
            id: 'f1',
            label: 'FORMATO',
            value: `${dims.spec.shortLabel} (${orientation === 'portrait' ? 'Vert.' : 'Horiz.'})`,
          },
        ],
        width: DEFAULT_TITLEBLOCK_W,
        height: DEFAULT_TITLEBLOCK_H,
      },
    };
    setNodes((nds) => nds.concat(newTitleBlockNode));
  };

  // Add Cajetín / Table directly by click (placed right beside target stream/equipment or in visible circuit center!)
  const handleAddTable = (preset: {
    rows: number;
    cols: number;
    title: string;
    data?: Record<string, string>;
    cellBindings?: Record<string, TableCellBinding>;
    layerId?: string;
    linkedStreamId?: string;
    linkedBalanceMode?: 'mass' | 'water' | 'reagents' | 'electrical';
    linkedVariables?: string[];
    headerBg?: string;
  }) => {
    takeSnapshot();
    const targetLayerId = preset.layerId || activeLayerId;
    const initialData = preset.data || {
      A1: 'Flujo Pulpa',
      B1: '1200',
      A2: 'Flujo Agua',
      B2: '400',
      A3: 'Relación L/S',
      B3: '=B2/B1',
    };
    const autoFit = computeAutoFitTableMetrics({
      title: preset.title || 'Cajetín Metalúrgico',
      rows: preset.rows || 3,
      cols: preset.cols || 2,
      fontSize: 10,
      data: initialData,
    });
    const w = autoFit.width;
    const h = autoFit.height;

    // Smart placement:
    // 1) If linked to a stream (edge), place right beside that stream's midpoint!
    // 2) If linked to an equipment node (e.g. electrical), place right beside that node!
    // 3) Otherwise place in current viewport center (or circuit centroid when called from Balance tab).
    let pos = getViewportCenterPosition(w, h);
    if (preset.linkedStreamId) {
      const targetEdge = edges.find((e) => e.id === preset.linkedStreamId);
      if (targetEdge) {
        const srcNode = nodes.find((n) => n.id === targetEdge.source);
        const tgtNode = nodes.find((n) => n.id === targetEdge.target);
        if (srcNode && tgtNode) {
          const srcW = (srcNode.data as any)?.width || 90;
          const srcH = (srcNode.data as any)?.height || 70;
          const tgtW = (tgtNode.data as any)?.width || 90;
          const tgtH = (tgtNode.data as any)?.height || 70;
          const midX = (srcNode.position.x + srcW / 2 + tgtNode.position.x + tgtW / 2) / 2;
          const midY = (srcNode.position.y + srcH / 2 + tgtNode.position.y + tgtH / 2) / 2;
          pos = {
            x: Math.round(midX - w / 2),
            y: Math.round(midY - h - 22),
          };
        }
      } else {
        const targetNode = nodes.find((n) => n.id === preset.linkedStreamId);
        if (targetNode) {
          const nodeW = (targetNode.data as any)?.width || 95;
          pos = {
            x: Math.round(targetNode.position.x + nodeW + 18),
            y: Math.round(targetNode.position.y - 10),
          };
        }
      }
    }

    // Avoid overlapping an existing Cajetín at the exact same coordinates
    const existingTables = nodes.filter((n) => n.type === 'table');
    let attempts = 0;
    while (
      attempts < 8 &&
      existingTables.some(
        (t) => Math.abs(t.position.x - pos.x) < 32 && Math.abs(t.position.y - pos.y) < 28
      )
    ) {
      pos = { x: pos.x + 28, y: pos.y + 26 };
      attempts += 1;
    }

    // If inserting a linked Cajetín for a specific layer (e.g. Water Balance -> layer_reagents), make sure that layer is active/visible
    if (preset.layerId && preset.layerId !== activeLayerId) {
      handleSelectActiveLayer(preset.layerId);
    }

    const newTableNode: Node = {
      id: `table_${Date.now()}`,
      type: 'table',
      position: pos,
      selected: true,
      data: {
        title: preset.title || 'Cajetín Metalúrgico',
        rows: preset.rows || 3,
        cols: preset.cols || 2,
        data: initialData,
        cellBindings: preset.cellBindings,
        colWidths: autoFit.colWidths,
        fontSize: 10,
        fontFamily: globalFormat.fontFamily,
        headerBg:
          preset.headerBg ||
          (preset.linkedBalanceMode === 'water'
            ? '#0284C7'
            : preset.linkedBalanceMode === 'reagents'
            ? '#7C3AED'
            : preset.linkedBalanceMode === 'electrical'
            ? '#D97706'
            : '#1E40AF'),
        width: w,
        height: h,
        layerId: targetLayerId,
        linkedStreamId: preset.linkedStreamId,
        linkedBalanceMode: preset.linkedBalanceMode,
        linkedVariables: preset.linkedVariables,
      },
    };
    setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), newTableNode]);
  };

  // Add connectable Stream Addition Point (Reagent, Water, Air, Electricity, Sensor) directly to canvas
  const handleAddStreamTag = (
    streamType: StreamType,
    dashStyle: 'solid' | 'dashed' | 'dotted' = 'solid',
    customTitle?: string
  ) => {
    const cfg = STREAM_TYPES[streamType];
    if (!cfg) return;
    setActiveStreamType(streamType);
    takeSnapshot();

    let posX = 420;
    let posY = 220;
    if (reactFlowWrapper.current) {
      const rect = reactFlowWrapper.current.getBoundingClientRect();
      const flowPos = screenToFlowPosition({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
      posX = Math.round(flowPos.x - 70 + (Math.random() * 40 - 20));
      posY = Math.round(flowPos.y - 20 + (Math.random() * 40 - 20));
    }

    const streamNode: Node = {
      id: `stream_tag_${Date.now()}`,
      type: 'annotation',
      position: { x: posX, y: posY },
      selected: true,
      data: {
        title: customTitle || cfg.label,
        fontSize: 12,
        color: cfg.color,
        backgroundColor: '#FFFFFF',
        borderColor: cfg.color,
        borderWidth: 1.5,
        borderStyle: dashStyle === 'dashed' || dashStyle === 'dotted' ? 'dashed' : 'solid',
        isHeader: false,
        streamType,
        layerId: activeLayerId,
      },
    };
    setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), streamNode]);
    setSaveToast(`Punto "${customTitle || cfg.label}" agregado — arrastra su círculo hacia cualquier equipo para conectar la línea`);
    setTimeout(() => setSaveToast(null), 3500);
  };

  // Add Image directly by click / upload (centered in visible viewport)
  const handleAddImage = (src: string, name?: string) => {
    takeSnapshot();
    const pos = getViewportCenterPosition(240, 160);
    const newImageNode: Node = {
      id: `image_${Date.now()}`,
      type: 'image',
      position: pos,
      data: {
        src,
        name: name || 'Imagen',
        caption: name || '',
        width: 240,
        height: 160,
        opacity: 1,
        fit: 'contain',
        borderRadius: 4,
        layerId: activeLayerId,
      },
    };
    setNodes((nds) => nds.concat(newImageNode));
  };

  // Add equipment directly by click (centered in visible viewport!)
  const handleAddEquipment = (eq: EquipmentDefinition) => {
    takeSnapshot();
    const nodeCount = nodes.filter((n) => (n.data as any)?.equipmentId === eq.id).length + 1;
    const tag = `${eq.tagPrefix}-${nodeCount.toString().padStart(2, '0')}`;
    const pos = getViewportCenterPosition(eq.defaultWidth || 120, eq.defaultHeight || 100);

    const newNode: Node = {
      id: `${eq.id}_${Date.now()}`,
      type: 'equipment',
      position: pos,
      data: {
        equipmentId: eq.id,
        tag,
        name: eq.name,
        category: eq.category,
        description: eq.description,
        fillColor: '#FFFFFF',
        strokeColor: '#1E293B',
        strokeWidth: 2,
        rotation: 0,
        labelPosition: 'top',
        labelColor: '#1E40AF',
        labelFontSize: 12,
        labelBold: true,
        specs: { ...(eq.defaultSpecs || {}) },
        layerId: activeLayerId,
      },
    };

    setNodes((nds) => nds.concat(newNode));
  };

  // Add Shape directly by click (placed centered in visible viewport)
  const handleAddShape = (shapeType: ShapeType) => {
    takeSnapshot();
    const shapeDefaults = getInitialShapeData(shapeType);

    let posX = 450;
    let posY = 250;
    if (reactFlowWrapper.current) {
      const rect = reactFlowWrapper.current.getBoundingClientRect();
      const centerScreen = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      const flowPos = screenToFlowPosition(centerScreen);
      posX = Math.round(flowPos.x - (shapeDefaults.width || 120) / 2);
      posY = Math.round(flowPos.y - (shapeDefaults.height || 80) / 2);
    }

    const newShapeNode: Node = {
      id: `shape_${Date.now()}`,
      type: 'shape',
      position: { x: posX, y: posY },
      selected: true,
      data: {
        ...shapeDefaults,
        layerId: activeLayerId,
      },
    };

    setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), newShapeNode]);
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  };

  // Save customized ports for equipment
  const handleSaveCustomPorts = (equipmentId: string, updatedPorts: PortDefinition[]) => {
    takeSnapshot();
    // Update in memory catalog
    const eq = EQUIPMENT_CATALOG.find((e) => e.id === equipmentId);
    if (eq) {
      eq.ports = updatedPorts;
    }

    // Update existing nodes of this equipment on canvas AND specific targetNodeId
    const targetId = portEditorState.targetNodeId;
    setNodes((nds) =>
      nds.map((n) => {
        if ((targetId && n.id === targetId) || (n.data as any)?.equipmentId === equipmentId) {
          return {
            ...n,
            data: {
              ...(n.data as any),
              customPorts: updatedPorts,
            },
          };
        }
        return n;
      })
    );

    // Save to localStorage
    try {
      const stored = JSON.parse(localStorage.getItem('metalflow-custom-ports') || '{}');
      stored[equipmentId] = updatedPorts;
      localStorage.setItem('metalflow-custom-ports', JSON.stringify(stored));
    } catch (e) {
      console.error('Error saving custom ports:', e);
    }

    setPortEditorState({ equipment: null, targetNodeId: null });
  };

  // Comments handlers on lines
  const handleAddCommentToEdge = (edgeId: string, comment: LineComment) => {
    takeSnapshot();
    setEdges((eds) =>
      eds.map((e) => {
        if (e.id === edgeId) {
          const currentData = (e.data as unknown as ProcessEdgeData) || {};
          const existing = currentData.comments || [];
          const updatedComments = [...existing, comment];
          if (activeCommentsEdge && activeCommentsEdge.edgeId === edgeId) {
            setActiveCommentsEdge((prev) => (prev ? { ...prev, comments: updatedComments } : null));
          }
          return {
            ...e,
            data: {
              ...currentData,
              comments: updatedComments,
            },
          };
        }
        return e;
      })
    );
  };

  const handleDeleteCommentFromEdge = (edgeId: string, commentId: string) => {
    takeSnapshot();
    setEdges((eds) =>
      eds.map((e) => {
        if (e.id === edgeId) {
          const currentData = (e.data as unknown as ProcessEdgeData) || {};
          const existing = currentData.comments || [];
          const updatedComments = existing.filter((c) => c.id !== commentId);
          if (activeCommentsEdge && activeCommentsEdge.edgeId === edgeId) {
            setActiveCommentsEdge((prev) => (prev ? { ...prev, comments: updatedComments } : null));
          }
          return {
            ...e,
            data: {
              ...currentData,
              comments: updatedComments,
            },
          };
        }
        return e;
      })
    );
  };

  // Add independent text annotation node directly in viewport center
  const handleAddTextNode = () => {
    handleAddShape('text');
    setSaveToast('¡Cuadro de texto agregado!');
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Update node data helper
  const handleUpdateNodeData = (nodeId: string, newData: Partial<EquipmentNodeData>) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...(n.data as any),
              ...newData,
            },
          };
        }
        return n;
      })
    );
  };

  // Update edge data helper
  const handleUpdateEdgeData = (edgeId: string, newData: any) => {
    setEdges((eds) =>
      eds.map((e) => {
        if (e.id === edgeId) {
          const currentData = (e.data as unknown as ProcessEdgeData) || {};
          const { targetHandle, sourceHandle, target, source, ...restData } = newData;
          const merged = { ...currentData, ...restData };
          return {
            ...e,
            targetHandle: targetHandle !== undefined ? targetHandle : e.targetHandle,
            sourceHandle: sourceHandle !== undefined ? sourceHandle : e.sourceHandle,
            target: target !== undefined ? target : e.target,
            source: source !== undefined ? source : e.source,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 14,
              height: 14,
              color: merged.color || '#374151',
            },
            data: merged,
          };
        }
        return e;
      })
    );
  };

  // Duplicate selected elements
  const handleDuplicateSelected = useCallback(() => {
    takeSnapshot();
    const newNodes: Node[] = [];
    const idMap: Record<string, string> = {};

    selectedNodes.forEach((node) => {
      const newId = `${node.id}_copy_${Date.now()}`;
      idMap[node.id] = newId;
      newNodes.push({
        ...JSON.parse(JSON.stringify(node)),
        id: newId,
        position: {
          x: node.position.x + 40,
          y: node.position.y + 40,
        },
        selected: true,
      });
    });

    const newEdges: Edge[] = [];
    selectedEdges.forEach((edge) => {
      const newSource = idMap[edge.source] || edge.source;
      const newTarget = idMap[edge.target] || edge.target;
      newEdges.push({
        ...JSON.parse(JSON.stringify(edge)),
        id: `e_copy_${Date.now()}_${Math.random()}`,
        source: newSource,
        target: newTarget,
        selected: true,
      });
    });

    // Deselect old
    setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), ...newNodes]);
    setEdges((eds) => [...eds.map((e) => ({ ...e, selected: false })), ...newEdges]);
  }, [selectedNodes, selectedEdges, setNodes, setEdges, takeSnapshot]);

  // Delete selected elements
  const handleDeleteSelected = useCallback(() => {
    takeSnapshot();
    const selectedNodeIds = new Set(selectedNodes.map((n) => n.id));
    const selectedEdgeIds = new Set(selectedEdges.map((e) => e.id));

    setNodes((nds) => nds.filter((n) => !selectedNodeIds.has(n.id)));
    setEdges((eds) =>
      eds.filter((e) => !selectedEdgeIds.has(e.id) && !selectedNodeIds.has(e.source) && !selectedNodeIds.has(e.target))
    );
  }, [selectedNodes, selectedEdges, setNodes, setEdges, takeSnapshot]);

  // Align nodes helper
  const handleAlignNodes = (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (selectedNodes.length < 2) return;
    takeSnapshot();

    const xs = selectedNodes.map((n) => n.position.x);
    const ys = selectedNodes.map((n) => n.position.y);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    setNodes((nds) =>
      nds.map((n) => {
        if (!n.selected) return n;
        let newX = n.position.x;
        let newY = n.position.y;

        if (alignment === 'left') newX = minX;
        else if (alignment === 'right') newX = maxX;
        else if (alignment === 'center') newX = (minX + maxX) / 2;
        else if (alignment === 'top') newY = minY;
        else if (alignment === 'bottom') newY = maxY;
        else if (alignment === 'middle') newY = (minY + maxY) / 2;

        return { ...n, position: { x: newX, y: newY } };
      })
    );
  };

  // Distribute nodes helper
  const handleDistributeNodes = (direction: 'horizontal' | 'vertical') => {
    if (selectedNodes.length < 3) return;
    takeSnapshot();

    const sorted = [...selectedNodes].sort((a, b) =>
      direction === 'horizontal' ? a.position.x - b.position.x : a.position.y - b.position.y
    );

    const first = sorted[0].position[direction === 'horizontal' ? 'x' : 'y'];
    const last = sorted[sorted.length - 1].position[direction === 'horizontal' ? 'x' : 'y'];
    const gap = (last - first) / (sorted.length - 1);

    const posMap: Record<string, number> = {};
    sorted.forEach((n, idx) => {
      posMap[n.id] = first + gap * idx;
    });

    setNodes((nds) =>
      nds.map((n) => {
        if (!n.selected || posMap[n.id] === undefined) return n;
        return {
          ...n,
          position: {
            ...n.position,
            [direction === 'horizontal' ? 'x' : 'y']: posMap[n.id],
          },
        };
      })
    );
  };

  // Undo / Redo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setNodes(prev.nodes);
      setEdges(prev.edges);
      setHistoryIndex((i) => i - 1);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setNodes(next.nodes);
      setEdges(next.edges);
      setHistoryIndex((i) => i + 1);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  // Keyboard shortcuts listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      // Ctrl + Z: Undo
      if (e.ctrlKey && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl + Y or Ctrl + Shift + Z: Redo
      else if ((e.ctrlKey && e.key.toLowerCase() === 'y') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        handleRedo();
      }
      // Ctrl + D: Duplicate
      else if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateSelected();
      }
      // Delete / Backspace: Delete selected
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteSelected();
      }
      // Ctrl + C: Copy
      else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
        if (selectedNodes.length > 0 || selectedEdges.length > 0) {
          setClipboard({ nodes: selectedNodes, edges: selectedEdges });
        }
      }
      // Ctrl + V: Paste
      else if (e.ctrlKey && e.key.toLowerCase() === 'v') {
        if (clipboard) {
          takeSnapshot();
          handleDuplicateSelected();
        }
      }
      // Ctrl + S: Save
      else if (e.ctrlKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        const projectData: ProjectData = {
          version: '1.0.0',
          projectName,
          updatedAt: new Date().toISOString(),
          nodes,
          edges,
        };
        saveCurrentProject(projectData);
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, handleDuplicateSelected, handleDeleteSelected, selectedNodes, selectedEdges, clipboard, projectName, nodes, edges, takeSnapshot]);

  // Flow simulation toggle (animates edges)
  const handleToggleSimulation = () => {
    const newState = !isSimulating;
    setIsSimulating(newState);
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        data: {
          ...(e.data as any),
          animated: newState,
        },
      }))
    );
  };

  // Load template
  const handleSelectTemplate = (template: FlowsheetTemplate) => {
    takeSnapshot();
    setProjectName(template.name);
    const hasTitleBlock = template.nodes.some((n) => n.type === 'titleblock');
    const nodesToSet = hasTitleBlock
      ? template.nodes
      : [
          ...template.nodes,
          {
            ...defaultTitleBlockNode,
            id: `titleblock_${Date.now()}`,
            data: {
              ...defaultTitleBlockNode.data,
              projectName: template.name,
            },
          },
        ];
    setNodes(nodesToSet);
    setEdges(template.edges);
    setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
  };

  // New Blank Flowsheet (always starts with framed dashed engineering sheet + TitleBlock in bottom-right corner!)
  const handleNewFlowsheet = () => {
    takeSnapshot();
    const newName = 'Nuevo Flowsheet de Planta';
    setProjectName(newName);
    setShowStages(true);
    setNodes(
      buildDefaultSheetNodes(pageSize, orientation, newName, {
        plantTitle,
        drawingNumber: 'DWG-MET-001',
        revision: 'Rev 0',
      })
    );
    setEdges([]);
    setTimeout(() => fitView({ padding: 0.08, duration: 350 }), 60);
  };

  const handleQuickSave = () => {
    const projectData: ProjectData = {
      version: '1.0.0',
      projectName,
      updatedAt: new Date().toISOString(),
      nodes,
      edges,
      pageSettings: { pageSize, orientation },
    };
    saveProjectToLibrary(projectData);
    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setSaveToast(`¡Flowsheet "${projectName}" guardado en la biblioteca!`);
    setTimeout(() => setSaveToast(null), 3000);
  };

  // Export handlers
  const handleExport = async (format: 'png' | 'pptx' | 'svg' | 'pdf' | 'json') => {
    const canvasEl = reactFlowWrapper.current?.querySelector('.react-flow__renderer') as HTMLElement;
    if (!canvasEl && format !== 'json') return;

    const baseName = projectName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

    if (format === 'png') {
      await exportToPng(canvasEl, `${baseName}.png`, false, 2.5);
    } else if (format === 'svg') {
      await exportToSvg(canvasEl, `${baseName}.svg`);
    } else if (format === 'pdf') {
      await exportToPdf(canvasEl, projectName, `${baseName}.pdf`);
    } else if (format === 'pptx') {
      await exportToPptx(canvasEl, projectName, nodes, edges, `${baseName}.pptx`);
    } else if (format === 'json') {
      const projectData: ProjectData = {
        version: '1.0.0',
        projectName,
        updatedAt: new Date().toISOString(),
        nodes,
        edges,
        pageSettings: { pageSize, orientation },
      };
      exportToJson(projectData, `${baseName}.metalflow.json`);
    }
  };

  // Import JSON project
  const handleImportJson = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const loaded = await importFromJson(file);
        takeSnapshot();
        setProjectName(loaded.projectName || 'Proyecto Importado');
        setNodes(loaded.nodes);
        setEdges(loaded.edges);
        setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
      } catch (err) {
        alert('Error al importar el archivo JSON del proyecto.');
      }
    };
    input.click();
  };

  // Maximize canvas helper (collapses or restores both sidebars)
  const isCanvasMaximized = isLeftCollapsed && isRightCollapsed;
  const handleToggleMaximizeCanvas = useCallback(() => {
    if (isCanvasMaximized) {
      setIsLeftCollapsed(false);
      setIsRightCollapsed(false);
    } else {
      setIsLeftCollapsed(true);
      setIsRightCollapsed(true);
    }
  }, [isCanvasMaximized]);

  // Save customized equipment from Paint Designer
  const handleSaveCustomEquipment = useCallback(
    (equipment: EquipmentDefinition, dataUrl: string, targetNodeId?: string | null) => {
      takeSnapshot();

      // 1. If targeting a specific node on canvas, update its customSvg and ports immediately
      if (targetNodeId) {
        setNodes((nds) =>
          nds.map((n) => {
            if (n.id === targetNodeId) {
              const currentW = (n.data as any)?.specs?.width ? parseInt((n.data as any).specs.width) : (n.width || 115);
              const targetH = Math.round(currentW * (380 / 460));
              return {
                ...n,
                data: {
                  ...n.data,
                  customSvg: dataUrl,
                  customPorts: equipment.ports,
                  name: equipment.name,
                  specs: {
                    ...((n.data as any)?.specs || {}),
                    width: String(currentW),
                    height: String(targetH),
                  },
                },
              };
            }
            return n;
          })
        );
      }

      // 2. Also register in the global catalog and localStorage for future drag & drop
      const existingIdx = EQUIPMENT_CATALOG.findIndex((e) => e.id === equipment.id);
      const updatedEq: EquipmentDefinition = {
        ...equipment,
        customSvg: dataUrl,
      };

      if (existingIdx >= 0) {
        EQUIPMENT_CATALOG[existingIdx] = updatedEq;
      } else {
        EQUIPMENT_CATALOG.push(updatedEq);
      }

      try {
        const stored = localStorage.getItem('metalflow-custom-equipment');
        const list: EquipmentDefinition[] = stored ? JSON.parse(stored) : [];
        const localIdx = list.findIndex((e) => e.id === equipment.id);
        if (localIdx >= 0) {
          list[localIdx] = updatedEq;
        } else {
          list.push(updatedEq);
        }
        localStorage.setItem('metalflow-custom-equipment', JSON.stringify(list));
      } catch (err) {
        console.error('Failed saving custom equipment to localStorage', err);
      }

      setSaveToast(`Equipo "${equipment.name}" guardado exitosamente`);
      setTimeout(() => setSaveToast(null), 3000);
      setDesignerEquipment({ isOpen: false });
    },
    [setNodes]
  );

  // Layer ordering helpers (Capas / Z-Index)
  const handleBringToFront = useCallback(
    (nodeId: string) => {
      takeSnapshot();
      setNodes((nds) => {
        const idx = nds.findIndex((n) => n.id === nodeId);
        if (idx === -1) return nds;
        const targetNode = nds[idx];
        const maxZ = nds.reduce(
          (max, n) => Math.max(max, (n.zIndex as number) || (n.style?.zIndex as number) || 0),
          0
        );
        const newZ = maxZ + 10;
        const updatedNode = {
          ...targetNode,
          zIndex: newZ,
          style: {
            ...(targetNode.style || {}),
            zIndex: newZ,
          },
        };
        const nextNodes = nds.filter((n) => n.id !== nodeId);
        nextNodes.push(updatedNode);
        return nextNodes;
      });
    },
    [takeSnapshot, setNodes]
  );

  const handleSendToBack = useCallback(
    (nodeId: string) => {
      takeSnapshot();
      setNodes((nds) => {
        const idx = nds.findIndex((n) => n.id === nodeId);
        if (idx === -1) return nds;
        const targetNode = nds[idx];
        const minZ = nds.reduce(
          (min, n) => Math.min(min, (n.zIndex as number) || (n.style?.zIndex as number) || 0),
          0
        );
        const newZ = Math.min(-10, minZ - 10);
        const updatedNode = {
          ...targetNode,
          zIndex: newZ,
          style: {
            ...(targetNode.style || {}),
            zIndex: newZ,
          },
          selected: false,
        };
        const nextNodes = nds.filter((n) => n.id !== nodeId);
        nextNodes.unshift(updatedNode);
        return nextNodes;
      });
    },
    [takeSnapshot, setNodes]
  );

  const handleBringForward = useCallback(
    (nodeId: string) => {
      takeSnapshot();
      setNodes((nds) => {
        const idx = nds.findIndex((n) => n.id === nodeId);
        if (idx === -1 || idx === nds.length - 1) return nds;
        const targetNode = nds[idx];
        const nextNode = nds[idx + 1];
        const newZ = Math.max(
          ((nextNode.zIndex as number) || (nextNode.style?.zIndex as number) || 0) + 1,
          ((targetNode.zIndex as number) || (targetNode.style?.zIndex as number) || 0) + 1
        );
        const updatedTarget = {
          ...targetNode,
          zIndex: newZ,
          style: { ...(targetNode.style || {}), zIndex: newZ },
        };
        const nextNodes = [...nds];
        nextNodes[idx] = nextNode;
        nextNodes[idx + 1] = updatedTarget;
        return nextNodes;
      });
    },
    [takeSnapshot, setNodes]
  );

  const handleSendBackward = useCallback(
    (nodeId: string) => {
      takeSnapshot();
      setNodes((nds) => {
        const idx = nds.findIndex((n) => n.id === nodeId);
        if (idx <= 0) return nds;
        const targetNode = nds[idx];
        const prevNode = nds[idx - 1];
        const newZ = Math.min(
          ((prevNode.zIndex as number) || (prevNode.style?.zIndex as number) || 0) - 1,
          ((targetNode.zIndex as number) || (targetNode.style?.zIndex as number) || 0) - 1
        );
        const updatedTarget = {
          ...targetNode,
          zIndex: newZ,
          style: { ...(targetNode.style || {}), zIndex: newZ },
        };
        const nextNodes = [...nds];
        nextNodes[idx] = prevNode;
        nextNodes[idx - 1] = updatedTarget;
        return nextNodes;
      });
    },
    [takeSnapshot, setNodes]
  );

  // Context Menu triggers
  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    event.preventDefault();
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      targetType: 'node',
      targetId: node.id,
    });
  }, []);

  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.preventDefault();
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      targetType: 'edge',
      targetId: edge.id,
    });
  }, []);

  const onPaneContextMenu = useCallback((event: MouseEvent | React.MouseEvent) => {
    event.preventDefault();
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      targetType: 'canvas',
    });
  }, []);

  return (
    <div className="metalflow-workspace flex flex-col h-screen w-screen overflow-hidden bg-slate-100 font-sans">
      {/* Top Bar */}
      <TopBar
        onBackToPortal={onBackToPortal}
        projectName={projectName}
        onProjectNameChange={setProjectName}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onZoomIn={() => zoomIn({ duration: 200 })}
        onZoomOut={() => zoomOut({ duration: 200 })}
        onFitView={() => fitView({ padding: 0.2, duration: 300 })}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(!showGrid)}
        snapToGrid={snapToGrid}
        onToggleSnapToGrid={() => setSnapToGrid(!snapToGrid)}
        isSimulating={isSimulating}
        onToggleSimulation={handleToggleSimulation}
        onAddTextNode={handleAddTextNode}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        onOpenPageSettings={() => setIsPageSettingsOpen(true)}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onQuickSave={handleQuickSave}
        onNewFlowsheet={handleNewFlowsheet}
        onExport={handleExport}
        onImportJson={handleImportJson}
        lastSavedTime={lastSavedTime}
        isLeftCollapsed={isLeftCollapsed}
        onToggleLeft={() => setIsLeftCollapsed(!isLeftCollapsed)}
        isRightCollapsed={isRightCollapsed}
        onToggleRight={() => setIsRightCollapsed(!isRightCollapsed)}
        isCanvasMaximized={isCanvasMaximized}
        onToggleMaximizeCanvas={handleToggleMaximizeCanvas}
        selectionMode={selectionMode}
        onSetSelectionMode={setSelectionMode}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProjects={() => setIsMyProjectsModalOpen(true)}
        activeWorkspace={activeWorkspace}
        onChangeWorkspace={(ws) => {
          setActiveWorkspace(ws);
          if (ws === 'balance') setIsLayersOpen(false);
        }}
        isLayersOpen={isLayersOpen}
        onToggleLayers={() => setIsLayersOpen((v) => !v)}
        activeLayer={activeLayerObj}
        visibleLayerCount={visibleLayerCount}
        totalLayerCount={layers.length}
        missingBalanceCount={missingBalanceCount}
        onAddStage={(dir, preset) => handleAddStage(dir, preset)}
        showStages={showStages}
        stageCount={stageCount}
        onToggleStages={() => setShowStages((v) => !v)}
      />

      {/* Universal Top Typography & Formatting Ribbon (visible on Flowsheet workspace) */}
      {activeWorkspace === 'flowsheet' && (
        <FormatToolbar
          selectedNodes={selectedNodes}
          selectedEdges={selectedEdges}
          globalFormat={globalFormat}
          onApplyFormat={handleApplyFormat}
          onApplyFontToAll={handleApplyFontToAll}
          onUpdateTableGeometry={(nodeId, patch) => handleUpdateNodeData(nodeId, patch as any)}
          pageSize={pageSize}
          orientation={orientation}
          onChangePageSize={(nextSize) => handleChangeSheetLayout(nextSize, orientation)}
          onChangeOrientation={(nextOrient) => handleChangeSheetLayout(pageSize, nextOrient)}
        />
      )}

      {/* Save Notification Toast */}
      {saveToast && (
        <div className="absolute top-24 right-6 z-[200] bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <span>{saveToast}</span>
        </div>
      )}

      {/* Main Workspace Body: Mass & Water Balance Tab OR Flowsheet Editor */}
      {activeWorkspace === 'balance' ? (
        <MassBalanceView
          projectName={projectName}
          nodes={nodes}
          edges={edges}
          balanceState={massBalance}
          onChangeBalanceState={setMassBalance}
          onBackToFlowsheet={() => setActiveWorkspace('flowsheet')}
          onInsertSummaryTable={(preset) => {
            handleAddTable(preset);
            setSaveToast('¡Tabla de Balance insertada en el Flowsheet!');
            setTimeout(() => setSaveToast(null), 3000);
          }}
          isStandaloneWindow={isStandaloneBalanceWindow}
        />
      ) : (
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Equipment Library Panel (Collapsible & Resizable) */}
        <div
          style={{ width: isLeftCollapsed ? 0 : `${leftPanelWidth}px` }}
          className={`relative shrink-0 z-20 flex ${
            isResizingLeft ? '' : 'transition-[width] duration-200 ease-in-out'
          }`}
        >
          <div
            style={{ width: `${leftPanelWidth}px` }}
            className="h-full overflow-hidden bg-white border-r border-slate-200"
          >
            <EquipmentLibrary
              onAddEquipment={handleAddEquipment}
              onAddShape={handleAddShape}
              onAddImage={handleAddImage}
              onAddTable={handleAddTable}
              onAddTitleBlock={handleAddTitleBlock}
              onEditPorts={(eq) => setPortEditorState({ equipment: eq, targetNodeId: null })}
              onOpenDesigner={(eq) => setDesignerEquipment({ isOpen: true, equipment: eq })}
              activeStreamType={activeStreamType}
              onSelectStreamType={setActiveStreamType}
              onAddStreamTag={handleAddStreamTag}
            />
          </div>

          {/* Resizable Splitter Handle on right border */}
          {!isLeftCollapsed && (
            <div
              onMouseDown={handleLeftResizeMouseDown}
              className="absolute top-0 -right-1.5 w-3 h-full cursor-col-resize hover:bg-blue-500/20 transition-colors z-40 flex items-center justify-center group"
              title="Arrastra para redimensionar el ancho del panel izquierdo"
            >
              <div className="w-1 h-12 bg-slate-300 group-hover:bg-blue-600 rounded-full transition-colors shadow-xs" />
            </div>
          )}

          {/* Collapse/Expand Floating Tab on edge */}
          <button
            onClick={() => setIsLeftCollapsed(!isLeftCollapsed)}
            className="absolute top-1/2 -right-3 -translate-y-1/2 z-30 w-6 h-10 bg-white border border-slate-300 rounded-r-md shadow-md hover:bg-blue-50 text-slate-500 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer"
            title={isLeftCollapsed ? 'Expandir Biblioteca' : 'Minimizar Biblioteca'}
          >
            {isLeftCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Central Canvas */}
        <div
          ref={reactFlowWrapper}
          className="flex-1 h-full relative flowsheet-canvas bg-white"
          onDragOver={onDragOver}
          onDrop={onDrop}
          onDoubleClick={handleCanvasDoubleClick}
        >
          <ReactFlow
            nodes={renderedNodes}
            edges={renderedEdges}
            zoomOnDoubleClick={false}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onConnectEnd={onConnectEnd}
            onReconnect={onReconnect}
            edgesReconnectable={true}
            elevateNodesOnSelect={false}
            elevateEdgesOnSelect={false}
            reconnectRadius={32}
            connectionRadius={45}
            isValidConnection={(conn) => conn.source !== conn.target}
            connectionMode={ConnectionMode.Loose}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            style={{ backgroundColor: '#ffffff' }}
            snapToGrid={snapToGrid}
            snapGrid={[15, 15]}
            fitView
            minZoom={0.15}
            maxZoom={2.5}
            selectionOnDrag={selectionMode === 'marquee'}
            selectionMode={SelectionMode.Partial}
            panOnDrag={selectionMode === 'marquee' ? [1, 2] : true}
            selectNodesOnDrag={false}
            elementsSelectable={true}
            onNodeContextMenu={onNodeContextMenu}
            onEdgeContextMenu={onEdgeContextMenu}
            onPaneContextMenu={onPaneContextMenu}
            proOptions={{ hideAttribution: true }}
            className="bg-white"
          >
            {showGrid && (
              <Background
                variant={BackgroundVariant.Dots}
                gap={24}
                size={1.2}
                color="#CBD5E1"
                bgColor="#ffffff"
              />
            )}
            <Controls position="top-left" className="bg-white border border-slate-200 shadow-md rounded-lg ml-2 mt-2" />
            <MiniMap
              position="bottom-left"
              nodeStrokeColor="#1E40AF"
              nodeColor="#E2E8F0"
              nodeBorderRadius={2}
              maskColor="rgba(241, 245, 249, 0.7)"
              className="border border-slate-200 rounded-lg shadow-md mb-2 ml-2"
            />

          </ReactFlow>

          {/* CAD-Style Floating Layers Panel */}
          <LayersPanel
            isOpen={isLayersOpen}
            onClose={() => setIsLayersOpen(false)}
            layers={layers}
            activeLayerId={activeLayerId}
            onSelectActiveLayer={handleSelectActiveLayer}
            onToggleLayerVisibility={handleToggleLayerVisibility}
            onToggleLayerLock={handleToggleLayerLock}
            onFocusBasePlusLayer={handleFocusBasePlusLayer}
            onShowAllLayers={handleShowAllLayers}
            onAddLayer={handleAddLayer}
            onDeleteLayer={handleDeleteLayer}
            onRenameLayer={handleRenameLayer}
            nodes={nodes}
            edges={edges}
            showStages={showStages}
            stageCount={stageCount}
            onToggleStages={() => setShowStages((v) => !v)}
          />

          {/* Active Non-Base Layer Indicator Banner */}
          {activeLayerObj && !activeLayerObj.isBase && (
            <div className="metalflow-no-export absolute bottom-3 left-1/2 -translate-x-1/2 z-30 bg-slate-900/92 backdrop-blur-xs text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-xl flex items-center gap-2 border border-slate-700">
              <span
                className="w-2.5 h-2.5 rounded-full border border-white"
                style={{ backgroundColor: activeLayerObj.color }}
              />
              <span>
                Capa activa: <strong className="text-blue-300">{activeLayerObj.name}</strong>
              </span>
              <span className="text-slate-500">|</span>
              <button
                onClick={() => handleSelectActiveLayer('layer_base')}
                className="text-[11px] text-amber-300 hover:text-amber-200 underline cursor-pointer"
              >
                Volver a Flowsheet Base
              </button>
            </div>
          )}

          {/* Multi-selection Floating Badge & Actions Bar */}
          {selectedNodes.length > 1 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-slate-900/90 backdrop-blur-xs text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-top-2">
              <span className="flex items-center gap-1.5 text-blue-400">
                <BoxSelect size={15} />
                <span>{selectedNodes.length} equipos seleccionados</span>
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-[11px] text-slate-300">Arrastra cualquiera para moverlos juntos</span>
              <span className="text-slate-500">|</span>
              <button
                onClick={handleDuplicateSelected}
                className="hover:text-blue-400 flex items-center gap-1 transition-colors"
                title="Duplicar grupo seleccionado"
              >
                <Copy size={12} /> Duplicar
              </button>
              <button
                onClick={() => handleAlignNodes('middle')}
                className="hover:text-blue-400 flex items-center gap-1 transition-colors"
                title="Alinear centros horizontalmente"
              >
                <AlignCenter size={12} /> Alinear
              </button>
              <button
                onClick={() => setNodes((nds) => nds.map((n) => ({ ...n, selected: false })))}
                className="text-slate-400 hover:text-white ml-1 text-xs"
                title="Deseleccionar todo"
              >
                ✕
              </button>
            </div>
          )}

          {/* Context Menu */}
          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              targetType={contextMenu.targetType}
              targetId={contextMenu.targetId}
              onClose={() => setContextMenu(null)}
              onCopy={() => {
                if (selectedNodes.length > 0 || selectedEdges.length > 0) {
                  setClipboard({ nodes: selectedNodes, edges: selectedEdges });
                }
              }}
              onPaste={handleDuplicateSelected}
              onDuplicate={handleDuplicateSelected}
              onDelete={handleDeleteSelected}
              onAddComment={
                contextMenu.targetType === 'edge'
                  ? () => {
                      // Handled inside edge badge or properties panel
                    }
                  : undefined
              }
              onAddText={handleAddTextNode}
              onBringToFront={
                contextMenu.targetType === 'node' && contextMenu.targetId
                  ? () => handleBringToFront(contextMenu.targetId!)
                  : undefined
              }
              onSendToBack={
                contextMenu.targetType === 'node' && contextMenu.targetId
                  ? () => handleSendToBack(contextMenu.targetId!)
                  : undefined
              }
            />
          )}
        </div>

        {/* Right Properties Inspector Panel (Collapsible) */}
        <div
          className={`relative transition-all duration-300 ease-in-out shrink-0 z-20 flex ${
            isRightCollapsed ? 'w-0' : 'w-80'
          }`}
        >
          {/* Collapse/Expand Floating Tab on edge */}
          <button
            onClick={() => setIsRightCollapsed(!isRightCollapsed)}
            className="absolute top-1/2 -left-3 -translate-y-1/2 z-30 w-6 h-10 bg-white border border-slate-300 rounded-l-md shadow-md hover:bg-blue-50 text-slate-500 hover:text-blue-600 flex items-center justify-center transition-colors cursor-pointer"
            title={isRightCollapsed ? 'Expandir Propiedades' : 'Minimizar Propiedades'}
          >
            {isRightCollapsed ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
          <div className="w-80 h-full overflow-hidden bg-white border-l border-slate-200">
            <PropertiesPanel
              selectedNodes={selectedNodes}
              selectedEdges={selectedEdges}
              allNodes={nodes}
              onUpdateNodeData={handleUpdateNodeData}
              onUpdateEdgeData={handleUpdateEdgeData}
              onAlignNodes={handleAlignNodes}
              onDistributeNodes={handleDistributeNodes}
              onDuplicateSelected={handleDuplicateSelected}
              onDeleteSelected={handleDeleteSelected}
              onEditPorts={(eq, nodeId) => setPortEditorState({ equipment: eq, targetNodeId: nodeId })}
              onOpenDesigner={(eq, nodeId) => setDesignerEquipment({ isOpen: true, equipment: eq, targetNodeId: nodeId })}
              onBringToFront={handleBringToFront}
              onSendToBack={handleSendToBack}
              onBringForward={handleBringForward}
              onSendBackward={handleSendBackward}
              layers={layers}
              solvedBalance={solvedBalance}
              balanceState={massBalance}
            />
          </div>
        </div>
      </div>
      )}

      {/* Equipment Paint Designer & Port Placer Modal */}
      <EquipmentDesignerModal
        isOpen={designerEquipment.isOpen}
        initialEquipment={designerEquipment.equipment}
        targetNodeId={designerEquipment.targetNodeId}
        onClose={() => setDesignerEquipment({ isOpen: false })}
        onSaveCustomEquipment={handleSaveCustomEquipment}
      />

      {/* Port / Anchor Points Editor Modal */}
      <PortEditorModal
        isOpen={!!portEditorState.equipment}
        equipment={portEditorState.equipment}
        onClose={() => setPortEditorState({ equipment: null, targetNodeId: null })}
        onSavePorts={handleSaveCustomPorts}
      />

      {/* Independent Draggable Process Comments Dialog */}
      {activeCommentsEdge && (
        <DraggableCommentsDialog
          isOpen={true}
          edgeId={activeCommentsEdge.edgeId}
          edgeLabel={activeCommentsEdge.edgeLabel}
          streamColor={activeCommentsEdge.streamColor}
          comments={activeCommentsEdge.comments}
          onClose={() => setActiveCommentsEdge(null)}
          onAddComment={handleAddCommentToEdge}
          onDeleteComment={handleDeleteCommentFromEdge}
        />
      )}

      {/* Templates Modal */}
      <TemplatesModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {/* Project Library Modal */}
      <ProjectLibraryModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        currentProject={{
          version: '1.0.0',
          projectName,
          updatedAt: new Date().toISOString(),
          nodes,
          edges,
          pageSettings: { pageSize, orientation },
        }}
        onLoadProject={(loadedProject) => {
          takeSnapshot();
          setProjectName(loadedProject.projectName || 'Flowsheet');
          setNodes(loadedProject.nodes || []);
          setEdges(loadedProject.edges || []);
          if (loadedProject.pageSettings) {
            setPageSize(loadedProject.pageSettings.pageSize || '16:9');
            setOrientation(loadedProject.pageSettings.orientation || 'landscape');
          }
          setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
        }}
        onNewFlowsheet={handleNewFlowsheet}
      />

      {/* Cloud Auth & Google Sign-In Modal (Gated when not authenticated) */}
      <AuthModal
        isOpen={isAuthModalOpen || (!user && !isLoading)}
        isGated={!user && !isLoading}
        onClose={() => setIsAuthModalOpen(false)}
        onBackToPortal={onBackToPortal}
      />

      {/* Cloud Flowsheets Manager (Freemium 2-project limit) */}
      <MyProjectsModal
        isOpen={isMyProjectsModalOpen}
        onClose={() => setIsMyProjectsModalOpen(false)}
        currentNodes={nodes}
        currentEdges={edges}
        currentProjectName={projectName}
        onLoadProject={handleLoadCloudProject}
        onNewFlowsheet={handleNewFlowsheet}
      />

      {/* Page Settings Modal */}
      <PageSettingsModal
        isOpen={isPageSettingsOpen}
        onClose={() => setIsPageSettingsOpen(false)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => handleChangeSheetLayout(nextSize, orientation)}
        orientation={orientation}
        onOrientationChange={(nextOrient) => handleChangeSheetLayout(pageSize, nextOrient)}
        showTitleBlock={showTitleBlock}
        onToggleTitleBlock={() => setShowTitleBlock(!showTitleBlock)}
        plantTitle={plantTitle}
        onPlantTitleChange={setPlantTitle}
        drawingNumber={drawingNumber}
        onDrawingNumberChange={setDrawingNumber}
        revision={revision}
        onRevisionChange={setRevision}
      />
    </div>
  );
}

export default function MetalFlowApp({ onBackToPortal }: { onBackToPortal?: () => void }) {
  return (
    <ReactFlowProvider>
      <FlowsheetEditor onBackToPortal={onBackToPortal} />
    </ReactFlowProvider>
  );
}
