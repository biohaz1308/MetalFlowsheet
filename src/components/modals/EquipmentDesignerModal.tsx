import React, { useState, useRef, useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Paintbrush,
  Square,
  Circle,
  Slash,
  Triangle,
  Type,
  Eraser,
  Undo2,
  Trash2,
  Save,
  X,
  Target,
  ArrowRight,
  Layers,
  ChevronRight,
  Plus,
  Palette,
  Sliders,
  Move,
  ZoomIn,
  ZoomOut,
  Copy,
  Check,
} from 'lucide-react';
import { EquipmentDefinition, PortDefinition, EquipmentCategory } from '../../types/equipment';
import { EQUIPMENT_CATALOG, CATEGORIES } from '../../data/equipmentCatalog';

interface EquipmentDesignerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEquipment?: EquipmentDefinition | null;
  targetNodeId?: string | null;
  onSaveCustomEquipment: (
    equipment: EquipmentDefinition,
    dataUrl: string,
    targetNodeId?: string | null
  ) => void;
}

type DrawingTool =
  | 'select'
  | 'pencil'
  | 'line'
  | 'ortho_line'
  | 'rectangle'
  | 'circle'
  | 'cone'
  | 'trapezoid'
  | 'triangle'
  | 'arrow'
  | 'text'
  | 'eraser';

interface SelectionState {
  x: number;
  y: number;
  width: number;
  height: number;
  imageData: ImageData;
  originalRect: { x: number; y: number; width: number; height: number };
  isFloating: boolean;
}

