export type EquipmentCategory =
  | 'chancado'
  | 'molienda'
  | 'clasificacion'
  | 'flotacion'
  | 'separacion_magnetica'
  | 'separacion_gravimetrica'
  | 'espesamiento'
  | 'filtrado'
  | 'relaves'
  | 'transporte'
  | 'bombeo'
  | 'reactivos'
  | 'almacenamiento'
  | 'auxiliares'
  | 'instrumentacion'
  | 'refineria'
  | 'personalizados';

export interface FlowsheetLayer {
  id: string;
  name: string;
  color: string;
  visible: boolean;
  locked: boolean;
  isBase?: boolean;
  description?: string;
}

export const DEFAULT_LAYERS: FlowsheetLayer[] = [
  {
    id: 'layer_base',
    name: 'Flowsheet Base (Proceso)',
    color: '#1E40AF',
    visible: true,
    locked: false,
    isBase: true,
    description: 'Equipos principales y líneas de mineral/pulpa del proceso',
  },
  {
    id: 'layer_reagents',
    name: 'Reactivos y Agua',
    color: '#7C3AED',
    visible: true,
    locked: false,
    description: 'Puntos de adición de reactivos, cal, colectores y agua',
  },
  {
    id: 'layer_instrumentation',
    name: 'Instrumentación y Aire',
    color: '#0891B2',
    visible: true,
    locked: false,
    description: 'Instrumentación P&ID, válvulas de control y adición de aire',
  },
  {
    id: 'layer_electrical',
    name: 'Electricidad y Potencia',
    color: '#D97706',
    visible: true,
    locked: false,
    description: 'Puntos eléctricos, motores, tableros MCC y variadores',
  },
  {
    id: 'layer_sensors',
    name: 'Sensores y Desgaste',
    color: '#DC2626',
    visible: true,
    locked: false,
    description: 'Sensores de desgaste, vibración, temperatura, pH y nivel',
  },
];

export interface StreamBalanceInput {
  tms?: number | null; // Tonelaje seco (t/h)
  solidsPct?: number | null; // % Sólidos (0 - 100)
  waterFlow?: number | null; // Flujo de agua (m3/h)
  sg?: number | null; // Gravedad específica de sólidos (ej. 2.7)
  grade?: number | null; // Ley de metal principal (ej. % Cu o g/t Au)
  streamRole?: 'auto' | 'slurry' | 'dry' | 'water' | 'reagent';
  notes?: string;
}

export interface ReagentBalanceInput {
  reagentName?: string;
  dosageGt?: number | null; // g/t de mineral fresco
  directKgH?: number | null; // kg/h directo
  concentrationPct?: number | null; // % p/p solución
  unitCostUsdKg?: number | null; // $/kg
}

export interface ElectricalBalanceInput {
  installedKw?: number | null;
  loadFactorPct?: number | null; // default 85%
  voltage?: string;
}

export interface MassBalanceState {
  metalName: string; // e.g. "Cu (%)" or "Au (g/t)"
  metalUnit: '%' | 'g/t';
  defaultSg: number; // e.g. 2.7
  operatingHoursPerDay: number; // e.g. 24
  streams: Record<string, StreamBalanceInput>; // edgeId -> user inputs
  nodeSplits?: Record<string, Record<string, number>>; // nodeId -> { edgeId: solidSplitPct }
  reagents?: Record<string, ReagentBalanceInput>; // edgeId -> reagent inputs
  electrical?: Record<string, ElectricalBalanceInput>; // nodeId -> electrical inputs
}

export interface StageSectionNodeData {
  stageCode: string; // e.g. "ÁREA 1000"
  title: string; // e.g. "ETAPA: CHANCADO"
  subtitle?: string; // e.g. "Etapa Seca"
  accentColor: string; // e.g. "#1E40AF", "#0891B2", "#7C3AED"
  width: number;
  height: number;
  layerId?: string;
  sheetFormatLabel?: string;
  fontFamily?: string;
  fontSize?: number;
  fontBold?: boolean;
  fontItalic?: boolean;
  fontUnderline?: boolean;
  textColor?: string;
  textBgColor?: string;
}

