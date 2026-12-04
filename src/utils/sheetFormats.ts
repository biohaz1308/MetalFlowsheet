import { Node } from '@xyflow/react';

export type SheetFormatId =
  | 'A4'
  | 'A3'
  | 'A2'
  | 'A1'
  | 'A0'
  | 'Letter'
  | 'Tabloid'
  | '16:9'
  | '4:3';

export type SheetOrientation = 'landscape' | 'portrait';

export interface SheetFormatSpec {
  id: SheetFormatId;
  shortLabel: string;
  label: string;
  sizeMm: string;
  description: string;
  landscapeWidth: number;
  landscapeHeight: number;
}

export const SHEET_FORMATS: SheetFormatSpec[] = [
  {
    id: 'A4',
    shortLabel: 'A4',
    label: 'A4 (297 × 210 mm)',
    sizeMm: '297 × 210 mm',
    description: 'Informe técnico / compacto',
    landscapeWidth: 1120,
    landscapeHeight: 792,
  },
  {
    id: 'A3',
    shortLabel: 'A3',
    label: 'A3 (420 × 297 mm)',
    sizeMm: '420 × 297 mm',
    description: 'Estándar PFD / Flowsheet',
    landscapeWidth: 1580,
    landscapeHeight: 1117,
  },
  {
    id: 'A2',
    shortLabel: 'A2',
    label: 'A2 (594 × 420 mm)',
    sizeMm: '594 × 420 mm',
    description: 'Plano de planta intermedia',
    landscapeWidth: 2240,
    landscapeHeight: 1584,
  },
  {
    id: 'A1',
    shortLabel: 'A1',
    label: 'A1 (841 × 594 mm)',
    sizeMm: '841 × 594 mm',
    description: 'Plano general de planta',
    landscapeWidth: 3160,
    landscapeHeight: 2235,
  },
  {
    id: 'A0',
    shortLabel: 'A0',
    label: 'A0 (1189 × 841 mm)',
    sizeMm: '1189 × 841 mm',
    description: 'Gran formato concentradora',
    landscapeWidth: 4480,
    landscapeHeight: 3168,
  },
  {
    id: 'Letter',
    shortLabel: 'Carta',
    label: 'Carta / Letter (279 × 216 mm)',
    sizeMm: '279 × 216 mm',
    description: 'ANSI A estándar',
    landscapeWidth: 1056,
    landscapeHeight: 816,
  },
  {
    id: 'Tabloid',
    shortLabel: 'Tabloide',
    label: 'Tabloide / ANSI B (432 × 279 mm)',
    sizeMm: '432 × 279 mm',
    description: '11 × 17 pulgadas',
    landscapeWidth: 1632,
    landscapeHeight: 1056,
  },
  {
    id: '16:9',
    shortLabel: '16:9',
    label: '16:9 Presentación (PPT)',
    sizeMm: '16:9 Pantalla',
    description: 'Diapositiva PowerPoint',
    landscapeWidth: 1600,
    landscapeHeight: 900,
  },
  {
    id: '4:3',
    shortLabel: '4:3',
    label: '4:3 Clásico',
    sizeMm: '4:3 Estándar',
    description: 'Proporción clásica',
    landscapeWidth: 1280,
    landscapeHeight: 960,
  },
];

export const DEFAULT_SHEET_FORMAT: SheetFormatId = 'A3';
export const DEFAULT_SHEET_ORIENTATION: SheetOrientation = 'landscape';
export const SHEET_GAP_PX = 28;
export const DEFAULT_TITLEBLOCK_W = 340;
export const DEFAULT_TITLEBLOCK_H = 196;

export function getSheetSpec(format: SheetFormatId | string): SheetFormatSpec {
  return SHEET_FORMATS.find((f) => f.id === format) || SHEET_FORMATS[1]; // Default A3
}

export function getSheetDimensions(
  format: SheetFormatId | string,
  orientation: SheetOrientation = 'landscape'
): { width: number; height: number; badge: string; spec: SheetFormatSpec } {
  const spec = getSheetSpec(format);
  const width = orientation === 'portrait' ? spec.landscapeHeight : spec.landscapeWidth;
  const height = orientation === 'portrait' ? spec.landscapeWidth : spec.landscapeHeight;
  const orientLabel = orientation === 'portrait' ? 'Vertical' : 'Horizontal';
  const badge = `${spec.shortLabel} (${spec.sizeMm}) · ${orientLabel}`;
  return { width, height, badge, spec };
}

/**
 * Compute exact bottom-right corner position inside an engineering sheet for the TitleBlock.
 */
export function getTitleBlockCornerPosition(
  sheetPos: { x: number; y: number },
  sheetW: number,
  sheetH: number,
  tbW = DEFAULT_TITLEBLOCK_W,
  tbH = DEFAULT_TITLEBLOCK_H,
  margin = 16
): { x: number; y: number } {
  return {
    x: Math.round(sheetPos.x + sheetW - tbW - margin),
    y: Math.round(sheetPos.y + sheetH - tbH - margin),
  };
}

/**
 * Build a fresh, framed engineering sheet (dashed boundary) + bottom-right TitleBlock node.
 */
export function buildDefaultSheetNodes(
  format: SheetFormatId,
  orientation: SheetOrientation,
  projectName: string,
  meta?: {
    plantTitle?: string;
    drawingNumber?: string;
    revision?: string;
    stageCode?: string;
    stageTitle?: string;
    stageSubtitle?: string;
    accentColor?: string;
  }
): Node[] {
  const dims = getSheetDimensions(format, orientation);
  const sheetPos = { x: 40, y: 40 };
  const tbPos = getTitleBlockCornerPosition(
    sheetPos,
    dims.width,
    dims.height,
    DEFAULT_TITLEBLOCK_W,
    DEFAULT_TITLEBLOCK_H
  );
  const stamp = Date.now();

  const sheetNode: Node = {
    id: `stage_${stamp}_sheet1`,
    type: 'stage',
    zIndex: -10,
    position: sheetPos,
    data: {
      stageCode: meta?.stageCode || 'ÁREA 1000',
      title: meta?.stageTitle || 'ETAPA 1: PROCESO PRINCIPAL',
      subtitle: meta?.stageSubtitle || 'Doble clic para renombrar (ej. Chancado)',
      accentColor: meta?.accentColor || '#1E40AF',
      width: dims.width,
      height: dims.height,
      sheetFormatLabel: dims.badge,
    },
  };

  const titleBlockNode: Node = {
    id: `titleblock_${stamp}`,
    type: 'titleblock',
    position: tbPos,
    data: {
      plantTitle: meta?.plantTitle || 'PLANTA CONCENTRADORA MINERA',
      companyLogoText: 'METALFLOW',
      projectName: projectName || 'Nuevo Flowsheet de Planta',
      drawingType: 'FLOWSHEET PFD',
      scale: 'S/E (ESQUEMÁTICO)',
      drawingNumber: meta?.drawingNumber || 'DWG-MET-001',
      revision: meta?.revision || 'Rev 0',
      date: new Date().toLocaleDateString('es-ES'),
      designedBy: 'Ing. Metalurgista',
      approvedBy: 'Superintendencia Planta',
      customFields: [{ id: 'f1', label: 'FORMATO', value: `${dims.spec.shortLabel} (${orientation === 'portrait' ? 'Vert.' : 'Horiz.'})` }],
      width: DEFAULT_TITLEBLOCK_W,
      height: DEFAULT_TITLEBLOCK_H,
    },
  };

  return [sheetNode, titleBlockNode];
}
