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
  | 'personalizados';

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
}

export type StreamType =
  | 'slurry'
  | 'mineral'
  | 'water'
  | 'concentrate'
  | 'tailings'
  | 'reagents'
  | 'air'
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
  specs: Record<string, string>;
  customPorts?: PortDefinition[];
  customSvg?: string;
}

export interface AnnotationNodeData {
  title: string;
  text?: string;
  fontSize: number;
  color: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: 'solid' | 'dashed' | 'none';
  isHeader?: boolean;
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
  fontSize: number;
  bold: boolean;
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
  width?: number;
  height?: number;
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
}