export interface CategoryInfo {
  id: EquipmentCategory;
  name: string;
  iconName: string;
  description: string;
}

export type PortType = 'target' | 'source' | 'both';
export type PortPosition = 'left' | 'right' | 'top' | 'bottom';

export interface PortDefinition {
  id: string;
  name: string;
  type: PortType;
  position: PortPosition;
  xPercent: number; // 0 - 100%
  yPercent: number; // 0 - 100%
  description?: string;
}

export interface RenderSvgProps {
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  width: number;
  height: number;
  className?: string;
}

export interface EquipmentDefinition {
  id: string;
  name: string;
  tagPrefix: string;
  category: EquipmentCategory;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  ports: PortDefinition[];
  svgSymbol: (props: RenderSvgProps) => React.ReactNode;
  defaultSpecs?: Record<string, string>;
  customSvg?: string;
  stretchable?: 'horizontal' | 'vertical' | 'both';
}

export type StreamType =
  | 'slurry'
  | 'mineral'
  | 'water'
  | 'concentrate'
  | 'tailings'
  | 'reagents'
  | 'air'
  | 'electrical'
  | 'sensor'
  | 'return'
  | 'auxiliary';

export interface StreamTypeConfig {
  type: StreamType;
  label: string;
  color: string;
  strokeWidth: number;
  dashPattern?: string; // 'none' | 'dash' | 'dot'
  description: string;
}

export interface LineComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  category?: 'process' | 'mechanical' | 'instrumentation' | 'pending';
}

export interface EquipmentNodeData {
  equipmentId: string;
  tag: string;
  name: string;
  category: EquipmentCategory;
  description?: string;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  rotation: number;
  flipX?: boolean;
  flipY?: boolean;
  labelPosition: 'top' | 'bottom' | 'left' | 'right' | 'center' | 'hidden';
  labelOffsetX?: number;
  labelOffsetY?: number;
  labelColor: string;
  labelFontSize: number;
  labelBold: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
  labelFontFamily?: string;
  labelBgColor?: string;
  specs: Record<string, string>;
  customPorts?: PortDefinition[];
  customSvg?: string;
  layerId?: string;
}

export interface AnnotationNodeData {
  title: string;
  text?: string;
  fontSize: number;
  fontFamily?: string;
  fontBold?: boolean;
  fontItalic?: boolean;
  fontUnderline?: boolean;
  color: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: 'solid' | 'dashed' | 'none';
  isHeader?: boolean;
  isEndpoint?: boolean;
  streamType?: StreamType;
  layerId?: string;
}

export type ShapeType =
  | 'text'
  | 'rectangle'
  | 'rounded_rectangle'
  | 'pill'
  | 'circle'
  | 'triangle'
  | 'diamond'
  | 'curly_bracket_left'
  | 'curly_bracket_right'
  | 'curly_bracket_top'
  | 'curly_bracket_bottom'
  | 'bracket_left'
  | 'bracket_right'
  | 'parenthesis_left'
  | 'parenthesis_right'
  | 'check'
  | 'star'
  | 'arrow_right'
  | 'callout'
  // Sticky Notes & Brainstorming
  | 'sticky_note'
  | 'sticky_note_blue'
  | 'sticky_note_green'
  | 'sticky_note_pink'
  | 'lightning'
  // Diagrama de Flujo (Flowchart)
  | 'flow_decision'
  | 'flow_document'
  | 'flow_database'
  | 'flow_predefined'
  | 'flow_data'
  | 'flow_delay'
  | 'flow_manual_input'
  | 'flow_connector'
  | 'flow_sum'
  | 'flow_or'
  | 'flow_offpage'
  | 'flow_display'
  | 'flow_internal_storage'
  // Figuras Geométricas y Bloques
  | 'cloud'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'cross'
  | 'arrow_block_right'
  | 'arrow_block_left'
  | 'arrow_block_up'
  | 'arrow_block_down'
  | 'arrow_block_double_h'
  | 'arrow_block_double_v'
  | 'chevron';

