import { toPng, toSvg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import pptxgen from 'pptxgenjs';
import { Node, Edge } from '@xyflow/react';
import { EquipmentNodeData, ProcessEdgeData, FlowsheetLayer, MassBalanceState } from '../types/equipment';
import { SheetFormatId, SheetOrientation } from './sheetFormats';

export interface ProjectData {
  version: string;
  projectName: string;
  updatedAt: string;
  nodes: Node[];
  edges: Edge[];
  layers?: FlowsheetLayer[];
  massBalance?: MassBalanceState;
  pageSettings?: {
    pageSize: SheetFormatId;
    orientation: SheetOrientation;
  };
}

/**
 * Export high-resolution PNG image
 */
export async function exportToPng(
  canvasElement: HTMLElement,
  fileName: string = 'flowsheet-metalflow.png',
  transparent: boolean = false,
  pixelRatio: number = 2
): Promise<void> {
  const dataUrl = await toPng(canvasElement, {
    backgroundColor: transparent ? undefined : '#ffffff',
    pixelRatio,
    filter: (node) => {
      // Don't render UI controls, minimap, or floating panels in the exported diagram
      if (node.classList?.contains('react-flow__panel')) return false;
      if (node.classList?.contains('react-flow__controls')) return false;
      if (node.classList?.contains('metalflow-no-export')) return false;
      return true;
    },
  });

  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

/**
 * Export clean SVG vector file
 */
export async function exportToSvg(
  canvasElement: HTMLElement,
  fileName: string = 'flowsheet-metalflow.svg'
): Promise<void> {
  const dataUrl = await toSvg(canvasElement, {
    backgroundColor: '#ffffff',
    filter: (node) => {
      if (node.classList?.contains('react-flow__panel')) return false;
      if (node.classList?.contains('react-flow__controls')) return false;
      if (node.classList?.contains('metalflow-no-export')) return false;
      return true;
    },
  });

  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

/**
 * Export professional engineering PDF
 */
export async function exportToPdf(
  canvasElement: HTMLElement,
  projectName: string = 'Flowsheet de Proceso',
  fileName: string = 'plano-metalflow.pdf'
): Promise<void> {
  const dataUrl = await toPng(canvasElement, {
    backgroundColor: '#ffffff',
    pixelRatio: 2,
    filter: (node) => {
      if (node.classList?.contains('react-flow__panel')) return false;
      if (node.classList?.contains('metalflow-no-export')) return false;
      return true;
    },
  });

  // A3 landscape: 420 x 297 mm
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a3',
  });

  const pageWidth = 420;
  const pageHeight = 297;
  const margin = 10;

  // Title Block border (Marco de plano)
  pdf.setDrawColor(30, 41, 59);
  pdf.setLineWidth(0.8);
  pdf.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);

  // Inner margin
  pdf.setLineWidth(0.3);
  pdf.rect(margin + 2, margin + 2, pageWidth - 2 * margin - 4, pageHeight - 2 * margin - 4);

  // Title Block Box (Cajetín de ingeniería en esquina inferior derecha)
  const tbW = 90;
  const tbH = 26;
  const tbX = pageWidth - margin - 2 - tbW;
  const tbY = pageHeight - margin - 2 - tbH;

  pdf.setFillColor(248, 250, 252);
  pdf.rect(tbX, tbY, tbW, tbH, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(30, 64, 175);
  pdf.text('METALFLOW — INGENIERÍA METALÚRGICA', tbX + 4, tbY + 6);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(15, 23, 42);
  pdf.text(`PROYECTO: ${projectName.substring(0, 32)}`, tbX + 4, tbY + 12);
  pdf.text(`FECHA: ${new Date().toLocaleDateString()} | ESCALA: S/E`, tbX + 4, tbY + 18);
  pdf.text('DIAGRAMA DE FLUJO DE PROCESOS (PFD)', tbX + 4, tbY + 23);

  // Draw diagram image centered
  const imgW = pageWidth - 2 * margin - 10;
  const imgH = pageHeight - 2 * margin - tbH - 12;

  pdf.addImage(dataUrl, 'PNG', margin + 5, margin + 5, imgW, imgH, undefined, 'FAST');
  pdf.save(fileName);
}

/**
 * Generate Real Microsoft PowerPoint (.pptx) Presentation
 */
export async function exportToPptx(
  canvasElement: HTMLElement,
  projectName: string,
  nodes: Node[],
  edges: Edge[],
  fileName: string = 'metalflow-presentacion.pptx'
): Promise<void> {
  const pptx = new pptxgen();
  // Standard Modern 16:9 Widescreen (13.333" x 7.5")
  pptx.layout = 'LAYOUT_WIDE';

  // Render diagram image for slide 2
  const dataUrl = await toPng(canvasElement, {
    backgroundColor: '#ffffff',
    pixelRatio: 2,
    filter: (node) => {
      if (node.classList?.contains('react-flow__panel')) return false;
      if (node.classList?.contains('react-flow__controls')) return false;
      if (node.classList?.contains('metalflow-no-export')) return false;
      return true;
    },
  });

  // Safe slide boundaries for LAYOUT_WIDE (13.333" x 7.5")
  const slideWidth = 13.333;
  const slideHeight = 7.5;
  const contentMarginX = 0.6;
  const maxContentW = slideWidth - 2 * contentMarginX; // 12.133 inches

  // SLIDE 1: Portada de Ingeniería
  const slideCover = pptx.addSlide();
  slideCover.background = { color: 'F8FAFC' };

  // Top header bar
  slideCover.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: 0.18,
    fill: { color: '1E40AF' },
  });

  // Brand title
  slideCover.addText('METALFLOW', {
    x: 0.8,
    y: 1.6,
    fontSize: 22,
    bold: true,
    color: '1E40AF',
    fontFace: 'Arial',
  });

  slideCover.addText(projectName, {
    x: 0.8,
    y: 2.2,
    w: 11.5,
    fontSize: 30,
    bold: true,
    color: '0F172A',
    fontFace: 'Arial',
  });

  slideCover.addText('DIAGRAMA DE FLUJO DE PROCESOS (FLOWSHEET DE PLANTA)', {
    x: 0.8,
    y: 3.4,
    fontSize: 14,
    color: '475569',
    fontFace: 'Arial',
  });

  // Metadata card
  slideCover.addShape(pptx.ShapeType.roundRect, {
    x: 0.8,
    y: 4.4,
    w: 7.0,
    h: 2.0,
    fill: { color: 'FFFFFF' },
    line: { color: 'CBD5E1', width: 1 },
  });

  slideCover.addText(
    `Fecha: ${new Date().toLocaleDateString()}\nEquipos en planta: ${nodes.length}\nLíneas de proceso: ${edges.length}\nAutor: Departamento de Metalurgia`,
    {
      x: 1.0,
      y: 4.6,
      fontSize: 12,
      color: '334155',
      lineSpacing: 22,
    }
  );

  // SLIDE 2: Flowsheet Completo (Full Diagram Image - perfectly scaled to fit within page)
  const slideDiagram = pptx.addSlide();
  slideDiagram.background = { color: 'FFFFFF' };

  // Header
  slideDiagram.addText(projectName, {
    x: contentMarginX,
    y: 0.35,
    fontSize: 18,
    bold: true,
    color: '1E40AF',
  });

  slideDiagram.addText('Diagrama General de Procesos Metalúrgicos', {
    x: contentMarginX,
    y: 0.72,
    fontSize: 11,
    color: '64748B',
  });

  // Available box for diagram on Slide 2:
  const boxX = contentMarginX; // 0.6"
  const boxY = 1.05; // 1.05"
  const boxW = maxContentW; // 12.133"
  const boxH = 5.95; // 7.5 - 1.05 - 0.5 = 5.95" (leaves 0.5" margin at bottom)

  let finalImgX = boxX;
  let finalImgY = boxY;
  let finalImgW = boxW;
  let finalImgH = boxH;

  try {
    const img = new Image();
    img.src = dataUrl;
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });

    if (img.naturalWidth && img.naturalHeight) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = boxW / boxH;

      if (imgAspect > boxAspect) {
        // Image is wider than available box: bound by box width
        finalImgW = boxW;
        finalImgH = parseFloat((boxW / imgAspect).toFixed(2));
        finalImgX = boxX;
        finalImgY = parseFloat((boxY + (boxH - finalImgH) / 2).toFixed(2));
      } else {
        // Image is taller than available box: bound by box height
        finalImgH = boxH;
        finalImgW = parseFloat((boxH * imgAspect).toFixed(2));
        finalImgY = boxY;
        finalImgX = parseFloat((boxX + (boxW - finalImgW) / 2).toFixed(2));
      }
    }
  } catch (e) {
    console.error('Error calculating image aspect ratio for PPTX', e);
  }

  // Insert image of flowsheet properly scaled & centered, strictly within slide bounds
  slideDiagram.addImage({
    data: dataUrl,
    x: finalImgX,
    y: finalImgY,
    w: finalImgW,
    h: finalImgH,
  });

  // SLIDE 3: Tabla de Equipos Principales (Equipment Schedule)
  const slideEquip = pptx.addSlide();
  slideEquip.background = { color: 'F8FAFC' };

  slideEquip.addText('Listado de Equipos Metalúrgicos', {
    x: contentMarginX,
    y: 0.4,
    fontSize: 18,
    bold: true,
    color: '1E40AF',
  });

  const equipmentRows: pptxgen.TableRow[] = [
    [
      { text: 'Tag / Código', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
      { text: 'Nombre de Equipo', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
      { text: 'Categoría', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
      { text: 'Especificaciones Clave', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
    ],
  ];

  nodes.forEach((n) => {
    const data = n.data as unknown as EquipmentNodeData;
    if (data?.name) {
      const specsSummary = data.specs
        ? Object.entries(data.specs).map(([k, v]) => `${k}: ${v}`).join('; ')
        : '-';

      equipmentRows.push([
        { text: data.tag || n.id, options: { bold: true, color: '1E40AF' } },
        { text: data.name },
        { text: data.category?.toUpperCase() || 'EQUIPO' },
        { text: specsSummary || '-' },
      ]);
    }
  });

  if (equipmentRows.length > 1) {
    slideEquip.addTable(equipmentRows.slice(0, 11), {
      x: contentMarginX,
      y: 1.0,
      w: maxContentW,
      colW: [2.2, 3.4, 2.5, 4.03],
      fontSize: 10,
      border: { pt: 0.5, color: 'CBD5E1' },
      fill: { color: 'FFFFFF' },
    });
  }

  // SLIDE 4: Comentarios y Notas Técnicas de Proceso
  const commentsList: { stream: string; author: string; text: string; date: string }[] = [];
  edges.forEach((e) => {
    const d = e.data as unknown as ProcessEdgeData;
    if (d?.comments && d.comments.length > 0) {
      d.comments.forEach((c) => {
        commentsList.push({
          stream: d.label || d.streamType,
          author: c.author,
          text: c.text,
          date: c.timestamp,
        });
      });
    }
  });

  if (commentsList.length > 0) {
    const slideComments = pptx.addSlide();
    slideComments.background = { color: 'F8FAFC' };

    slideComments.addText('Comentarios Técnicos de Operación y Metalurgia', {
      x: contentMarginX,
      y: 0.4,
      fontSize: 18,
      bold: true,
      color: '1E40AF',
    });

    const commentRows: pptxgen.TableRow[] = [
      [
        { text: 'Línea de Proceso', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
        { text: 'Responsable', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
        { text: 'Nota Técnica / Comentario', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
        { text: 'Hora', options: { bold: true, fill: { color: '1E40AF' }, color: 'FFFFFF' } },
      ],
    ];

    commentsList.forEach((c) => {
      commentRows.push([
        { text: c.stream, options: { bold: true, color: '1E40AF' } },
        { text: c.author },
        { text: c.text },
        { text: c.date },
      ]);
    });

    slideComments.addTable(commentRows.slice(0, 11), {
      x: contentMarginX,
      y: 1.0,
      w: maxContentW,
      colW: [2.5, 2.2, 5.8, 1.63],
      fontSize: 10,
      border: { pt: 0.5, color: 'CBD5E1' },
      fill: { color: 'FFFFFF' },
    });
  }

  await pptx.writeFile({ fileName });
}

/**
 * Export full project state as JSON file
 */
export function exportToJson(project: ProjectData, fileName: string = 'proyecto-metalflow.json'): void {
  const jsonStr = JSON.stringify(project, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Import project state from JSON file
 */
export function importFromJson(file: File): Promise<ProjectData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed.nodes || !parsed.edges) {
          throw new Error('Archivo de proyecto MetalFlow inválido');
        }
        resolve(parsed);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo JSON'));
    reader.readAsText(file);
  });
}
