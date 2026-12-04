import React, { useState } from 'react';
import {
  Sliders,
  Type,
  Palette,
  MessageSquare,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  RotateCw,
  Trash2,
  Copy,
  Plus,
  Play,
  Pause,
  Grid,
  Target,
  Shapes,
  Image as ImageIcon,
  Table as TableIcon,
  FlipHorizontal,
  Move,
  Calculator,
  Building2,
  Paintbrush,
  ChevronsUp,
  ChevronsDown,
  ChevronUp,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { Node, Edge } from '@xyflow/react';
import {
  EquipmentNodeData,
  ProcessEdgeData,
  LineComment,
  StreamType,
  ShapeNodeData,
  ShapeType,
  EquipmentDefinition,
  ImageNodeData,
  TableNodeData,
  TitleBlockNodeData,
  TitleBlockField,
  FlowsheetLayer,
  MassBalanceState,
  StageSectionNodeData,
} from '../../types/equipment';
import { STREAM_TYPES, EQUIPMENT_CATALOG } from '../../data/equipmentCatalog';
import {
  BALANCE_CAJETIN_VARIABLES,
  buildLinkedCajetinData,
  SolvedMassBalance,
} from '../../utils/massBalanceSolver';
import { computeAutoFitTableMetrics } from '../toolbar/FormatToolbar';

interface PropertiesPanelProps {
  selectedNodes: Node[];
  selectedEdges: Edge[];
  allNodes?: Node[];
  onUpdateNodeData: (nodeId: string, newData: any) => void;
  onUpdateEdgeData: (edgeId: string, newData: any) => void;
  onAlignNodes: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  onDistributeNodes: (direction: 'horizontal' | 'vertical') => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onEditPorts?: (equipment: EquipmentDefinition, targetNodeId?: string) => void;
  onOpenDesigner?: (equipment?: EquipmentDefinition, nodeId?: string) => void;
  onBringToFront?: (nodeId: string) => void;
  onSendToBack?: (nodeId: string) => void;
  onBringForward?: (nodeId: string) => void;
  onSendBackward?: (nodeId: string) => void;
  layers?: FlowsheetLayer[];
  solvedBalance?: SolvedMassBalance;
  balanceState?: MassBalanceState;
}

const PRESET_COLORS = [
  '#FFFFFF', '#F8FAFC', '#E2E8F0', '#CBD5E1', '#94A3B8',
  '#1E293B', '#1E40AF', '#2563EB', '#0284C7', '#0891B2',
  '#059669', '#16A34A', '#CA8A04', '#D97706', '#EA580C',
  '#DC2626', '#7C3AED', '#9333EA',
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNodes,
  selectedEdges,
  allNodes = [],
  onUpdateNodeData,
  onUpdateEdgeData,
  onAlignNodes,
  onDistributeNodes,
  onDuplicateSelected,
  onDeleteSelected,
  onEditPorts,
  onOpenDesigner,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  layers = [],
  solvedBalance,
  balanceState,
}) => {
  const [newComment, setNewComment] = useState('');
  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecVal, setNewSpecVal] = useState('');
  const [isAddingSpec, setIsAddingSpec] = useState(false);
  const [newTbFieldLabel, setNewTbFieldLabel] = useState('');
  const [newTbFieldValue, setNewTbFieldValue] = useState('');
  const [isAddingTbField, setIsAddingTbField] = useState(false);

  const renderLayerOrderSection = (nodeId: string) => {
    const targetNode = allNodes.find((n) => n.id === nodeId);
    const currentLayerId = (targetNode?.data as any)?.layerId || 'layer_base';
    return (
      <div className="pt-3 border-t border-slate-200 space-y-2.5">
        {layers.length > 0 && (
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
              <Layers size={13} className="text-purple-600" />
              Capa del Flowsheet (Layer)
            </label>
            <select
              value={currentLayerId}
              onChange={(e) => onUpdateNodeData(nodeId, { layerId: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
            >
              {layers.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
            <Layers size={13} className="text-blue-600" />
            Orden / Superposición (Z-Index)
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onBringToFront?.(nodeId)}
              className="px-2 py-1.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Traer al frente (por encima de todos)"
            >
              <ChevronsUp size={14} className="text-blue-600 shrink-0" />
              <span>Al Frente</span>
            </button>
            <button
              type="button"
              onClick={() => onSendToBack?.(nodeId)}
              className="px-2 py-1.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded text-xs font-semibold text-slate-700 hover:text-blue-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Enviar al fondo (por detrás de todos)"
            >
              <ChevronsDown size={14} className="text-blue-600 shrink-0" />
              <span>Al Fondo</span>
            </button>
            <button
              type="button"
              onClick={() => onBringForward?.(nodeId)}
              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="Subir una capa hacia adelante"
            >
              <ChevronUp size={13} className="text-slate-500 shrink-0" />
              <span>Subir</span>
            </button>
            <button
              type="button"
              onClick={() => onSendBackward?.(nodeId)}
              className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="Bajar una capa hacia atrás"
            >
              <ChevronDown size={13} className="text-slate-500 shrink-0" />
              <span>Bajar</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 1. Multiple Elements Selected
  if (selectedNodes.length > 1) {
    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none p-4 overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders size={14} className="text-blue-600" />
            Selección Múltiple ({selectedNodes.length} equipos)
          </h3>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-2">Alineación de Equipos</label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => onAlignNodes('left')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Alinear a la izquierda"
              >
                <AlignLeft size={13} /> Izq
              </button>
              <button
                onClick={() => onAlignNodes('center')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Centrar horizontalmente"
              >
                <AlignCenter size={13} /> Centro
              </button>
              <button
                onClick={() => onAlignNodes('right')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Alinear a la derecha"
              >
                <AlignRight size={13} /> Der
              </button>
              <button
                onClick={() => onAlignNodes('top')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Alinear arriba"
              >
                Arriba
              </button>
              <button
                onClick={() => onAlignNodes('middle')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Centrar verticalmente"
              >
                Medio
              </button>
              <button
                onClick={() => onAlignNodes('bottom')}
                className="p-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 flex items-center justify-center gap-1"
                title="Alinear abajo"
              >
                Abajo
              </button>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-2">Distribución Espacial</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onDistributeNodes('horizontal')}
                className="p-2 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 text-center font-medium"
              >
                Distribuir Horiz.
              </button>
              <button
                onClick={() => onDistributeNodes('vertical')}
                className="p-2 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 text-center font-medium"
              >
                Distribuir Vert.
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Single Shape or Text / Annotation Node Selected
  if (selectedNodes.length === 1 && (selectedNodes[0].type === 'shape' || selectedNodes[0].type === 'annotation')) {
    const node = selectedNodes[0];
    const isAnnotation = node.type === 'annotation';
    const annotData = isAnnotation ? (node.data as any) : null;

    const shapeData = isAnnotation
      ? {
          shapeType: 'text' as ShapeType,
          label: annotData?.title || annotData?.label || '',
          text: annotData?.title || annotData?.label || '',
          fillColor: annotData?.backgroundColor || 'transparent',
          strokeColor: annotData?.borderColor || 'transparent',
          strokeWidth: annotData?.borderWidth || 0,
          strokeStyle: annotData?.borderStyle || 'solid',
          textColor: annotData?.color || '#1E40AF',
          fontSize: annotData?.fontSize || 13,
          bold: annotData?.isHeader || false,
          textAlign: 'center' as const,
          width: annotData?.width || 180,
          height: annotData?.height || 40,
        }
      : ((node.data as unknown as ShapeNodeData) || {
          shapeType: 'rectangle',
          label: '',
          fillColor: '#F8FAFC',
          strokeColor: '#334155',
          strokeWidth: 2,
          strokeStyle: 'solid',
          textColor: '#1E293B',
          fontSize: 12,
          bold: false,
          width: 120,
          height: 80,
        });

    const isText = shapeData.shapeType === 'text';

    const handleUpdate = (patch: any) => {
      if (isAnnotation) {
        onUpdateNodeData(node.id, {
          ...annotData,
          title: patch.label !== undefined ? patch.label : annotData?.title,
          label: patch.label !== undefined ? patch.label : annotData?.label,
          color: patch.textColor !== undefined ? patch.textColor : annotData?.color,
          fontSize: patch.fontSize !== undefined ? patch.fontSize : annotData?.fontSize,
          backgroundColor: patch.fillColor !== undefined ? patch.fillColor : annotData?.backgroundColor,
          borderColor: patch.strokeColor !== undefined ? patch.strokeColor : annotData?.borderColor,
          borderWidth: patch.strokeWidth !== undefined ? patch.strokeWidth : annotData?.borderWidth,
          isHeader: patch.bold !== undefined ? patch.bold : annotData?.isHeader,
        });
      } else {
        onUpdateNodeData(node.id, patch);
      }
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            {isText ? <Type size={14} className="text-blue-600" /> : <Shapes size={14} className="text-blue-600" />}
            {isText ? 'Propiedades de Texto' : 'Propiedades de Forma'}
          </h3>
          <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase">
            {shapeData.shapeType || 'TEXTO'}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Label / Text Content */}
          <div>
            <label className="text-slate-500 text-[11px] block mb-1 font-semibold">
              {shapeData.shapeType?.startsWith('sticky_note')
                ? 'Nota Adhesiva (Post-It)'
                : isText
                ? 'Contenido del Texto'
                : 'Texto en la Forma'}
            </label>
            {shapeData.shapeType?.startsWith('sticky_note') ? (
              <textarea
                rows={3}
                value={shapeData.text || shapeData.label || ''}
                onChange={(e) => handleUpdate({ label: e.target.value, text: e.target.value })}
                placeholder="Escribe tus notas, parámetros o ideas aquí..."
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500 text-xs resize-y"
              />
            ) : (
              <input
                type="text"
                value={shapeData.text || shapeData.label || ''}
                onChange={(e) => handleUpdate({ label: e.target.value, text: e.target.value })}
                placeholder={isText ? 'Escribe tu nota técnica aquí...' : 'Ej. Batería Flotación'}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500"
              />
            )}
          </div>

          {/* Dimensiones (Ancho / Alto) */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-slate-500 text-[11px] block font-semibold mb-1.5">Dimensiones (px)</label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Ancho (px)</label>
                <input
                  type="number"
                  min="15"
                  max="1200"
                  value={shapeData.width || 120}
                  onChange={(e) => handleUpdate({ width: Math.max(15, parseInt(e.target.value) || 15) })}
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-medium"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Alto (px)</label>
                <input
                  type="number"
                  min="15"
                  max="1200"
                  value={shapeData.height || 80}
                  onChange={(e) => handleUpdate({ height: Math.max(15, parseInt(e.target.value) || 15) })}
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-medium"
                />
              </div>
            </div>
          </div>

          {/* Text Style: Color, Size, Bold & Alignment */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <label className="text-slate-500 text-[11px] block font-semibold">Formato y Color del Texto</label>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500">Color:</span>
              <input
                type="color"
                value={shapeData.textColor || '#1E293B'}
                onChange={(e) => handleUpdate({ textColor: e.target.value })}
                className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5"
              />
              <div className="flex flex-wrap gap-1 flex-1">
                {['#1E293B', '#FFFFFF', '#1E40AF', '#2563EB', '#DC2626', '#059669', '#D97706'].map((c) => (
                  <button
                    key={c}
                    onClick={() => handleUpdate({ textColor: c })}
                    className="w-4 h-4 rounded border border-slate-300 hover:scale-110 transition-transform shadow-2xs"
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-[10px] text-slate-500 block">Tamaño: {shapeData.fontSize || 12}px</label>
                <input
                  type="range"
                  min="9"
                  max="36"
                  value={shapeData.fontSize || 12}
                  onChange={(e) => handleUpdate({ fontSize: parseInt(e.target.value) || 12 })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 block">Alineación / Estilo</label>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleUpdate({ bold: !shapeData.bold })}
                    className={`flex-1 py-1 text-xs font-bold rounded border transition-colors ${
                      shapeData.bold
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                    title="Negrita"
                  >
                    B
                  </button>
                  <button
                    onClick={() => handleUpdate({ textAlign: 'left' })}
                    className={`p-1 rounded border transition-colors ${
                      shapeData.textAlign === 'left' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                    title="Alinear Izquierda"
                  >
                    <AlignLeft size={13} />
                  </button>
                  <button
                    onClick={() => handleUpdate({ textAlign: 'center' })}
                    className={`p-1 rounded border transition-colors ${
                      shapeData.textAlign === 'center' || !shapeData.textAlign
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                    title="Centrar"
                  >
                    <AlignCenter size={13} />
                  </button>
                  <button
                    onClick={() => handleUpdate({ textAlign: 'right' })}
                    className={`p-1 rounded border transition-colors ${
                      shapeData.textAlign === 'right' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                    title="Alinear Derecha"
                  >
                    <AlignRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Shape Type Selector */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-slate-500 text-[11px] block mb-1 font-semibold">Tipo de Forma / Símbolo</label>
            <select
              value={shapeData.shapeType || 'rectangle'}
              onChange={(e) => {
                const nextType = e.target.value as ShapeType;
                const patch: any = { shapeType: nextType };
                if (nextType === 'sticky_note') {
                  patch.fillColor = '#FEF08A';
                  patch.strokeColor = '#CA8A04';
                  patch.textColor = '#854D0E';
                } else if (nextType === 'sticky_note_blue') {
                  patch.fillColor = '#BAE6FD';
                  patch.strokeColor = '#0284C7';
                  patch.textColor = '#0369A1';
                } else if (nextType === 'sticky_note_green') {
                  patch.fillColor = '#BBF7D0';
                  patch.strokeColor = '#16A34A';
                  patch.textColor = '#15803D';
                } else if (nextType === 'sticky_note_pink') {
                  patch.fillColor = '#FBCFE8';
                  patch.strokeColor = '#DB2777';
                  patch.textColor = '#9D174D';
                }
                handleUpdate(patch);
              }}
              className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 outline-none text-xs font-medium"
            >
              <optgroup label="Texto & Brainstorming (Notas Adhesivas)">
                <option value="text">Cuadro de Texto (Libre)</option>
                <option value="sticky_note">Nota Adhesiva Amarilla (Post-It)</option>
                <option value="sticky_note_blue">Nota Adhesiva Azul</option>
                <option value="sticky_note_green">Nota Adhesiva Verde</option>
                <option value="sticky_note_pink">Nota Adhesiva Rosa</option>
                <option value="lightning">Rayo / Disparador ⚡</option>
              </optgroup>
              <optgroup label="Diagrama de Flujo (Flowchart)">
                <option value="flow_decision">Decisión (Rombo)</option>
                <option value="flow_document">Documento (Ondulado)</option>
                <option value="flow_database">Base de Datos / Cilindro</option>
                <option value="flow_predefined">Proceso Predefinido (Barras)</option>
                <option value="flow_data">Datos Entrada/Salida (Paralelogramo)</option>
                <option value="flow_delay">Retardo / Espera (Forma D)</option>
                <option value="flow_manual_input">Entrada Manual (Trapecio)</option>
                <option value="flow_connector">Conector Circular</option>
                <option value="flow_sum">Unión de Suma (+)</option>
                <option value="flow_or">Unión Lógica (X)</option>
                <option value="flow_offpage">Conector Fuera de Página (Pentágono ▼)</option>
                <option value="flow_display">Pantalla / Display</option>
                <option value="flow_internal_storage">Almacenamiento Interno</option>
              </optgroup>
              <optgroup label="Figuras Geométricas y Bloques">
                <option value="cloud">Nube de Revisión / Brainstorming ☁</option>
                <option value="pentagon">Pentágono</option>
                <option value="hexagon">Hexágono</option>
                <option value="octagon">Octágono</option>
                <option value="cross">Cruz Técnica (+)</option>
                <option value="arrow_block_right">Flecha Bloque Derecha ⇒</option>
                <option value="arrow_block_left">Flecha Bloque Izquierda ⇐</option>
                <option value="arrow_block_up">Flecha Bloque Arriba ⇑</option>
                <option value="arrow_block_down">Flecha Bloque Abajo ⇓</option>
                <option value="arrow_block_double_h">Flecha Doble Horizontal ⇔</option>
                <option value="arrow_block_double_v">Flecha Doble Vertical ⇕</option>
                <option value="chevron">Puntero / Chevron ⭆</option>
              </optgroup>
              <optgroup label="Llaves y Corchetes Técnicos">
                <option value="curly_bracket_left">Llave Izquierda {'{'}</option>
                <option value="curly_bracket_right">Llave Derecha {'}'}</option>
                <option value="curly_bracket_top">Llave Superior {'{'}</option>
                <option value="curly_bracket_bottom">Llave Inferior {'}'}</option>
                <option value="bracket_left">Corchete Izquierdo [</option>
                <option value="bracket_right">Corchete Derecho ]</option>
                <option value="parenthesis_left">Paréntesis Izquierdo (</option>
                <option value="parenthesis_right">Paréntesis Derecho )</option>
              </optgroup>
              <optgroup label="Formas y Bloques de Proceso">
                <option value="pill">Cápsula de Proceso (Pill)</option>
                <option value="rounded_rectangle">Rectángulo Redondeado</option>
                <option value="rectangle">Rectángulo (Límite de Batería)</option>
                <option value="circle">Círculo (Nodo de Control)</option>
                <option value="triangle">Triángulo (Pila de Acopio)</option>
                <option value="diamond">Rombo (Punto de Decisión)</option>
                <option value="check">Check (Aprobado)</option>
                <option value="star">Estrella (Punto Crítico)</option>
                <option value="arrow_right">Flecha Derecha (Sentido)</option>
                <option value="callout">Globo de Nota (Callout)</option>
              </optgroup>
            </select>
          </div>

          {/* Fill Color */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-slate-500 text-[11px] block mb-1.5">Color de Relleno</label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="color"
                value={shapeData.fillColor === 'transparent' ? '#FFFFFF' : shapeData.fillColor || '#F8FAFC'}
                onChange={(e) => onUpdateNodeData(node.id, { fillColor: e.target.value })}
                className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={shapeData.fillColor || '#F8FAFC'}
                onChange={(e) => onUpdateNodeData(node.id, { fillColor: e.target.value })}
                className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs uppercase"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                '#FEF08A', // Post-it Amarillo
                '#BAE6FD', // Post-it Azul
                '#BBF7D0', // Post-it Verde
                '#FBCFE8', // Post-it Rosa
                '#FFFFFF',
                '#F8FAFC',
                '#EFF6FF',
                '#ECFDF5',
                '#FEE2E2',
                '#F3E8FF',
                'transparent',
              ].map((col) => (
                <button
                  key={col}
                  onClick={() => {
                    const patch: any = { fillColor: col };
                    if (col === '#FEF08A') {
                      patch.strokeColor = '#CA8A04';
                      patch.textColor = '#854D0E';
                    } else if (col === '#BAE6FD') {
                      patch.strokeColor = '#0284C7';
                      patch.textColor = '#0369A1';
                    } else if (col === '#BBF7D0') {
                      patch.strokeColor = '#16A34A';
                      patch.textColor = '#15803D';
                    } else if (col === '#FBCFE8') {
                      patch.strokeColor = '#DB2777';
                      patch.textColor = '#9D174D';
                    }
                    onUpdateNodeData(node.id, patch);
                  }}
                  className="w-5 h-5 rounded border border-slate-300 shadow-2xs hover:scale-110 transition-transform"
                  style={{ backgroundColor: col === 'transparent' ? '#FFFFFF' : col }}
                  title={col}
                />
              ))}
            </div>
          </div>

          {/* Stroke / Border */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <label className="text-slate-500 text-[11px] block">Color y Estilo de Borde</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={shapeData.strokeColor || '#334155'}
                onChange={(e) => onUpdateNodeData(node.id, { strokeColor: e.target.value })}
                className="w-8 h-8 rounded border border-slate-300 cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={shapeData.strokeColor || '#334155'}
                onChange={(e) => onUpdateNodeData(node.id, { strokeColor: e.target.value })}
                className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-[10px] text-slate-500 block">Grosor: {shapeData.strokeWidth || 2}px</label>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={shapeData.strokeWidth || 2}
                  onChange={(e) => onUpdateNodeData(node.id, { strokeWidth: parseInt(e.target.value) || 2 })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 block">Estilo de Borde</label>
                <select
                  value={shapeData.strokeStyle || 'solid'}
                  onChange={(e) =>
                    onUpdateNodeData(node.id, {
                      strokeStyle: e.target.value as 'solid' | 'dashed' | 'dotted',
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded px-1.5 py-1 text-xs outline-none"
                >
                  <option value="solid">Sólido ───</option>
                  <option value="dashed">Discontinuo - - -</option>
                  <option value="dotted">Punteado · · ·</option>
                </select>
              </div>
            </div>
          </div>

          {/* Layer Stacking Order */}
          {renderLayerOrderSection(node.id)}

          <div className="border-t border-slate-100 pt-3 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Single Image Node Selected
  if (selectedNodes.length === 1 && selectedNodes[0].type === 'image') {
    const node = selectedNodes[0];
    const imgData = (node.data as unknown as ImageNodeData) || {
      src: '',
      name: 'Imagen',
      caption: '',
      width: 240,
      height: 160,
      opacity: 1,
      fit: 'contain',
      borderWidth: 0,
      borderColor: '#CBD5E1',
      borderRadius: 4,
      rotation: 0,
      showCaption: true,
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ImageIcon size={14} className="text-blue-600" />
            Propiedades de Imagen
          </h3>
          <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase">
            IMAGEN
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Thumbnail preview */}
          <div className="w-full h-28 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center overflow-hidden p-2">
            {imgData.src ? (
              <img
                src={imgData.src}
                alt={imgData.name || 'Preview'}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-slate-400">Sin imagen</span>
            )}
          </div>

          {/* Caption / Title */}
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Título / Leyenda</label>
            <input
              type="text"
              value={imgData.caption || ''}
              onChange={(e) => onUpdateNodeData(node.id, { caption: e.target.value })}
              placeholder="Ej. Diagrama P&ID Área 3100"
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500"
            />
            <label className="flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={imgData.showCaption !== false}
                onChange={(e) => onUpdateNodeData(node.id, { showCaption: e.target.checked })}
                className="rounded text-blue-600"
              />
              <span>Mostrar texto debajo de la imagen</span>
            </label>
          </div>

          {/* Fit mode */}
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Ajuste de Imagen</label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'contain', label: 'Contener' },
                { id: 'cover', label: 'Cubrir' },
                { id: 'fill', label: 'Estirar' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => onUpdateNodeData(node.id, { fit: f.id })}
                  className={`py-1 text-[11px] rounded border font-medium ${
                    (imgData.fit || 'contain') === f.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Opacity slider */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-500 mb-1">
              <span>Opacidad</span>
              <span>{Math.round((imgData.opacity ?? 1) * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={imgData.opacity ?? 1}
              onChange={(e) => onUpdateNodeData(node.id, { opacity: parseFloat(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          {/* Border & Rounded corners */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <label className="font-semibold text-slate-700 block">Borde y Esquinas</label>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Color del Borde</span>
              <input
                type="color"
                value={imgData.borderColor || '#CBD5E1'}
                onChange={(e) => onUpdateNodeData(node.id, { borderColor: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Grosor del Borde</span>
                <span>{imgData.borderWidth ?? 0}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="8"
                step="1"
                value={imgData.borderWidth ?? 0}
                onChange={(e) => onUpdateNodeData(node.id, { borderWidth: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Redondeo de Esquinas</span>
                <span>{imgData.borderRadius ?? 4}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={imgData.borderRadius ?? 4}
                onChange={(e) => onUpdateNodeData(node.id, { borderRadius: parseInt(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          {/* Rotation */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex justify-between items-center">
              <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                <RotateCw size={13} className="text-blue-600" /> Rotación
              </label>
              <span className="text-slate-500 text-[11px] font-mono">{imgData.rotation || 0}°</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="360"
                step="15"
                value={imgData.rotation || 0}
                onChange={(e) => onUpdateNodeData(node.id, { rotation: parseInt(e.target.value) || 0 })}
                className="flex-1 accent-blue-600"
              />
              <button
                onClick={() => onUpdateNodeData(node.id, { rotation: ((imgData.rotation || 0) + 90) % 360 })}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded border border-slate-300 text-slate-700"
                title="Girar 90°"
              >
                +90°
              </button>
            </div>
          </div>

          {/* Layer Stacking Order */}
          {renderLayerOrderSection(node.id)}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Single Table / Cajetín Node Selected
  if (selectedNodes.length === 1 && selectedNodes[0].type === 'table') {
    const node = selectedNodes[0];
    const tblData = (node.data as unknown as TableNodeData) || {
      title: 'Cajetín Metalúrgico',
      rows: 3,
      cols: 2,
      data: {},
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <TableIcon size={14} className="text-blue-600" />
            Propiedades del Cajetín
          </h3>
          <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase">
            {tblData.rows}×{tblData.cols}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Title */}
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Título del Cajetín</label>
            <input
              type="text"
              value={tblData.title || ''}
              onChange={(e) => onUpdateNodeData(node.id, { title: e.target.value })}
              placeholder="Ej. Balance Molienda SAG"
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          {/* Button to open the full Excel formula editor modal */}
          <div>
            <button
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent('metalflow:open-table-editor', {
                    detail: { nodeId: node.id },
                  })
                );
              }}
              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Calculator size={14} />
              <span>Abrir Editor de Fórmulas tipo Excel</span>
            </button>
          </div>

          {/* Grid Dimensions & Row/Col controls */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <label className="font-semibold text-slate-700 block">Estructura de Filas y Columnas</label>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 p-2 rounded border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">Filas</span>
                  <span className="font-bold text-slate-800 text-sm">{tblData.rows}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => onUpdateNodeData(node.id, { rows: Math.min(16, tblData.rows + 1) })}
                    className="w-6 h-6 rounded bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-300 flex items-center justify-center font-bold cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    onClick={() => onUpdateNodeData(node.id, { rows: Math.max(1, tblData.rows - 1) })}
                    className="w-6 h-6 rounded bg-white hover:bg-red-50 hover:text-red-600 border border-slate-300 flex items-center justify-center font-bold cursor-pointer"
                  >
                    -
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">Columnas</span>
                  <span className="font-bold text-slate-800 text-sm">{tblData.cols}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      const nextCols = Math.min(8, tblData.cols + 1);
                      onUpdateNodeData(node.id, { cols: nextCols, colWidths: undefined });
                    }}
                    className="w-6 h-6 rounded bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-300 flex items-center justify-center font-bold cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    onClick={() => {
                      const nextCols = Math.max(1, tblData.cols - 1);
                      onUpdateNodeData(node.id, { cols: nextCols, colWidths: undefined });
                    }}
                    className="w-6 h-6 rounded bg-white hover:bg-red-50 hover:text-red-600 border border-slate-300 flex items-center justify-center font-bold cursor-pointer"
                  >
                    -
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Font Size, Cajetín Size & Column Widths Controls */}
          <div className="space-y-2.5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 text-[11px]">
                Tamaño de Letra, Cajetín y Columnas
              </label>
              <button
                type="button"
                onClick={() => {
                  const fit = computeAutoFitTableMetrics(tblData);
                  onUpdateNodeData(node.id, fit);
                }}
                className="text-[10px] font-bold text-cyan-700 hover:text-cyan-900 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                title="Ajustar automáticamente el ancho del cajetín y columnas al texto"
              >
                Auto-ajustar
              </button>
            </div>

            {/* Font Size Slider + Stepper */}
            <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 font-medium">Tamaño de Letra</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNodeData(node.id, {
                        fontSize: Math.max(6, (tblData.fontSize || 10) - 1),
                      })
                    }
                    className="w-5 h-5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-blue-50 font-bold flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono font-bold text-slate-900 w-9 text-center">
                    {tblData.fontSize || 10}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNodeData(node.id, {
                        fontSize: Math.min(20, (tblData.fontSize || 10) + 1),
                      })
                    }
                    className="w-5 h-5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-blue-50 font-bold flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={6}
                max={20}
                step={1}
                value={tblData.fontSize || 10}
                onChange={(e) => onUpdateNodeData(node.id, { fontSize: Number(e.target.value) })}
                className="w-full accent-blue-600 h-1.5 cursor-pointer"
              />
            </div>

            {/* Cajetín Width & Height (px) */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <label className="text-[10px] text-slate-500 block mb-0.5">Ancho Cajetín (px)</label>
                <input
                  type="number"
                  min={90}
                  max={650}
                  step={5}
                  value={Math.round(tblData.width || 215)}
                  onChange={(e) =>
                    onUpdateNodeData(node.id, {
                      width: Math.max(90, Math.min(650, Number(e.target.value) || 215)),
                    })
                  }
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-xs font-mono font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <label className="text-[10px] text-slate-500 block mb-0.5">Alto Cajetín (px)</label>
                <input
                  type="number"
                  min={42}
                  max={600}
                  step={5}
                  value={Math.round(tblData.height || 24 + (tblData.rows || 3) * 21)}
                  onChange={(e) =>
                    onUpdateNodeData(node.id, {
                      height: Math.max(42, Math.min(600, Number(e.target.value) || 100)),
                    })
                  }
                  className="w-full px-2 py-1 bg-white border border-slate-300 rounded text-xs font-mono font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Column Widths (%) Sliders */}
            {tblData.cols > 1 && (() => {
              const numCols = tblData.cols;
              const currentWidths: number[] =
                tblData.colWidths && tblData.colWidths.length === numCols
                  ? tblData.colWidths
                  : numCols === 2
                  ? [56, 44]
                  : Array.from({ length: numCols }, () => Math.round(100 / numCols));

              const handleColWidthChange = (colIdx: number, nextPct: number) => {
                const clamped = Math.max(15, Math.min(85, nextPct));
                const next = [...currentWidths];
                const neighborIdx = colIdx < numCols - 1 ? colIdx + 1 : colIdx - 1;
                const pairSum = next[colIdx] + next[neighborIdx];
                const finalLeft = Math.max(15, Math.min(pairSum - 15, clamped));
                next[colIdx] = Math.round(finalLeft);
                next[neighborIdx] = Math.max(15, Math.round(pairSum - finalLeft));
                onUpdateNodeData(node.id, { colWidths: next });
              };

              return (
                <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-600">
                      Ancho de Columnas (%)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const eq = Array.from({ length: numCols }, () => Math.floor(100 / numCols));
                        eq[eq.length - 1] += 100 - eq.reduce((a, b) => a + b, 0);
                        onUpdateNodeData(node.id, { colWidths: eq });
                      }}
                      className="text-[10px] text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                      Igualar
                    </button>
                  </div>
                  {currentWidths.map((pct, cIdx) => {
                    const colLetter = String.fromCharCode(65 + cIdx);
                    const pxApprox = Math.round(((tblData.width || 215) * pct) / 100);
                    return (
                      <div key={cIdx} className="space-y-0.5">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-slate-700">Columna {colLetter}</span>
                          <span className="font-mono text-slate-500">
                            {pct}% (~{pxApprox}px)
                          </span>
                        </div>
                        <input
                          type="range"
                          min={15}
                          max={85}
                          step={1}
                          value={pct}
                          onChange={(e) => handleColWidthChange(cIdx, Number(e.target.value))}
                          className="w-full accent-cyan-600 h-1 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                  <p className="text-[9px] text-slate-400">
                    Tip: también puedes arrastrar el borde vertical entre columnas directo sobre el cajetín.
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Header Color */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-600 font-semibold">Color de Cabecera</span>
              <input
                type="color"
                value={tblData.headerBg || '#1E40AF'}
                onChange={(e) => onUpdateNodeData(node.id, { headerBg: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {['#1E40AF', '#059669', '#374151', '#D97706', '#7C3AED', '#DC2626'].map((color) => (
                <button
                  key={color}
                  onClick={() => onUpdateNodeData(node.id, { headerBg: color })}
                  style={{ backgroundColor: color }}
                  className="w-5 h-5 rounded border border-slate-300 hover:scale-110 transition-transform"
                />
              ))}
            </div>
          </div>

          {/* Formula guide */}
          <div className="bg-blue-50 border border-blue-200 rounded p-2.5 text-[11px] text-blue-900 space-y-1">
            <span className="font-bold block flex items-center gap-1">
              <Calculator size={12} /> Fórmulas Tipo Excel Soportadas:
            </span>
            <ul className="list-disc pl-3.5 space-y-0.5 text-[10px] text-blue-800">
              <li><code className="bg-white px-1 rounded">=A1/B1</code> (División)</li>
              <li><code className="bg-white px-1 rounded">=A1*B1</code> (Multiplicación)</li>
              <li><code className="bg-white px-1 rounded">=SUM(A1:A4)</code> (Suma de rango)</li>
              <li><code className="bg-white px-1 rounded">=ROUND(A1/B1, 2)</code> (Redondear)</li>
            </ul>
          </div>

          {/* Link Cajetín Live to Mass / Water / Reagents / Electrical Balance */}
          {solvedBalance && balanceState && (
            <div className="space-y-2.5 border-t border-slate-100 pt-3 bg-cyan-50/50 -mx-4 px-4 py-3 border-b border-cyan-100">
              <div className="flex items-center justify-between">
                <label className="font-bold text-cyan-950 text-[11px] flex items-center gap-1.5">
                  <TableIcon size={13} className="text-cyan-700" />
                  <span>Vincular Variables del Balance</span>
                </label>
                {tblData.linkedStreamId && (
                  <span className="text-[9px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded-full">
                    EN VIVO
                  </span>
                )}
              </div>

              <div>
                <span className="text-[10px] text-slate-600 block mb-1">Tipo de Balance</span>
                <select
                  value={tblData.linkedBalanceMode || ''}
                  onChange={(e) => {
                    const mode = e.target.value as '' | 'mass' | 'water' | 'reagents' | 'electrical';
                    if (!mode) {
                      onUpdateNodeData(node.id, {
                        linkedBalanceMode: undefined,
                        linkedStreamId: undefined,
                        linkedVariables: undefined,
                        customCellMode: false,
                      });
                      return;
                    }
                    const defaultVars =
                      mode === 'water'
                        ? ['waterFlow', 'waterDay', 'solidsPct']
                        : mode === 'reagents'
                        ? ['dosageGt', 'kgPerHour', 'kgPerDay']
                        : mode === 'electrical'
                        ? ['installedKw', 'operatingKw', 'kwhPerDay']
                        : ['tms', 'solidsPct', 'waterFlow', 'slurryMass', 'slurryDensity'];

                    const firstId =
                      mode === 'reagents'
                        ? solvedBalance.reagentLines[0]?.edgeId
                        : mode === 'electrical'
                        ? solvedBalance.electricalItems[0]?.nodeId
                        : solvedBalance.streams[0]?.edgeId;

                    if (firstId) {
                      const built = buildLinkedCajetinData(solvedBalance, balanceState, mode, firstId, defaultVars);
                      if (built) {
                        const fit = computeAutoFitTableMetrics({ ...built, fontSize: tblData.fontSize || 10 });
                        onUpdateNodeData(node.id, {
                          linkedBalanceMode: mode,
                          linkedStreamId: firstId,
                          linkedVariables: defaultVars,
                          customCellMode: false,
                          ...built,
                          width: fit.width,
                          height: fit.height,
                          colWidths: fit.colWidths,
                          headerBg:
                            mode === 'water'
                              ? '#0284C7'
                              : mode === 'reagents'
                              ? '#7C3AED'
                              : mode === 'electrical'
                              ? '#D97706'
                              : '#1E40AF',
                        });
                        return;
                      }
                    }
                    onUpdateNodeData(node.id, {
                      linkedBalanceMode: mode,
                      linkedVariables: defaultVars,
                    });
                  }}
                  className="w-full bg-white border border-cyan-300 rounded px-2 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                >
                  <option value="">Manual (Celdas libres)</option>
                  <option value="mass">Balance de Masa y Pulpa</option>
                  <option value="water">Balance de Agua</option>
                  <option value="reagents">Balance de Reactivos</option>
                  <option value="electrical">Balance Eléctrico (kW)</option>
                </select>
              </div>

              {tblData.linkedBalanceMode && (() => {
                const mode = tblData.linkedBalanceMode;
                const options =
                  mode === 'reagents'
                    ? solvedBalance.reagentLines.map((r) => ({
                        id: r.edgeId,
                        label: `${r.reagentName} → ${r.targetTag}`,
                      }))
                    : mode === 'electrical'
                    ? solvedBalance.electricalItems.map((e) => ({
                        id: e.nodeId,
                        label: `${e.tag} · ${e.name}`,
                      }))
                    : solvedBalance.streams.map((s) => ({
                        id: s.edgeId,
                        label: `${s.code}: ${s.label}`,
                      }));

                const currentVars = tblData.linkedVariables || [];
                const availableVars = BALANCE_CAJETIN_VARIABLES[mode];

                const applyLink = (nextTargetId: string, nextVars: string[]) => {
                  const built = buildLinkedCajetinData(
                    solvedBalance,
                    balanceState,
                    mode,
                    nextTargetId,
                    nextVars
                  );
                  if (built) {
                    const fit = computeAutoFitTableMetrics({ ...built, fontSize: tblData.fontSize || 10 });
                    onUpdateNodeData(node.id, {
                      linkedStreamId: nextTargetId,
                      linkedVariables: nextVars,
                      customCellMode: false,
                      ...built,
                      width: Math.max(tblData.width || fit.width, fit.width),
                      height: fit.height,
                      colWidths: tblData.colWidths && tblData.colWidths.length === built.cols ? tblData.colWidths : fit.colWidths,
                    });
                  } else {
                    onUpdateNodeData(node.id, {
                      linkedStreamId: nextTargetId,
                      linkedVariables: nextVars,
                    });
                  }
                };

                return (
                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-slate-600 block mb-1">
                        {mode === 'electrical'
                          ? 'Equipo a mostrar'
                          : mode === 'reagents'
                          ? 'Adición de Reactivo'
                          : 'Corriente del Flowsheet'}
                      </span>
                      <select
                        value={tblData.linkedStreamId || ''}
                        onChange={(e) => applyLink(e.target.value, currentVars)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                      >
                        <option value="">-- Seleccionar --</option>
                        {options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-600 font-semibold block mb-1">
                        Variables a mostrar en este cajetín:
                      </span>
                      <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto bg-white p-2 rounded border border-cyan-200">
                        {availableVars.map((v) => {
                          const checked = currentVars.includes(v.id);
                          return (
                            <label
                              key={v.id}
                              className="flex items-center justify-between text-[11px] text-slate-700 hover:bg-slate-50 px-1 py-0.5 rounded cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    const nextVars = checked
                                      ? currentVars.filter((x) => x !== v.id)
                                      : [...currentVars, v.id];
                                    if (nextVars.length === 0) return;
                                    applyLink(tblData.linkedStreamId || options[0]?.id || '', nextVars);
                                  }}
                                  className="accent-blue-600 rounded"
                                />
                                <span className="font-medium">{v.label}</span>
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">{v.unit}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Layer Assignment & Z-Order */}
          {renderLayerOrderSection(node.id)}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Single TitleBlock Node Selected (Rótulo de Ingeniería / Cuadro del Flowsheet)
  if (selectedNodes.length === 1 && selectedNodes[0].type === 'titleblock') {
    const node = selectedNodes[0];
    const tbData = (node.data as unknown as TitleBlockNodeData) || {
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

    const handleAddCustomField = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTbFieldLabel.trim()) return;
      const currentFields = tbData.customFields || [];
      const newField: TitleBlockField = {
        id: `field_${Date.now()}`,
        label: newTbFieldLabel.trim(),
        value: newTbFieldValue.trim() || '—',
        span: 1,
      };
      onUpdateNodeData(node.id, { customFields: [...currentFields, newField] });
      setNewTbFieldLabel('');
      setNewTbFieldValue('');
      setIsAddingTbField(false);
    };

    const handleUpdateCustomField = (fieldId: string, updates: Partial<TitleBlockField>) => {
      const currentFields = tbData.customFields || [];
      const updated = currentFields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f));
      onUpdateNodeData(node.id, { customFields: updated });
    };

    const handleDeleteCustomField = (fieldId: string) => {
      const currentFields = tbData.customFields || [];
      const updated = currentFields.filter((f) => f.id !== fieldId);
      onUpdateNodeData(node.id, { customFields: updated });
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Building2 size={14} className="text-blue-400" />
            Rótulo de Ingeniería
          </h3>
          <span className="text-[10px] font-mono bg-blue-600 text-white px-1.5 py-0.5 rounded font-bold">
            {tbData.drawingNumber || 'DWG'}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Plant & Company Title */}
          <div className="space-y-2">
            <div>
              <label className="text-slate-500 text-[11px] block mb-1">Título de Planta / Empresa</label>
              <input
                type="text"
                value={tbData.plantTitle || ''}
                onChange={(e) => onUpdateNodeData(node.id, { plantTitle: e.target.value })}
                placeholder="Ej. PLANTA CONCENTRADORA MINERA"
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-bold text-slate-900 outline-none focus:border-blue-500 uppercase"
              />
            </div>

            <div>
              <input
                type="text"
                value={tbData.projectNameLabel ?? 'Nombre del Proyecto'}
                onChange={(e) => onUpdateNodeData(node.id, { projectNameLabel: e.target.value })}
                placeholder="Título (ej. Nombre del Proyecto)"
                className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-1 transition-colors cursor-text"
                title="Haz clic para modificar el título de este campo"
              />
              <input
                type="text"
                value={tbData.projectName || ''}
                onChange={(e) => onUpdateNodeData(node.id, { projectName: e.target.value })}
                placeholder="Ej. Flowsheet Molienda y Clasificación"
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-semibold text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Technical Drawing Details */}
          <div className="border-t border-slate-100 pt-3 space-y-2.5">
            <div>
              <span className="text-[11px] font-bold text-slate-700 block uppercase tracking-wider">
                Datos Técnicos del Plano
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Edita los títulos subrayados y sus valores
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  type="text"
                  value={tbData.drawingTypeLabel ?? 'Tipo de Plano'}
                  onChange={(e) => onUpdateNodeData(node.id, { drawingTypeLabel: e.target.value })}
                  placeholder="Tipo de Plano"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.drawingType || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { drawingType: e.target.value })}
                  placeholder="FLOWSHEET PFD"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={tbData.scaleLabel ?? 'Escala'}
                  onChange={(e) => onUpdateNodeData(node.id, { scaleLabel: e.target.value })}
                  placeholder="Escala"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.scale || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { scale: e.target.value })}
                  placeholder="S/E (ESQUEMÁTICO)"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <input
                  type="text"
                  value={tbData.drawingNumberLabel ?? 'N° Plano'}
                  onChange={(e) => onUpdateNodeData(node.id, { drawingNumberLabel: e.target.value })}
                  placeholder="N° Plano"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.drawingNumber || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { drawingNumber: e.target.value })}
                  placeholder="DWG-MET-001"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs font-bold outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={tbData.revisionLabel ?? 'Revisión'}
                  onChange={(e) => onUpdateNodeData(node.id, { revisionLabel: e.target.value })}
                  placeholder="Revisión"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.revision || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { revision: e.target.value })}
                  placeholder="Rev B"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs font-bold text-blue-600 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={tbData.dateLabel ?? 'Fecha'}
                  onChange={(e) => onUpdateNodeData(node.id, { dateLabel: e.target.value })}
                  placeholder="Fecha"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.date || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { date: e.target.value })}
                  placeholder="26/11/2026"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 font-mono text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  type="text"
                  value={tbData.designedByLabel ?? 'Diseñado por'}
                  onChange={(e) => onUpdateNodeData(node.id, { designedByLabel: e.target.value })}
                  placeholder="Diseñado por"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.designedBy || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { designedBy: e.target.value })}
                  placeholder="Ing. Metalurgista"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={tbData.approvedByLabel ?? 'Aprobado por'}
                  onChange={(e) => onUpdateNodeData(node.id, { approvedByLabel: e.target.value })}
                  placeholder="Aprobado por"
                  className="text-slate-500 hover:text-slate-800 text-[10px] font-semibold bg-transparent border-b border-dashed border-slate-300 hover:border-blue-400 focus:border-blue-600 outline-none w-full mb-0.5 transition-colors cursor-text truncate"
                  title="Haz clic para modificar el título de este campo"
                />
                <input
                  type="text"
                  value={tbData.approvedBy || ''}
                  onChange={(e) => onUpdateNodeData(node.id, { approvedBy: e.target.value })}
                  placeholder="Superintendencia"
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Table of Custom Fields */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 block">Campos Adicionales ({tbData.customFields?.length || 0})</label>
              <button
                onClick={() => setIsAddingTbField(!isAddingTbField)}
                className="text-blue-600 hover:text-blue-700 text-[11px] font-semibold flex items-center gap-1"
              >
                <Plus size={11} />
                <span>{isAddingTbField ? 'Cancelar' : '+ Agregar Campo'}</span>
              </button>
            </div>

            {/* Form to add custom field */}
            {isAddingTbField && (
              <form onSubmit={handleAddCustomField} className="bg-blue-50/70 border border-blue-200 rounded p-2 space-y-2">
                <span className="text-[10px] font-bold text-blue-900 block">Nuevo Campo del Rótulo</span>
                <input
                  type="text"
                  placeholder="Nombre de Campo (ej. Área, Cliente, Contratista)"
                  value={newTbFieldLabel}
                  onChange={(e) => setNewTbFieldLabel(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white outline-none"
                  autoFocus
                />
                <input
                  type="text"
                  placeholder="Valor (ej. Área 3100, Minera Los Andes)"
                  value={newTbFieldValue}
                  onChange={(e) => setNewTbFieldValue(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded transition-colors"
                >
                  Guardar Campo
                </button>
              </form>
            )}

            {/* Table of custom fields */}
            {tbData.customFields && tbData.customFields.length > 0 ? (
              <div className="bg-slate-50 p-1.5 rounded border border-slate-200 divide-y divide-slate-100 space-y-1">
                {tbData.customFields.map((field) => (
                  <div key={field.id} className="flex items-center justify-between py-1 text-[11px] gap-1">
                    <input
                      type="text"
                      defaultValue={field.label}
                      onBlur={(e) => handleUpdateCustomField(field.id, { label: e.target.value })}
                      className="w-1/2 px-1 py-0.5 border border-transparent hover:border-slate-300 focus:border-blue-500 rounded text-slate-700 font-medium text-[11px] bg-transparent focus:bg-white outline-none truncate"
                      title="Haz clic para editar el nombre del campo"
                    />
                    <input
                      type="text"
                      defaultValue={field.value}
                      onBlur={(e) => handleUpdateCustomField(field.id, { value: e.target.value })}
                      className="w-24 px-1.5 py-0.5 border border-slate-200 rounded text-[11px] font-semibold text-slate-800 text-right bg-white outline-none focus:border-blue-500"
                      title="Haz clic para editar el valor del campo"
                    />
                    <button
                      onClick={() => handleDeleteCustomField(field.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                      title="Eliminar este campo"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              !isAddingTbField && (
                <p className="text-[10px] text-slate-400 italic text-center py-1">
                  Sin campos adicionales. Pulsa "+ Agregar Campo" para añadir más datos.
                </p>
              )
            )}
          </div>

          {/* Header Color & Styling */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <label className="font-semibold text-slate-700 block">Estilo del Rótulo</label>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Color de Encabezado</span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: '#0F172A', label: 'Navy' },
                  { id: '#1E3A8A', label: 'Azul' },
                  { id: '#1E293B', label: 'Gris' },
                  { id: '#047857', label: 'Verde' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onUpdateNodeData(node.id, { headerBg: c.id })}
                    style={{ backgroundColor: c.id }}
                    className={`w-5 h-5 rounded border ${
                      (tbData.headerBg || '#0F172A') === c.id ? 'ring-2 ring-blue-500 scale-110' : 'border-slate-300'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Layer Stacking Order */}
          {renderLayerOrderSection(node.id)}

          {/* Actions */}
          <div className="pt-3 border-t border-slate-100 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5b. Stage Section Frame Selected (Hoja / Etapa de Proceso)
  if (selectedNodes.length === 1 && selectedNodes[0].type === 'stage') {
    const node = selectedNodes[0];
    const stData = (node.data as unknown as StageSectionNodeData) || {
      stageCode: 'ÁREA 1000',
      title: 'ETAPA DE PROCESO',
      accentColor: '#1E40AF',
      width: 920,
      height: 660,
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Layers size={14} className="text-blue-400" />
            Etapa / Hoja de Proceso
          </h3>
          <span className="text-[10px] font-mono bg-blue-600 px-1.5 py-0.5 rounded font-bold">
            {stData.stageCode}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Código de Área</label>
            <input
              type="text"
              value={stData.stageCode || ''}
              onChange={(e) => onUpdateNodeData(node.id, { stageCode: e.target.value })}
              placeholder="Ej. ÁREA 2000"
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-bold text-slate-900 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Nombre de la Etapa</label>
            <input
              type="text"
              value={stData.title || ''}
              onChange={(e) => onUpdateNodeData(node.id, { title: e.target.value })}
              placeholder="Ej. MOLIENDA Y CLASIFICACIÓN"
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-bold text-slate-900 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Subtítulo / Descripción</label>
            <input
              type="text"
              value={stData.subtitle || ''}
              onChange={(e) => onUpdateNodeData(node.id, { subtitle: e.target.value })}
              placeholder="Ej. Etapa Húmeda / Circuito Cerrado"
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-700 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-slate-500 text-[11px] block mb-1.5">Color del Marco Punteado</label>
            <div className="flex flex-wrap gap-1.5">
              {['#1E40AF', '#0891B2', '#059669', '#D97706', '#7C3AED', '#DC2626', '#334155'].map((c) => (
                <button
                  key={c}
                  onClick={() => onUpdateNodeData(node.id, { accentColor: c })}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded border cursor-pointer ${
                    stData.accentColor === c ? 'ring-2 ring-slate-900 scale-110' : 'border-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              onClick={onDeleteSelected}
              className="w-full bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200 cursor-pointer"
            >
              <Trash2 size={13} /> Eliminar Marco de Etapa
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 6. Single Equipment Node Selected
  if (selectedNodes.length === 1) {
    const node = selectedNodes[0];
    const nodeData = node.data as unknown as EquipmentNodeData;

    const handleAddSpec = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newSpecKey.trim() || !newSpecVal.trim()) return;
      const updatedSpecs = { ...(nodeData.specs || {}), [newSpecKey.trim()]: newSpecVal.trim() };
      onUpdateNodeData(node.id, { specs: updatedSpecs });
      setNewSpecKey('');
      setNewSpecVal('');
      setIsAddingSpec(false);
    };

    const handleDeleteSpec = (keyToDelete: string) => {
      const updatedSpecs = { ...(nodeData.specs || {}) };
      delete updatedSpecs[keyToDelete];
      onUpdateNodeData(node.id, { specs: updatedSpecs });
    };

    const handleUpdateSpec = (key: string, newVal: string) => {
      const updatedSpecs = { ...(nodeData.specs || {}), [key]: newVal };
      onUpdateNodeData(node.id, { specs: updatedSpecs });
    };

    const handleRenameSpecKey = (oldKey: string, newKey: string) => {
      if (!newKey.trim() || newKey === oldKey || !nodeData.specs) return;
      const updatedSpecs: Record<string, string> = {};
      for (const [k, v] of Object.entries(nodeData.specs)) {
        if (k === oldKey) {
          updatedSpecs[newKey.trim()] = v;
        } else {
          updatedSpecs[k] = v;
        }
      }
      onUpdateNodeData(node.id, { specs: updatedSpecs });
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders size={14} className="text-blue-600" />
            Propiedades del Equipo
          </h3>
          <span className="text-[10px] font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">
            {nodeData.tag || 'EQUIPO'}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* General info */}
          <div className="space-y-2">
            <div>
              <label className="text-slate-500 text-[11px] block mb-1">Tag / Código del Equipo</label>
              <input
                type="text"
                value={nodeData.tag || ''}
                onChange={(e) => onUpdateNodeData(node.id, { tag: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono font-semibold text-blue-900 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-500 text-[11px] block mb-1">Nombre Técnico</label>
              <input
                type="text"
                value={nodeData.name || ''}
                onChange={(e) => onUpdateNodeData(node.id, { name: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500"
              />
            </div>

            {nodeData.description && (
              <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-100">
                {nodeData.description}
              </p>
            )}
          </div>

          {/* Orientation & Mirror (Flip) */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <label className="font-semibold text-slate-700 block">Orientación y Espejo</label>
            <div className="flex gap-2">
              <button
                onClick={() => onUpdateNodeData(node.id, { flipX: !nodeData.flipX })}
                className={`flex-1 py-1.5 px-2.5 rounded border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  nodeData.flipX
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                title="Invertir horizontalmente el equipo (Mirror izquierda / derecha)"
              >
                <FlipHorizontal size={13} />
                <span>Mirror Horizontal</span>
              </button>
              <button
                onClick={() => onUpdateNodeData(node.id, { rotation: ((nodeData.rotation || 0) + 90) % 360 })}
                className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200 text-[11px] font-semibold flex items-center gap-1"
                title="Girar 90 grados"
              >
                <RotateCw size={12} />
                <span>+90°</span>
              </button>
            </div>
          </div>

          {/* Stretchable Conveyor / Feeder Length Controls */}
          {(() => {
            const eqDef = EQUIPMENT_CATALOG.find((e) => e.id === nodeData.equipmentId);
            if (!eqDef?.stretchable) return null;
            const curW = nodeData.specs?.width ? parseInt(nodeData.specs.width, 10) : eqDef.defaultWidth;
            const curH = nodeData.specs?.height ? parseInt(nodeData.specs.height, 10) : eqDef.defaultHeight;
            const setWidth = (nextW: number) => {
              const clamped = Math.max(100, Math.min(1200, Math.round(nextW)));
              onUpdateNodeData(node.id, {
                specs: { ...(nodeData.specs || {}), width: String(clamped), height: String(curH) },
              });
            };
            return (
              <div className="border-t border-slate-100 pt-3 space-y-2 bg-blue-50/50 -mx-4 px-4 py-2.5 border-b border-blue-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-blue-900 text-[11px]">
                    Longitud / Estirar Faja
                  </label>
                  <span className="font-mono text-[11px] font-bold text-blue-700">{curW} px</span>
                </div>
                <input
                  type="range"
                  min="110"
                  max="900"
                  step="10"
                  value={curW}
                  onChange={(e) => setWidth(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-600"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWidth(curW - 50)}
                    className="py-1 px-2 bg-white hover:bg-slate-100 border border-slate-300 rounded text-[11px] font-semibold text-slate-700 cursor-pointer"
                  >
                    − Acortar
                  </button>
                  <button
                    type="button"
                    onClick={() => setWidth(curW + 80)}
                    className="py-1 px-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold cursor-pointer"
                  >
                    + Extender
                  </button>
                  <button
                    type="button"
                    onClick={() => setWidth(curW + 180)}
                    className="py-1 px-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[11px] font-bold cursor-pointer"
                  >
                    ++ Larga
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Typography & Label settings */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 flex items-center gap-1">
                <Type size={13} className="text-slate-500" /> Etiqueta en Diagrama
              </label>
              <button
                onClick={() => onUpdateNodeData(node.id, { labelBold: !nodeData.labelBold })}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                  nodeData.labelBold ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                B
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-500">Posición</label>
                <select
                  value={nodeData.labelPosition || 'top'}
                  onChange={(e) =>
                    onUpdateNodeData(node.id, {
                      labelPosition: e.target.value as any,
                      labelOffsetX: undefined,
                      labelOffsetY: undefined,
                    })
                  }
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 outline-none text-xs"
                >
                  <option value="top">Arriba</option>
                  <option value="bottom">Abajo</option>
                  <option value="left">Izquierda</option>
                  <option value="right">Derecha</option>
                  <option value="center">Centro</option>
                  <option value="hidden">Ocultar Nombre</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-500">Tamaño (px)</label>
                <input
                  type="number"
                  min="8"
                  max="24"
                  value={nodeData.labelFontSize || 12}
                  onChange={(e) => onUpdateNodeData(node.id, { labelFontSize: parseInt(e.target.value) || 12 })}
                  className="w-full bg-white border border-slate-300 rounded px-2 py-1 outline-none text-xs"
                />
              </div>
            </div>

            {/* Quick reset label position */}
            <button
              onClick={() => onUpdateNodeData(node.id, { labelOffsetX: undefined, labelOffsetY: undefined })}
              className="text-[10px] text-blue-600 hover:text-blue-800 underline block"
            >
              Restablecer posición de etiqueta al origen
            </button>
          </div>

          {/* Appearance Colors & Stroke */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <label className="font-semibold text-slate-700 flex items-center gap-1">
              <Palette size={13} className="text-slate-500" /> Colores y Estilo
            </label>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-500">Color de Relleno</span>
                <input
                  type="color"
                  value={nodeData.fillColor || '#F8FAFC'}
                  onChange={(e) => onUpdateNodeData(node.id, { fillColor: e.target.value })}
                  className="w-5 h-5 rounded cursor-pointer border border-slate-300 p-0"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.slice(0, 9).map((color) => (
                  <button
                    key={color}
                    onClick={() => onUpdateNodeData(node.id, { fillColor: color })}
                    style={{ backgroundColor: color }}
                    className="w-5 h-5 rounded border border-slate-300 hover:scale-110 transition-transform"
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-slate-500">Color del Borde / Líneas</span>
                <input
                  type="color"
                  value={nodeData.strokeColor || '#1E293B'}
                  onChange={(e) => onUpdateNodeData(node.id, { strokeColor: e.target.value })}
                  className="w-5 h-5 rounded cursor-pointer border border-slate-300 p-0"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.slice(9, 18).map((color) => (
                  <button
                    key={color}
                    onClick={() => onUpdateNodeData(node.id, { strokeColor: color })}
                    style={{ backgroundColor: color }}
                    className="w-5 h-5 rounded border border-slate-300 hover:scale-110 transition-transform"
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>Grosor de Línea</span>
                <span>{nodeData.strokeWidth || 2}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.5"
                value={nodeData.strokeWidth || 2}
                onChange={(e) => onUpdateNodeData(node.id, { strokeWidth: parseFloat(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span className="flex items-center gap-1">
                  <RotateCw size={11} /> Rotación ({nodeData.rotation || 0}°)
                </span>
                <span>{nodeData.rotation || 0}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                step="15"
                value={nodeData.rotation || 0}
                onChange={(e) => onUpdateNodeData(node.id, { rotation: parseInt(e.target.value) || 0 })}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          {/* Technical metallurgical specs - FULLY EDITABLE */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 block">Datos Metalúrgicos de Diseño</label>
              <button
                onClick={() => setIsAddingSpec(!isAddingSpec)}
                className="text-[10px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <Plus size={11} />
                <span>{isAddingSpec ? 'Cancelar' : '+ Parámetro'}</span>
              </button>
            </div>

            {/* Form to add new spec */}
            {isAddingSpec && (
              <form onSubmit={handleAddSpec} className="bg-blue-50/60 border border-blue-200 rounded p-2 space-y-2">
                <span className="text-[10px] font-bold text-blue-900 block">Nuevo Parámetro Metalúrgico</span>
                <input
                  type="text"
                  placeholder="Parámetro (ej. D50, Potencia, Ley)"
                  value={newSpecKey}
                  onChange={(e) => setNewSpecKey(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white outline-none"
                  autoFocus
                />
                <input
                  type="text"
                  placeholder="Valor (ej. 180 µm, 28,000 HP, 0.85%)"
                  value={newSpecVal}
                  onChange={(e) => setNewSpecVal(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded transition-colors"
                >
                  Guardar Parámetro
                </button>
              </form>
            )}

            {/* List of existing specs with in-place edit & delete */}
            {nodeData.specs && Object.keys(nodeData.specs).length > 0 ? (
              <div className="bg-slate-50 p-1.5 rounded border border-slate-200 divide-y divide-slate-100 space-y-1">
                {Object.entries(nodeData.specs).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between py-1 text-[11px] gap-1">
                    <input
                      type="text"
                      defaultValue={key}
                      onBlur={(e) => handleRenameSpecKey(key, e.target.value)}
                      className="w-1/2 px-1 py-0.5 border border-transparent hover:border-slate-300 focus:border-blue-500 rounded text-slate-700 font-medium text-[11px] bg-transparent focus:bg-white outline-none truncate"
                      title="Haz clic para editar el nombre del parámetro"
                    />
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => handleUpdateSpec(key, e.target.value)}
                      className="w-24 px-1.5 py-0.5 border border-slate-200 rounded text-[11px] font-semibold text-slate-800 text-right bg-white outline-none focus:border-blue-500"
                      title="Editar valor del parámetro"
                    />
                    <button
                      onClick={() => handleDeleteSpec(key)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                      title="Eliminar este parámetro"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              !isAddingSpec && (
                <p className="text-[10px] text-slate-400 italic text-center py-1">
                  Sin datos metalúrgicos registrados. Pulsa "+ Parámetro" para añadir.
                </p>
              )
            )}
          </div>

          {/* Configurar Dibujo en Paint y Puntos de Agarre */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <button
              onClick={() => {
                const eqDef = EQUIPMENT_CATALOG.find((e) => e.id === nodeData.equipmentId);
                if (onOpenDesigner) onOpenDesigner(eqDef, node.id);
              }}
              className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 py-2 px-3 rounded flex items-center justify-center gap-2 font-semibold border border-emerald-300 transition-colors shadow-sm"
              title="Abre el editor gráfico Paint para modificar las líneas y formas de este equipo"
            >
              <Paintbrush size={14} className="text-emerald-600" />
              <span>Editar Dibujo del Equipo (Paint)</span>
            </button>

            <button
              onClick={() => {
                const eqDef = EQUIPMENT_CATALOG.find((e) => e.id === nodeData.equipmentId);
                const fullEq: EquipmentDefinition = {
                  ...(eqDef || {
                    id: nodeData.equipmentId || node.id,
                    name: nodeData.name || 'Equipo',
                    tagPrefix: 'EQ-',
                    category: 'personalizados',
                    description: '',
                    defaultWidth: nodeData.specs?.width ? parseInt(nodeData.specs.width) : 100,
                    defaultHeight: nodeData.specs?.height ? parseInt(nodeData.specs.height) : 100,
                    ports: nodeData.customPorts || [],
                    svgSymbol: () => null,
                  }),
                  customSvg: nodeData.customSvg || eqDef?.customSvg,
                  ports: nodeData.customPorts || eqDef?.ports || [],
                  defaultWidth: nodeData.specs?.width ? parseInt(nodeData.specs.width) : (eqDef?.defaultWidth ?? 100),
                  defaultHeight: nodeData.specs?.height ? parseInt(nodeData.specs.height) : (eqDef?.defaultHeight ?? 100),
                };
                if (onEditPorts) onEditPorts(fullEq, node.id);
              }}
              className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 px-3 rounded flex items-center justify-center gap-2 font-semibold border border-blue-200 transition-colors"
            >
              <Target size={14} className="text-blue-600" />
              <span>Modificar Puntos de Agarre</span>
            </button>
            <p className="text-[10px] text-slate-400 mt-1 text-center">
              Dibuja formas en Paint y coloca boquillas de conexión
            </p>
          </div>

          {/* Layer Stacking Order */}
          {renderLayerOrderSection(node.id)}

          {/* Actions */}
          <div className="border-t border-slate-100 pt-3 flex gap-2">
            <button
              onClick={onDuplicateSelected}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium"
            >
              <Copy size={13} /> Duplicar
            </button>
            <button
              onClick={onDeleteSelected}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Process Edge / Connection Line Selected
  if (selectedEdges.length === 1) {
    const edge = selectedEdges[0];
    const edgeData = (edge.data as unknown as ProcessEdgeData) || {
      streamType: 'slurry',
      color: '#374151',
      strokeWidth: 2,
      dashStyle: 'solid',
      animated: false,
      comments: [],
    };

    const handleAddComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newComment.trim()) return;

      const comment: LineComment = {
        id: `comm_${Date.now()}`,
        author: 'Metalurgista',
        text: newComment.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const updatedComments = [...(edgeData.comments || []), comment];
      onUpdateEdgeData(edge.id, { comments: updatedComments });
      setNewComment('');
    };

    const handleDeleteComment = (commentId: string) => {
      const updatedComments = (edgeData.comments || []).filter((c) => c.id !== commentId);
      onUpdateEdgeData(edge.id, { comments: updatedComments });
    };

    return (
      <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none overflow-y-auto">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders size={14} className="text-blue-600" />
            Línea de Proceso
          </h3>
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded text-white"
            style={{ backgroundColor: edgeData.color || '#374151' }}
          >
            {STREAM_TYPES[edgeData.streamType]?.label || 'Línea'}
          </span>
        </div>

        <div className="p-4 space-y-4 text-xs">
          {/* Stream Type Preset */}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Tipo de Flujo de Proceso</label>
            <select
              value={edgeData.streamType}
              onChange={(e) => {
                const sType = e.target.value as StreamType;
                const conf = STREAM_TYPES[sType];
                onUpdateEdgeData(edge.id, {
                  streamType: sType,
                  color: conf.color,
                  strokeWidth: conf.strokeWidth,
                });
              }}
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-medium text-slate-800 outline-none focus:border-blue-500 text-xs"
            >
              {Object.values(STREAM_TYPES).map((st) => (
                <option key={st.type} value={st.type}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          {/* Stream Label */}
          <div>
            <label className="text-slate-500 text-[11px] block mb-1">Texto / Etiqueta de la Línea</label>
            <input
              type="text"
              placeholder="Ej. O/F (P80 +/- 400um), Underflow, Feed..."
              value={edgeData.label || ''}
              onChange={(e) => onUpdateEdgeData(edge.id, { label: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          {/* Edge Layer Selector */}
          {layers.length > 0 && (
            <div>
              <label className="text-slate-500 text-[11px] block mb-1 flex items-center gap-1">
                <Layers size={12} className="text-purple-600" />
                <span>Capa de la Línea (Layer)</span>
              </label>
              <select
                value={edgeData.layerId || 'layer_base'}
                onChange={(e) => onUpdateEdgeData(edge.id, { layerId: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              >
                {layers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Connection Ports Selector (Origen y Destino) */}
          {(() => {
            const sourceNode = allNodes.find((n) => n.id === edge.source);
            const targetNode = allNodes.find((n) => n.id === edge.target);

            const getPorts = (node?: Node) => {
              if (!node) return [];
              if (node.type === 'equipment') {
                const eqData = node.data as unknown as EquipmentNodeData;
                const eqDef = EQUIPMENT_CATALOG.find((e) => e.id === eqData.equipmentId);
                return eqData.customPorts || eqDef?.ports || [];
              }
              if (node.type === 'shape') {
                return [
                  { id: 'top', name: 'Superior (Top)', type: 'both' },
                  { id: 'bottom', name: 'Inferior (Bottom)', type: 'both' },
                  { id: 'left', name: 'Izquierda (Left)', type: 'both' },
                  { id: 'right', name: 'Derecha (Right)', type: 'both' },
                ];
              }
              return [];
            };

            const sourcePorts = getPorts(sourceNode);
            const targetPorts = getPorts(targetNode);

            if (sourcePorts.length === 0 && targetPorts.length === 0) return null;

            return (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700 block">Puntos de Conexión</label>
                  <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium">Anclaje Activo</span>
                </div>

                {targetPorts.length > 0 && (
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">
                      Destino en: <strong className="text-slate-700">{((targetNode?.data as any)?.label) || targetNode?.id}</strong>
                    </span>
                    <select
                      value={edge.targetHandle?.replace(/-source$/, '')?.replace(/-target$/, '') || edge.targetHandle || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateEdgeData(edge.id, { targetHandle: val || null });
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-medium"
                    >
                      <option value="">(Automático / Boquilla por defecto)</option>
                      {targetPorts.map((p) => {
                        const baseId = p.id.replace(/-source$/, '').replace(/-target$/, '');
                        return (
                          <option key={baseId} value={baseId}>
                            {p.name} {p.type === 'target' ? '↓ (Entrada)' : p.type === 'source' ? '↑ (Salida)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                {sourcePorts.length > 0 && (
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">
                      Origen desde: <strong className="text-slate-700">{((sourceNode?.data as any)?.label) || sourceNode?.id}</strong>
                    </span>
                    <select
                      value={edge.sourceHandle?.replace(/-source$/, '')?.replace(/-target$/, '') || edge.sourceHandle || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateEdgeData(edge.id, { sourceHandle: val || null });
                      }}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-medium"
                    >
                      <option value="">(Automático / Boquilla por defecto)</option>
                      {sourcePorts.map((p) => {
                        const baseId = p.id.replace(/-source$/, '').replace(/-target$/, '');
                        return (
                          <option key={baseId} value={baseId}>
                            {p.name} {p.type === 'source' ? '↑ (Salida)' : p.type === 'target' ? '↓ (Entrada)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Label and comment badge position controls */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 block">Posición de Etiqueta y Notas</label>
              <span className="text-[10px] text-slate-400">Despeje de línea</span>
            </div>

            <p className="text-[10px] text-slate-500">
              Mueve la etiqueta para que no tape la tubería (o arrástrala en el lienzo):
            </p>

            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => onUpdateEdgeData(edge.id, { labelOffsetY: -20, labelOffsetX: 0 })}
                className="py-1 px-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 text-[10px] font-medium text-center"
              >
                Arriba ↑
              </button>
              <button
                onClick={() => onUpdateEdgeData(edge.id, { labelOffsetY: 20, labelOffsetX: 0 })}
                className="py-1 px-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 text-[10px] font-medium text-center"
              >
                Abajo ↓
              </button>
              <button
                onClick={() => onUpdateEdgeData(edge.id, { labelOffsetY: 0, labelOffsetX: 0 })}
                className="py-1 px-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 text-[10px] font-medium text-center"
              >
                Centrado
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[10px]">
              <div>
                <span className="text-slate-500 block mb-0.5">Offset X: {edgeData.labelOffsetX ?? 0}px</span>
                <input
                  type="range"
                  min="-60"
                  max="60"
                  value={edgeData.labelOffsetX ?? 0}
                  onChange={(e) => onUpdateEdgeData(edge.id, { labelOffsetX: parseInt(e.target.value) || 0 })}
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Offset Y: {edgeData.labelOffsetY ?? -16}px</span>
                <input
                  type="range"
                  min="-60"
                  max="60"
                  value={edgeData.labelOffsetY ?? -16}
                  onChange={(e) => onUpdateEdgeData(edge.id, { labelOffsetY: parseInt(e.target.value) || 0 })}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Line Style & Stroke */}
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <label className="font-semibold text-slate-700 block">Estilo de Línea</label>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Color</span>
              <input
                type="color"
                value={edgeData.color || '#374151'}
                onChange={(e) => onUpdateEdgeData(edge.id, { color: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Grosor</span>
                <span>{edgeData.strokeWidth || 2}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                step="0.5"
                value={edgeData.strokeWidth || 2}
                onChange={(e) => onUpdateEdgeData(edge.id, { strokeWidth: parseFloat(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['solid', 'dashed', 'dotted'] as const).map((style) => (
                <button
                  key={style}
                  onClick={() => onUpdateEdgeData(edge.id, { dashStyle: style })}
                  className={`py-1 rounded border text-[11px] capitalize ${
                    edgeData.dashStyle === style
                      ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {style === 'solid' ? 'Continua' : style === 'dashed' ? 'Trazos' : 'Punteada'}
                </button>
              ))}
            </div>

            {/* Animation Toggle */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-600 flex items-center gap-1 font-medium">
                {edgeData.animated ? <Play size={12} className="text-emerald-600" /> : <Pause size={12} />}
                Simular Flujo Dinámico
              </span>
              <button
                onClick={() => onUpdateEdgeData(edge.id, { animated: !edgeData.animated })}
                className={`w-9 h-5 rounded-full transition-colors p-0.5 ${
                  edgeData.animated ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    edgeData.animated ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Process Comments on this line */}
          <div className="border-t border-slate-100 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                <MessageSquare size={13} className="text-blue-600" /> Comentarios Técnicos
              </label>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                {edgeData.comments?.length || 0}
              </span>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {!edgeData.comments || edgeData.comments.length === 0 ? (
                <p className="text-slate-400 italic text-[11px] text-center py-2 bg-slate-50 rounded">
                  No hay comentarios en esta conexión.
                </p>
              ) : (
                edgeData.comments.map((comm) => (
                  <div key={comm.id} className="bg-slate-50 border border-slate-200 rounded p-2 text-[11px] relative group">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 mb-0.5">
                      <span className="font-semibold text-blue-700">{comm.author}</span>
                      <span>{comm.timestamp}</span>
                    </div>
                    <p className="text-slate-700">{comm.text}</p>
                    <button
                      onClick={() => handleDeleteComment(comm.id)}
                      className="absolute top-1.5 right-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-1.5 pt-1">
              <input
                type="text"
                placeholder="Ej. Flujo al 65% sólidos..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded"
                title="Agregar comentario"
              >
                <Plus size={14} />
              </button>
            </form>
          </div>

          {/* Delete edge */}
          <div className="border-t border-slate-100 pt-3">
            <button
              onClick={onDeleteSelected}
              className="w-full bg-red-50 hover:bg-red-100 text-red-600 py-1.5 rounded flex items-center justify-center gap-1.5 font-medium border border-red-200"
            >
              <Trash2 size={13} /> Eliminar Línea
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Default: Canvas / Plant Overview
  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full select-none p-4 overflow-y-auto">
      <div className="pb-3 border-b border-slate-200">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Sliders size={14} className="text-blue-600" />
          Resumen del Flowsheet
        </h3>
        <p className="text-[11px] text-slate-500 mt-1">
          Selecciona un equipo o una línea de proceso para editar sus propiedades.
        </p>
      </div>

      <div className="mt-4 space-y-4 text-xs">
        <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-3 space-y-2">
          <h4 className="font-bold text-blue-900 text-xs">Instrucciones Rápidas</h4>
          <ul className="text-slate-600 text-[11px] space-y-1 list-disc pl-4">
            <li>Arrastra equipos desde la biblioteca hacia el lienzo.</li>
            <li>Conecta líneas arrastrando desde los puertos circulares.</li>
            <li>Haz clic en el ícono de comentario de una línea para agregar notas de ingeniería.</li>
            <li>Usa Ctrl+C, Ctrl+V, Ctrl+D y Supr para editar rápidamente.</li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50">
          <h4 className="font-semibold text-slate-700 text-xs">Atajos de Teclado</h4>
          <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
            <span className="text-slate-500">Deshacer:</span>
            <span className="font-mono font-bold text-slate-700">Ctrl + Z</span>
            <span className="text-slate-500">Rehacer:</span>
            <span className="font-mono font-bold text-slate-700">Ctrl + Y</span>
            <span className="text-slate-500">Duplicar:</span>
            <span className="font-mono font-bold text-slate-700">Ctrl + D</span>
            <span className="text-slate-500">Seleccionar todo:</span>
            <span className="font-mono font-bold text-slate-700">Ctrl + A</span>
            <span className="text-slate-500">Eliminar:</span>
            <span className="font-mono font-bold text-slate-700">Supr / Backspace</span>
            <span className="text-slate-500">Mover lienzo:</span>
            <span className="font-mono font-bold text-slate-700">Espacio + Arrastre</span>
          </div>
        </div>
      </div>
    </div>
  );
};