export interface ShapeNodeData {
  shapeType: ShapeType;
  label?: string;
  text?: string;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  textColor: string;
  textBgColor?: string;
  fontSize: number;
  fontFamily?: string;
  bold: boolean;
  italic?: boolean;
  underline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  width?: number;
  height?: number;
}

export interface ImageNodeData {
  src: string;
  name?: string;
  caption?: string;
  width?: number;
  height?: number;
  opacity?: number;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  rotation?: number;
  fit?: 'contain' | 'cover' | 'fill';
  showCaption?: boolean;
}

export interface TableCell {
  raw: string; // User entered text or formula, e.g. "1200", "=A1/B1", "TMSPD"
  value?: string | number; // Evaluated display value
}

export interface TableCellBinding {
  mode: 'mass' | 'water' | 'reagents' | 'electrical';
  targetId: string;
  varId: string;
}

export interface TableNodeData {
  title: string;
  rows: number;
  cols: number;
  headers?: string[]; // Column headers e.g. ["Parámetro", "Valor", "Unidad"]
  data: Record<string, string>; // Cell key "A1", "B2" -> value/formula
  headerBg?: string;
  headerTextColor?: string;
  borderColor?: string;
  fontSize?: number;
  fontFamily?: string;
  fontBold?: boolean;
  fontItalic?: boolean;
  fontUnderline?: boolean;
  textColor?: string;
  cellBgColor?: string;
  colWidths?: number[]; // Column widths in % (summing to 100)
  width?: number;
  height?: number;
  layerId?: string;
  linkedStreamId?: string;
  linkedBalanceMode?: 'mass' | 'water' | 'reagents' | 'electrical';
  linkedVariables?: string[];
  cellBindings?: Record<string, TableCellBinding>;
  customCellMode?: boolean;
}

export interface TitleBlockField {
  id: string;
  label: string;
  value: string;
  span?: number; // 1, 2, or 3 columns (or combined row)
}

export interface TitleBlockNodeData {
  plantTitle: string; // e.g. "PLANTA CONCENTRADORA MINERA"
  companyLogoText?: string; // e.g. "METALFLOW"
  projectName: string; // e.g. "Flowsheet Molienda y Clasificación"
  drawingType: string; // e.g. "FLOWSHEET PFD"
  scale: string; // e.g. "S/E (ESQUEMÁTICO)"
  drawingNumber: string; // e.g. "DWG-MET-001"
  revision: string; // e.g. "Rev B"
  date: string; // e.g. "26/11/2026"
  designedBy?: string; // e.g. "Ing. Metalurgista"
  approvedBy?: string; // e.g. "Superintendencia Planta"
  projectNameLabel?: string;
  drawingTypeLabel?: string;
  scaleLabel?: string;
  drawingNumberLabel?: string;
  revisionLabel?: string;
  dateLabel?: string;
  designedByLabel?: string;
  approvedByLabel?: string;
  customFields?: TitleBlockField[];
  headerBg?: string;
  headerTextColor?: string;
  borderColor?: string;
  fontSize?: number;
  fontFamily?: string;
  fontBold?: boolean;
  fontItalic?: boolean;
  fontUnderline?: boolean;
  textColor?: string;
  cellBgColor?: string;
  width?: number;
  height?: number;
}

export interface ProcessEdgeData {
  streamType: StreamType;
  label?: string;
  color: string;
  strokeWidth: number;
  dashStyle: 'solid' | 'dashed' | 'dotted';
  animated: boolean;
  comments: LineComment[];
  flowRate?: string;
  percentSolids?: string;
  particleSize?: string;
  labelOffsetX?: number;
  labelOffsetY?: number;
  customCenterX?: number;
  customCenterY?: number;
  layerId?: string;
  labelFontFamily?: string;
  labelFontSize?: number;
  labelBold?: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
  labelColor?: string;
  labelBgColor?: string;
}