export const EquipmentDesignerModal: React.FC<EquipmentDesignerModalProps> = ({
  isOpen,
  onClose,
  initialEquipment,
  targetNodeId,
  onSaveCustomEquipment,
}) => {
  const [activeStep, setActiveStep] = useState<'draw' | 'ports'>('draw');

  // Drawing Tools & Styles
  const [currentTool, setCurrentTool] = useState<DrawingTool>('pencil');
  const [strokeColor, setStrokeColor] = useState('#1E293B');
  const [fillColor, setFillColor] = useState('transparent');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [textInput, setTextInput] = useState('');
  const [history, setHistory] = useState<ImageData[]>([]);

  // Zoom State
  const [zoom, setZoom] = useState(1);

  // Object Selection & Move & Duplicate State
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [marqueeBox, setMarqueeBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const floatingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingSelection = useRef(false);
  const selectionDragStart = useRef({ mouseX: 0, mouseY: 0, selX: 0, selY: 0 });

  // Metadata
  const [equipmentName, setEquipmentName] = useState('Nuevo Equipo');
  const [tagPrefix, setTagPrefix] = useState('EQ-');
  const [category, setCategory] = useState<EquipmentCategory>('personalizados');
  const [description, setDescription] = useState('Equipo diseñado a medida con herramientas de dibujo.');

  // Ports
  const [ports, setPorts] = useState<PortDefinition[]>([
    { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 10, yPercent: 50 },
    { id: 'discharge_out', name: 'Descarga', type: 'source', position: 'right', xPercent: 90, yPercent: 50 },
  ]);
  const [selectedPortId, setSelectedPortId] = useState<string | null>(null);
  const [draggingPortId, setDraggingPortId] = useState<string | null>(null);

  // Canvas and Preview refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const drawingBoardRef = useRef<HTMLDivElement | null>(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const snapshot = useRef<ImageData | null>(null);

  // Rendered dataURL of the drawing for Step 2 and saving
  const [savedDataUrl, setSavedDataUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialEquipment) {
      setEquipmentName(initialEquipment.name);
      setTagPrefix(initialEquipment.tagPrefix || 'EQ-');
      setCategory(initialEquipment.category || 'personalizados');
      setDescription(initialEquipment.description || '');
      setPorts(initialEquipment.ports ? JSON.parse(JSON.stringify(initialEquipment.ports)) : []);
    } else {
      setEquipmentName('Equipo Personalizado');
      setTagPrefix('EQ-');
      setCategory('personalizados');
      setDescription('Símbolo metalúrgico diseñado en Paint.');
      setPorts([
        { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 10, yPercent: 50 },
        { id: 'discharge_out', name: 'Descarga', type: 'source', position: 'right', xPercent: 90, yPercent: 50 },
      ]);
    }

    setActiveStep('draw');
    setHistory([]);

    // Initialize canvas after DOM renders
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear with transparent white
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // If initialEquipment has a customSvg, draw it
      if (initialEquipment?.customSvg) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setSavedDataUrl(canvas.toDataURL('image/png'));
          saveCanvasHistory();
        };
        img.src = initialEquipment.customSvg;
      } else if (initialEquipment?.svgSymbol) {
        // Pre-render built-in SVG symbol so user can edit or build on top of it in Paint
        try {
          const eqDefW = initialEquipment.defaultWidth || 100;
          const eqDefH = initialEquipment.defaultHeight || 100;
          const maxDim = 280;
          const scale = Math.min(maxDim / eqDefW, maxDim / eqDefH);
          const drawW = Math.round(eqDefW * scale);
          const drawH = Math.round(eqDefH * scale);
          const drawX = Math.round((canvas.width - drawW) / 2);
          const drawY = Math.round((canvas.height - drawH) / 2);

          const svgMarkup = renderToStaticMarkup(
            initialEquipment.svgSymbol({
              width: drawW,
              height: drawH,
              strokeColor: '#1E293B',
              strokeWidth: 2,
              fillColor: '#FFFFFF',
            })
          );
          const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, drawX, drawY, drawW, drawH);
            setSavedDataUrl(canvas.toDataURL('image/png'));
            saveCanvasHistory();
          };
          img.src = svgDataUrl;

          // Map initial equipment ports from relative symbol coords to 460x380 canvas coordinates
          if (initialEquipment.ports && initialEquipment.ports.length > 0) {
            const mappedPorts = initialEquipment.ports.map((p) => {
              const cx = parseFloat((((drawX + (p.xPercent / 100) * drawW) / canvas.width) * 100).toFixed(1));
              const cy = parseFloat((((drawY + (p.yPercent / 100) * drawH) / canvas.height) * 100).toFixed(1));
              return {
                ...p,
                xPercent: cx,
                yPercent: cy,
              };
            });
            setPorts(mappedPorts);
          }
        } catch (err) {
          console.error('Error pre-rendering SVG symbol onto canvas:', err);
          saveCanvasHistory();
        }
      } else {
        saveCanvasHistory();
      }
    }, 50);
  }, [isOpen, initialEquipment]);

  const saveCanvasHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-15), imgData]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = [...history];
    newHistory.pop(); // remove current state
    const previous = newHistory[newHistory.length - 1];
    ctx.putImageData(previous, 0, 0);
    setHistory(newHistory);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveCanvasHistory();
  };

  // Canvas Mouse Events
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  // Floating canvas update when selection changes
  useEffect(() => {
    if (selection && floatingCanvasRef.current) {
      const fCanvas = floatingCanvasRef.current;
      fCanvas.width = selection.width;
      fCanvas.height = selection.height;
      const fCtx = fCanvas.getContext('2d');
      if (fCtx) {
        fCtx.clearRect(0, 0, selection.width, selection.height);
        fCtx.putImageData(selection.imageData, 0, 0);
      }
    }
  }, [selection]);

  // Selection Actions: Commit, Duplicate, Delete
  const commitSelection = () => {
    if (!selection) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(selection.imageData, Math.round(selection.x), Math.round(selection.y));
    setSelection(null);
    saveCanvasHistory();
  };

  const duplicateSelection = () => {
    if (!selection) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // First commit the current selection in place
    ctx.putImageData(selection.imageData, Math.round(selection.x), Math.round(selection.y));
    saveCanvasHistory();

    // Spawn duplicate copy slightly offset (+20px, +20px)
    const newX = Math.min(canvas.width - selection.width, Math.max(0, selection.x + 20));
    const newY = Math.min(canvas.height - selection.height, Math.max(0, selection.y + 20));

    // Clone image data for the duplicate
    const copyCanvas = document.createElement('canvas');
    copyCanvas.width = selection.width;
    copyCanvas.height = selection.height;
    const copyCtx = copyCanvas.getContext('2d');
    if (copyCtx) {
      copyCtx.putImageData(selection.imageData, 0, 0);
      const duplicateData = copyCtx.getImageData(0, 0, selection.width, selection.height);
      setSelection({
        x: newX,
        y: newY,
        width: selection.width,
        height: selection.height,
        imageData: duplicateData,
        originalRect: { x: newX, y: newY, width: selection.width, height: selection.height },
        isFloating: true,
      });
    }
  };

  const deleteSelection = () => {
    if (!selection) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!selection.isFloating) {
      ctx.clearRect(
        selection.originalRect.x,
        selection.originalRect.y,
        selection.originalRect.width,
        selection.originalRect.height
      );
    }
    setSelection(null);
    saveCanvasHistory();
  };

  const handleSelectTool = (tool: DrawingTool) => {
    if (selection) {
      commitSelection();
    }
    setCurrentTool(tool);
  };

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+D / Ctrl+C, Delete, Escape)
  useEffect(() => {
    if (!isOpen || activeStep !== 'draw') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if ((e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D' || e.key === 'c' || e.key === 'C')) {
        if (selection) {
          e.preventDefault();
          duplicateSelection();
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selection) {
          e.preventDefault();
          deleteSelection();
        }
      } else if (e.key === 'Escape') {
        if (selection) {
          e.preventDefault();
          commitSelection();
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeStep, selection]);

  // Non-passive wheel listener on drawing board to prevent Chrome/Edge browser zoom on Ctrl+Wheel
  useEffect(() => {
    if (!isOpen || activeStep !== 'draw') return;
    const board = drawingBoardRef.current;
    if (!board) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        e.stopPropagation();
        if (e.deltaY < 0) {
          setZoom((z) => Math.min(3, Math.round((z + 0.15) * 100) / 100));
        } else {
          setZoom((z) => Math.max(0.5, Math.round((z - 0.15) * 100) / 100));
        }
      }
    };

    board.addEventListener('wheel', handleWheel, { passive: false });
    return () => board.removeEventListener('wheel', handleWheel);
  }, [isOpen, activeStep]);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);
    startPos.current = { x, y };

    if (currentTool === 'select') {
      // Check if clicking inside current active selection
      if (
        selection &&
        x >= selection.x &&
        x <= selection.x + selection.width &&
        y >= selection.y &&
        y <= selection.y + selection.height
      ) {
        isDraggingSelection.current = true;
        selectionDragStart.current = { mouseX: x, mouseY: y, selX: selection.x, selY: selection.y };
        if (!selection.isFloating) {
          ctx.clearRect(
            selection.originalRect.x,
            selection.originalRect.y,
            selection.originalRect.width,
            selection.originalRect.height
          );
          setSelection((prev) => (prev ? { ...prev, isFloating: true } : null));
          saveCanvasHistory();
        }
        return;
      }

      // If clicked outside selection, commit previous selection
      if (selection) {
        commitSelection();
      }

      // Start new marquee selection box
      isDrawing.current = true;
      setMarqueeBox(null);
      return;
    }

    if (selection) {
      commitSelection();
    }

    isDrawing.current = true;
    snapshot.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = currentTool === 'eraser' ? '#FFFFFF' : strokeColor;
    ctx.fillStyle = fillColor;
    ctx.lineWidth = currentTool === 'eraser' ? strokeWidth * 3 : strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (currentTool === 'pencil' || currentTool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const drawMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);

    if (currentTool === 'select') {
      if (isDraggingSelection.current && selection) {
        const dx = x - selectionDragStart.current.mouseX;
        const dy = y - selectionDragStart.current.mouseY;
        const newX = Math.round(selectionDragStart.current.selX + dx);
        const newY = Math.round(selectionDragStart.current.selY + dy);
        setSelection((prev) => (prev ? { ...prev, x: newX, y: newY } : null));
        return;
      }
      if (isDrawing.current) {
        const sx = Math.min(startPos.current.x, x);
        const sy = Math.min(startPos.current.y, y);
        const sw = Math.abs(x - startPos.current.x);
        const sh = Math.abs(y - startPos.current.y);
        setMarqueeBox({ x: sx, y: sy, w: sw, h: sh });
      }
      return;
    }

    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (currentTool === 'pencil' || currentTool === 'eraser') {
      ctx.lineTo(x, y);
      ctx.stroke();
      return;
    }

    // Shape drawing: restore snapshot then draw preview
    if (snapshot.current) {
      ctx.putImageData(snapshot.current, 0, 0);
    }

    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = fillColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const sx = startPos.current.x;
    const sy = startPos.current.y;
    const w = x - sx;
    const h = y - sy;

    // Calculate orthogonal snap coordinates for line, ortho_line, and arrow
    let endX = x;
    let endY = y;
    if (
      currentTool === 'ortho_line' ||
      ((currentTool === 'line' || currentTool === 'arrow') && (e.shiftKey || false))
    ) {
      const dx = Math.abs(x - sx);
      const dy = Math.abs(y - sy);
      if (dx >= dy) {
        endY = sy; // Strict horizontal
      } else {
        endX = sx; // Strict vertical
      }
    }

    ctx.beginPath();
    switch (currentTool) {
      case 'line':
      case 'ortho_line':
        ctx.moveTo(sx, sy);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        break;

      case 'rectangle':
        if (fillColor !== 'transparent') ctx.fillRect(sx, sy, w, h);
        ctx.strokeRect(sx, sy, w, h);
        break;

      case 'circle': {
        const radius = Math.hypot(w, h);
        ctx.arc(sx, sy, radius, 0, 2 * Math.PI);
        if (fillColor !== 'transparent') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'triangle':
        ctx.moveTo(sx + w / 2, sy);
        ctx.lineTo(sx + w, sy + h);
        ctx.lineTo(sx, sy + h);
        ctx.closePath();
        if (fillColor !== 'transparent') ctx.fill();
        ctx.stroke();
        break;

      case 'cone':
        // Cone (Inverted cyclone body): flat top, point bottom
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + w, sy);
        ctx.lineTo(sx + w / 2, sy + h);
        ctx.closePath();
        if (fillColor !== 'transparent') ctx.fill();
        ctx.stroke();
        break;

      case 'trapezoid': {
        const inset = w * 0.25;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + w, sy);
        ctx.lineTo(sx + w - inset, sy + h);
        ctx.lineTo(sx + inset, sy + h);
        ctx.closePath();
        if (fillColor !== 'transparent') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'arrow': {
        ctx.moveTo(sx, sy);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        // Arrow head
        const angle = Math.atan2(endY - sy, endX - sx);
        const headLen = 12;
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
        break;
      }

      case 'text':
        ctx.font = `${Math.max(12, strokeWidth * 6)}px sans-serif`;
        ctx.fillStyle = strokeColor;
        ctx.fillText(textInput || 'Texto', sx, sy);
        break;
    }
  };

  const endDraw = () => {
    if (currentTool === 'select') {
      if (isDraggingSelection.current) {
        isDraggingSelection.current = false;
        return;
      }
      if (isDrawing.current) {
        isDrawing.current = false;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (marqueeBox && marqueeBox.w > 4 && marqueeBox.h > 4) {
          const patch = ctx.getImageData(marqueeBox.x, marqueeBox.y, marqueeBox.w, marqueeBox.h);
          setSelection({
            x: marqueeBox.x,
            y: marqueeBox.y,
            width: marqueeBox.w,
            height: marqueeBox.h,
            imageData: patch,
            originalRect: { x: marqueeBox.x, y: marqueeBox.y, width: marqueeBox.w, height: marqueeBox.h },
            isFloating: false,
          });
        }
        setMarqueeBox(null);
      }
      return;
    }

    if (!isDrawing.current) return;
    isDrawing.current = false;
    saveCanvasHistory();
  };

  // Switch to step 2: capture canvas dataUrl
  const handleProceedToPorts = () => {
    if (selection) {
      commitSelection();
    }
    const canvas = canvasRef.current;
    if (canvas) {
      setSavedDataUrl(canvas.toDataURL('image/png'));
    }
    setActiveStep('ports');
  };

  // Step 2: Draggable Ports on the preview
  const handlePortMouseDown = (e: React.MouseEvent, portId: string) => {
    e.stopPropagation();
    e.preventDefault();
    setDraggingPortId(portId);
    setSelectedPortId(portId);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!previewRef.current) return;
      const rect = previewRef.current.getBoundingClientRect();
      const currX = moveEvent.clientX - rect.left;
      const currY = moveEvent.clientY - rect.top;

      const clampedX = Math.max(0, Math.min(rect.width, currX));
      const clampedY = Math.max(0, Math.min(rect.height, currY));

      const xPercent = parseFloat(((clampedX / rect.width) * 100).toFixed(1));
      const yPercent = parseFloat(((clampedY / rect.height) * 100).toFixed(1));

      // Auto-detect closest side for connector direction
      let position: 'top' | 'bottom' | 'left' | 'right' = 'left';
      const distLeft = xPercent;
      const distRight = 100 - xPercent;
      const distTop = yPercent;
      const distBottom = 100 - yPercent;
      const minDist = Math.min(distLeft, distRight, distTop, distBottom);

      if (minDist === distLeft) position = 'left';
      else if (minDist === distRight) position = 'right';
      else if (minDist === distTop) position = 'top';
      else position = 'bottom';

      setPorts((prev) =>
        prev.map((p) => (p.id === portId ? { ...p, xPercent, yPercent, position } : p))
      );
    };

    const handleMouseUp = () => {
      setDraggingPortId(null);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleAddNewPort = () => {
    const newPort: PortDefinition = {
      id: `port_${Date.now()}`,
      name: `Boquilla ${ports.length + 1}`,
      type: 'target',
      position: 'left',
      xPercent: 50,
      yPercent: 50,
    };
    setPorts([...ports, newPort]);
    setSelectedPortId(newPort.id);
  };

  const handleUpdatePort = (id: string, updates: Partial<PortDefinition>) => {
    setPorts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const handleDeletePort = (id: string) => {
    setPorts((prev) => prev.filter((p) => p.id !== id));
    if (selectedPortId === id) setSelectedPortId(null);
  };

  // Final Save
  const handleSaveAll = () => {
    const canvas = canvasRef.current;
    const finalDataUrl = canvas ? canvas.toDataURL('image/png') : savedDataUrl;

    const customEq: EquipmentDefinition = {
      id: initialEquipment?.id || `custom_eq_${Date.now()}`,
      name: equipmentName.trim() || 'Equipo Personalizado',
      tagPrefix: tagPrefix.trim() || 'EQ-',
      category,
      description: description.trim() || 'Equipo diseñado en Paint.',
      defaultWidth: 115,
      defaultHeight: 95,
      ports,
      customSvg: finalDataUrl,
      svgSymbol: () => null,
    };

    onSaveCustomEquipment(customEq, finalDataUrl, targetNodeId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 select-none">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Paintbrush size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold flex items-center gap-2 leading-tight">
                Diseñador Gráfico de Equipos (Paint & Boquillas)
              </h2>
              <p className="text-[11px] text-slate-300">
                Dibuja o retoca símbolos técnicos y coloca las boquillas de conexión en sus posiciones exactas.
              </p>
            </div>
          </div>

          {/* Step Switcher Buttons */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs">
            <button
              onClick={() => setActiveStep('draw')}
              className={`px-3 py-1 rounded font-semibold transition-all ${
                activeStep === 'draw' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              1. Dibujar Equipo (Paint)
            </button>
            <button
              onClick={handleProceedToPorts}
              className={`px-3 py-1 rounded font-semibold transition-all ${
                activeStep === 'ports' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
            >
              2. Boquillas y Puertos ({ports.length})
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1: DIBUJAR EQUIPO (PAINT) - Kept mounted in DOM to preserve canvas bitmap */}
        <div className={`flex-1 flex overflow-hidden ${activeStep === 'draw' ? '' : 'hidden'}`}>
          {/* Left Toolbar */}
            <div className="w-16 bg-slate-50 border-r border-slate-200 p-2 flex flex-col items-center gap-2 shrink-0">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Tools
              </span>

              {[
                { id: 'select', label: 'Mover / Seleccionar / Copiar', icon: <Move size={16} /> },
                { id: 'pencil', label: 'Lápiz', icon: <Paintbrush size={16} /> },
                { id: 'line', label: 'Línea Libre', icon: <Slash size={16} /> },
                {
                  id: 'ortho_line',
                  label: 'Línea Ortogonal (H/V)',
                  icon: (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M2 14 L2 3 L13 3" />
                    </svg>
                  ),
                },
                { id: 'rectangle', label: 'Cajón', icon: <Square size={16} /> },
                { id: 'circle', label: 'Molino/Cilindro', icon: <Circle size={16} /> },
                { id: 'cone', label: 'Cono/Ciclón', icon: <Triangle size={16} className="rotate-180" /> },
                { id: 'trapezoid', label: 'Chancador', icon: <Sliders size={16} /> },
                { id: 'triangle', label: 'Triángulo', icon: <Triangle size={16} /> },
                { id: 'arrow', label: 'Flecha', icon: <ArrowRight size={16} /> },
                { id: 'text', label: 'Texto', icon: <Type size={16} /> },
                { id: 'eraser', label: 'Borrador', icon: <Eraser size={16} /> },
              ].map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => handleSelectTool(tool.id as DrawingTool)}
                  className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center transition-all ${
                    currentTool === tool.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                  title={tool.label}
                >
                  {tool.icon}
                </button>
              ))}

              <div className="w-8 h-px bg-slate-200 my-1" />

              <button
                onClick={handleUndo}
                className="w-10 h-10 rounded-lg text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-colors"
                title="Deshacer trazo (Ctrl+Z)"
              >
                <Undo2 size={16} />
              </button>
              <button
                onClick={handleClear}
                className="w-10 h-10 rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                title="Limpiar todo el lienzo"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Main Canvas Workspace */}
            <div className="flex-1 flex flex-col bg-slate-100 overflow-hidden">
              {/* Top Controls Bar */}
              <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                {/* Stroke & Fill Colors */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold">Línea:</span>
                    <input
                      type="color"
                      value={strokeColor}
                      onChange={(e) => setStrokeColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0"
                      title="Color de trazo"
                    />
                    <div className="flex gap-1 ml-1">
                      {['#1E293B', '#1E40AF', '#059669', '#DC2626', '#CA8A04'].map((c) => (
                        <button
                          key={c}
                          onClick={() => setStrokeColor(c)}
                          style={{ backgroundColor: c }}
                          className={`w-4 h-4 rounded-full border ${strokeColor === c ? 'ring-2 ring-blue-500 scale-110' : 'border-slate-300'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="h-4 w-px bg-slate-200" />

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold">Relleno:</span>
                    <button
                      onClick={() => setFillColor('transparent')}
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                        fillColor === 'transparent' ? 'bg-blue-50 text-blue-700 border-blue-400' : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      Transp.
                    </button>
                    <input
                      type="color"
                      value={fillColor === 'transparent' ? '#FFFFFF' : fillColor}
                      onChange={(e) => setFillColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border border-slate-300 p-0"
                      title="Color de relleno"
                    />
                  </div>

                  <div className="h-4 w-px bg-slate-200" />

                  {/* Stroke Width */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 font-semibold">Grosor:</span>
                    {[1, 2, 3, 5, 8].map((w) => (
                      <button
                        key={w}
                        onClick={() => setStrokeWidth(w)}
                        className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[11px] border ${
                          strokeWidth === w
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>

                  {currentTool === 'text' && (
                    <input
                      type="text"
                      placeholder="Escribe texto..."
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      className="px-2 py-1 text-xs border border-blue-400 rounded outline-none font-medium w-28"
                    />
                  )}
                </div>

                {/* Center / Right Controls: Zoom & Selection Actions & Next Step */}
                <div className="flex items-center gap-3">
                  {/* Selection Action Pill when an object is selected */}
                  {selection && (
                    <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-lg animate-in fade-in">
                      <span className="text-[11px] font-bold text-blue-800">Objeto:</span>
                      <button
                        onClick={duplicateSelection}
                        className="flex items-center gap-1 px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold shadow-2xs transition-colors"
                        title="Duplicar / Copiar objeto (Ctrl+D)"
                      >
                        <Copy size={11} />
                        <span>Copiar</span>
                      </button>
                      <button
                        onClick={commitSelection}
                        className="flex items-center gap-1 px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-bold shadow-2xs transition-colors"
                        title="Fijar en lienzo (Esc)"
                      >
                        <Check size={11} />
                        <span>Fijar</span>
                      </button>
                      <button
                        onClick={deleteSelection}
                        className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                        title="Eliminar objeto (Delete)"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs">
                    <button
                      onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))}
                      className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition-colors"
                      title="Reducir Zoom"
                    >
                      <ZoomOut size={13} />
                    </button>
                    <button
                      onClick={() => setZoom(1)}
                      className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-700 hover:bg-slate-200 rounded transition-colors min-w-[42px] text-center"
                      title="Restablecer Zoom (100%)"
                    >
                      {Math.round(zoom * 100)}%
                    </button>
                    <button
                      onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.25) * 100) / 100))}
                      className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition-colors"
                      title="Aumentar Zoom"
                    >
                      <ZoomIn size={13} />
                    </button>
                  </div>

                  {/* Right Step Navigation */}
                  <button
                    onClick={handleProceedToPorts}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <span>Siguiente: Configurar Boquillas</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Drawing Board Area with Zoom & Scroll */}
              <div
                ref={drawingBoardRef}
                className="flex-1 flex items-center justify-center p-8 overflow-auto"
              >
                <div
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: 'transform 0.1s ease-out',
                  }}
                  className="relative bg-white border-2 border-slate-300 rounded-lg shadow-xl"
                >
                  {/* Grid pattern background */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                      backgroundSize: '16px 16px',
                    }}
                  />

                  <canvas
                    ref={canvasRef}
                    width={460}
                    height={380}
                    onMouseDown={startDraw}
                    onMouseMove={drawMove}
                    onMouseUp={endDraw}
                    onMouseLeave={endDraw}
                    className={`${currentTool === 'select' ? 'cursor-default' : 'cursor-crosshair'} relative z-10 block`}
                  />

                  {/* Marquee Box preview while dragging to select */}
                  {marqueeBox && (
                    <div
                      style={{
                        left: `${marqueeBox.x}px`,
                        top: `${marqueeBox.y}px`,
                        width: `${marqueeBox.w}px`,
                        height: `${marqueeBox.h}px`,
                      }}
                      className="absolute border-2 border-dashed border-blue-500 bg-blue-500/15 pointer-events-none z-20"
                    />
                  )}

                  {/* Floating Selection Box with Move & Duplicate Actions */}
                  {selection && (
                    <div
                      style={{
                        left: `${selection.x}px`,
                        top: `${selection.y}px`,
                        width: `${selection.width}px`,
                        height: `${selection.height}px`,
                      }}
                      className="absolute z-20 border-2 border-blue-500 border-dashed bg-blue-500/10 cursor-move group select-none shadow-md"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        startDraw(e as any);
                      }}
                    >
                      {/* Floating Canvas preview of the moving object */}
                      <canvas
                        ref={floatingCanvasRef}
                        width={selection.width}
                        height={selection.height}
                        className="w-full h-full pointer-events-none block"
                      />

                      {/* Floating Action Menu */}
                      <div
                        className="absolute -top-8 left-0 flex items-center gap-1 bg-slate-900 text-white px-2 py-0.5 rounded-md shadow-xl text-[10px] whitespace-nowrap z-30"
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={duplicateSelection}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-800 text-emerald-400 font-bold transition-colors"
                          title="Duplicar / Copiar objeto (Ctrl+D)"
                        >
                          <Copy size={11} />
                          <span>Copiar</span>
                        </button>
                        <div className="w-px h-2.5 bg-slate-700" />
                        <button
                          onClick={commitSelection}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-800 text-blue-300 font-semibold transition-colors"
                          title="Fijar en lienzo (Esc)"
                        >
                          <Check size={11} />
                          <span>Fijar</span>
                        </button>
                        <div className="w-px h-2.5 bg-slate-700" />
                        <button
                          onClick={deleteSelection}
                          className="p-1 rounded hover:bg-red-600 text-red-400 hover:text-white transition-colors"
                          title="Eliminar objeto (Delete)"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        {/* STEP 2: CONFIGURAR BOQUILLAS Y PUERTOS DE AGARRE */}
        <div className={`flex-1 flex overflow-hidden ${activeStep === 'ports' ? '' : 'hidden'}`}>
          {/* Interactive Preview Canvas with Draggable Ports */}
            <div className="flex-1 flex flex-col bg-slate-100 p-4 overflow-auto items-center justify-center">
              <div className="text-center mb-2 flex items-center justify-between w-full max-w-[460px]">
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-700 block">
                    Coloca las Boquillas de Entrada y Salida
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Arrastra los puntos numerados para reubicarlos. Pulsa "+ Nueva Boquilla" para crear más.
                  </span>
                </div>
                <button
                  onClick={handleAddNewPort}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors shrink-0"
                  title="Añadir una nueva boquilla al equipo"
                >
                  <Plus size={13} />
                  <span>Nueva Boquilla</span>
                </button>
              </div>

              <div
                ref={previewRef}
                onClick={() => setSelectedPortId(null)}
                className="relative bg-white border-2 border-blue-500 rounded-lg shadow-xl overflow-hidden cursor-default"
                style={{ width: 460, height: 380 }}
              >
                {/* The drawing rendered as image */}
                {savedDataUrl ? (
                  <img
                    src={savedDataUrl}
                    alt="Dibujo del equipo"
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                    Sin dibujo capturado
                  </div>
                )}

                {/* Connection Ports on top */}
                {ports.map((port, idx) => {
                  const isSelected = selectedPortId === port.id;
                  const isDragging = draggingPortId === port.id;
                  const isSource = port.type === 'source';
                  const isTarget = port.type === 'target';

                  return (
                    <div
                      key={port.id}
                      onMouseDown={(e) => handlePortMouseDown(e, port.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPortId(port.id);
                      }}
                      style={{
                        position: 'absolute',
                        left: `${port.xPercent}%`,
                        top: `${port.yPercent}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white shadow-md cursor-grab active:cursor-grabbing transition-transform z-20 border-2 border-white select-none ${
                        isSelected || isDragging
                          ? 'ring-2 ring-blue-600 scale-125'
                          : 'hover:scale-110'
                      } ${
                        isSource
                          ? 'bg-blue-600'
                          : isTarget
                          ? 'bg-emerald-600'
                          : 'bg-purple-600'
                      }`}
                      title={`${port.name} (${port.type === 'target' ? 'Entrada' : port.type === 'source' ? 'Salida' : 'Ambos'}) - Arrastra para reubicar`}
                    >
                      {idx + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Ports & Metadata Config Panel */}
            <div className="w-80 bg-white border-l border-slate-200 p-4 flex flex-col justify-between overflow-y-auto space-y-4">
              <div className="space-y-3.5">
                {/* Equipment Info */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Identificación del Equipo
                  </span>

                  <div>
                    <label className="text-[10px] text-slate-500 block mb-0.5">Nombre del Equipo</label>
                    <input
                      type="text"
                      value={equipmentName}
                      onChange={(e) => setEquipmentName(e.target.value)}
                      placeholder="Ej. Molino Especial 38ft"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-semibold text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-500 block mb-0.5">Prefijo / Tag</label>
                      <input
                        type="text"
                        value={tagPrefix}
                        onChange={(e) => setTagPrefix(e.target.value)}
                        placeholder="ML-"
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-mono font-bold text-blue-900 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 block mb-0.5">Categoría</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-blue-500"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Ports List */}
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                      Boquillas ({ports.length})
                    </span>
                    <button
                      onClick={handleAddNewPort}
                      className="text-blue-600 hover:text-blue-700 text-[11px] font-semibold flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>+ Nueva Boquilla</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                    {ports.map((port, idx) => {
                      const isSelected = selectedPortId === port.id;
                      return (
                        <div
                          key={port.id}
                          onClick={() => setSelectedPortId(port.id)}
                          className={`p-2 rounded-lg border text-xs space-y-1.5 transition-all cursor-pointer ${
                            isSelected ? 'bg-blue-50/60 border-blue-400 shadow-xs' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                              <span className="w-4 h-4 rounded-full bg-slate-800 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                value={port.name}
                                onChange={(e) => handleUpdatePort(port.id, { name: e.target.value })}
                                className="font-semibold text-slate-800 bg-transparent outline-none w-full text-xs"
                              />
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePort(port.id);
                              }}
                              className="text-slate-400 hover:text-red-600 p-0.5 rounded transition-colors"
                              title="Eliminar boquilla"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                            <div>
                              <span className="text-slate-400 block">Tipo</span>
                              <select
                                value={port.type}
                                onChange={(e) => handleUpdatePort(port.id, { type: e.target.value as any })}
                                className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-[10px] outline-none"
                              >
                                <option value="target">Entrada (Feed)</option>
                                <option value="source">Salida (Discharge)</option>
                                <option value="both">Entrada / Salida</option>
                              </select>
                            </div>

                            <div>
                              <span className="text-slate-400 block">Lado</span>
                              <select
                                value={port.position}
                                onChange={(e) => handleUpdatePort(port.id, { position: e.target.value as any })}
                                className="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-[10px] outline-none"
                              >
                                <option value="left">Izquierda</option>
                                <option value="right">Derecha</option>
                                <option value="top">Arriba</option>
                                <option value="bottom">Abajo</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
                <button
                  onClick={handleSaveAll}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Save size={14} />
                  <span>
                    {targetNodeId ? 'Actualizar Equipo en Lienzo' : 'Guardar en Biblioteca de Equipos'}
                  </span>
                </button>

                <button
                  onClick={() => setActiveStep('draw')}
                  className="w-full py-1 text-slate-500 hover:text-slate-700 text-[11px] font-medium transition-colors"
                >
                  ← Volver al modo Dibujo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};
