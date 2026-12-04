import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  Hammer,
  Cog,
  Filter,
  Layers,
  Magnet,
  Disc,
  Minimize2,
  Grid,
  Droplets,
  Truck,
  Activity,
  FlaskConical,
  Database,
  Wrench,
  Gauge,
  PlusSquare,
  Plus,
  Target,
  Shapes,
  Waypoints,
  Square,
  Circle,
  Triangle,
  Diamond,
  CheckCircle2,
  Star,
  ArrowRight,
  MessageSquare,
  Image as ImageIcon,
  Upload,
  Link as LinkIcon,
  Trash2,
  FileImage,
  Table as TableIcon,
  Calculator,
  Paintbrush,
  Type,
  Flame,
} from 'lucide-react';
import { CATEGORIES, EQUIPMENT_CATALOG, STREAM_TYPES } from '../../data/equipmentCatalog';
import { EquipmentCategory, EquipmentDefinition, ShapeType, StreamType } from '../../types/equipment';

interface EquipmentLibraryProps {
  onAddEquipment: (equipment: EquipmentDefinition) => void;
  onAddShape?: (shapeType: ShapeType) => void;
  onAddImage?: (src: string, name?: string) => void;
  onAddTable?: (preset: { rows: number; cols: number; title: string; data?: Record<string, string> }) => void;
  onAddTitleBlock?: () => void;
  onEditPorts?: (equipment: EquipmentDefinition) => void;
  onOpenDesigner?: (equipment?: EquipmentDefinition) => void;
  activeStreamType?: StreamType;
  onSelectStreamType?: (streamType: StreamType) => void;
  onAddStreamTag?: (streamType: StreamType, dashStyle?: 'solid' | 'dashed' | 'dotted', customTitle?: string) => void;
}

export const EquipmentLibrary: React.FC<EquipmentLibraryProps> = ({
  onAddEquipment,
  onAddShape,
  onAddImage,
  onAddTable,
  onAddTitleBlock,
  onEditPorts,
  onOpenDesigner,
  activeStreamType = 'slurry',
  onSelectStreamType,
  onAddStreamTag,
}) => {
  const [activeTab, setActiveTab] = useState<'equipment' | 'lines' | 'shapes' | 'images' | 'tables'>('equipment');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedShapeCategory, setSelectedShapeCategory] = useState<string>('all');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [streamDashStyle, setStreamDashStyle] = useState<'solid' | 'dashed' | 'dotted'>('solid');
  const [imageUrl, setImageUrl] = useState('');
  const [customTableRows, setCustomTableRows] = useState(3);
  const [customTableCols, setCustomTableCols] = useState(2);
  const [customTableTitle, setCustomTableTitle] = useState('Balance de Proceso');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stored user images in localStorage
  const [userImages, setUserImages] = useState<{ id: string; name: string; src: string; date: string }[]>(() => {
    try {
      const stored = localStorage.getItem('metalflow-user-images');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    // Default initial sample assets
    return [
      {
        id: 'sample_p_id',
        name: 'Símbolo P&ID Planta',
        src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120" viewBox="0 0 200 120"><rect width="200" height="120" fill="%23f8fafc" stroke="%233b82f6" stroke-width="2" stroke-dasharray="4" rx="6"/><text x="100" y="45" font-family="sans-serif" font-size="12" font-weight="bold" fill="%231e40af" text-anchor="middle">DIAGRAMA P&amp;ID</text><text x="100" y="70" font-family="sans-serif" font-size="10" fill="%2364748b" text-anchor="middle">Área 3100 - Flotación</text><circle cx="40" cy="90" r="12" fill="%23e2e8f0" stroke="%23334155"/><circle cx="160" cy="90" r="12" fill="%23e2e8f0" stroke="%23334155"/></svg>',
        date: 'Predefinido',
      },
      {
        id: 'sample_legend',
        name: 'Leyenda de Proceso',
        src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="180" height="100" viewBox="0 0 180 100"><rect width="180" height="100" fill="%23ffffff" stroke="%23cbd5e1" stroke-width="1.5" rx="4"/><text x="15" y="25" font-family="sans-serif" font-size="11" font-weight="bold" fill="%230f172a">LEYENDA</text><line x1="15" y1="45" x2="50" y2="45" stroke="%23374151" stroke-width="3"/><text x="60" y="49" font-family="sans-serif" font-size="10" fill="%23334155">Pulpa (Slurry)</text><line x1="15" y1="70" x2="50" y2="70" stroke="%230284c7" stroke-width="2"/><text x="60" y="74" font-family="sans-serif" font-size="10" fill="%23334155">Agua Recuperada</text></svg>',
        date: 'Predefinido',
      },
    ];
  });

  const saveUserImages = (images: { id: string; name: string; src: string; date: string }[]) => {
    setUserImages(images);
    try {
      localStorage.setItem('metalflow-user-images', JSON.stringify(images));
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const src = loadEvt.target?.result as string;
      if (!src) return;

      const newImg = {
        id: `img_${Date.now()}`,
        name: file.name,
        src,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const updated = [newImg, ...userImages];
      saveUserImages(updated);
      if (onAddImage) {
        onAddImage(src, file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddUrlImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;

    const newImg = {
      id: `img_${Date.now()}`,
      name: 'Imagen Web',
      src: imageUrl.trim(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [newImg, ...userImages];
    saveUserImages(updated);
    if (onAddImage) {
      onAddImage(newImg.src, newImg.name);
    }
    setImageUrl('');
  };

  const handleDeleteUserImage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = userImages.filter((img) => img.id !== id);
    saveUserImages(updated);
  };

  // Categories open/close state: ALL collapsed by default so user sees clean list and opens what they need
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  const allCategoriesOpen = useMemo(
    () => CATEGORIES.every((c) => !!openCategories[c.id]),
    [openCategories]
  );

  const handleToggleAllCategories = () => {
    if (allCategoriesOpen) {
      setOpenCategories({});
    } else {
      const next: Record<string, boolean> = {};
      CATEGORIES.forEach((c) => {
        next[c.id] = true;
      });
      setOpenCategories(next);
    }
  };

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const getCategoryIcon = (iconName: string) => {
    const props = { size: 15, className: 'text-slate-600' };
    switch (iconName) {
      case 'Hammer': return <Hammer {...props} />;
      case 'Cog': return <Cog {...props} />;
      case 'Filter': return <Filter {...props} />;
      case 'Layers': return <Layers {...props} />;
      case 'Magnet': return <Magnet {...props} />;
      case 'Disc': return <Disc {...props} />;
      case 'Minimize2': return <Minimize2 {...props} />;
      case 'Grid': return <Grid {...props} />;
      case 'Droplets': return <Droplets {...props} />;
      case 'Truck': return <Truck {...props} />;
      case 'Activity': return <Activity {...props} />;
      case 'FlaskConical': return <FlaskConical {...props} />;
      case 'Database': return <Database {...props} />;
      case 'Wrench': return <Wrench {...props} />;
      case 'Gauge': return <Gauge {...props} />;
      case 'Flame': return <Flame {...props} />;
      default: return <PlusSquare {...props} />;
    }
  };

  const filteredEquipment = useMemo(() => {
    if (!searchTerm.trim()) return EQUIPMENT_CATALOG;
    const term = searchTerm.toLowerCase();
    return EQUIPMENT_CATALOG.filter(
      (eq) =>
        eq.name.toLowerCase().includes(term) ||
        eq.tagPrefix.toLowerCase().includes(term) ||
        eq.description.toLowerCase().includes(term) ||
        eq.category.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  const onDragStartEquipment = (event: React.DragEvent, eq: EquipmentDefinition) => {
    event.dataTransfer.setData('application/metalflow-equipment', eq.id);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragStartShape = (event: React.DragEvent, shapeType: ShapeType) => {
    event.dataTransfer.setData('application/metalflow-shape', shapeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragStartStream = (event: React.DragEvent, streamType: StreamType) => {
    event.dataTransfer.setData('application/metalflow-stream', JSON.stringify({ streamType, dashStyle: streamDashStyle }));
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragStartImage = (event: React.DragEvent, src: string, name: string) => {
    event.dataTransfer.setData('application/metalflow-image', JSON.stringify({ src, name }));
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragStartTable = (
    event: React.DragEvent,
    preset: { rows: number; cols: number; title: string; data?: Record<string, string> }
  ) => {
    event.dataTransfer.setData('application/metalflow-table', JSON.stringify(preset));
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragStartTitleBlock = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/metalflow-titleblock', 'default');
    event.dataTransfer.effectAllowed = 'move';
  };

  interface TablePresetDef {
    title: string;
    rows: number;
    cols: number;
    desc: string;
    data: Record<string, string>;
  }

  const TABLE_PRESETS: TablePresetDef[] = [
    {
      title: 'Cajetín 2×2 (Básico)',
      rows: 2,
      cols: 2,
      desc: 'Parámetro y Valor directo',
      data: {
        A1: 'Flujo Alimentación',
        B1: '3,800 t/h',
        A2: 'Ley de Cu',
        B2: '0.85%',
      },
    },
    {
      title: 'Balance 3×2 (Con Fórmulas)',
      rows: 3,
      cols: 2,
      desc: 'Flujo, agua y relación L/S calculada',
      data: {
        A1: 'Mineral Seco (t/h)',
        B1: '1200',
        A2: 'Agua Proceso (m³/h)',
        B2: '600',
        A3: 'Relación L/S',
        B3: '=B2/B1',
      },
    },
    {
      title: 'Cajetín 4×2 (Circuito Molienda)',
      rows: 4,
      cols: 2,
      desc: 'Potencia, bolas y recirculación',
      data: {
        A1: 'Potencia Molino (kW)',
        B1: '16500',
        A2: 'Nivel de Bolas (%)',
        B2: '35',
        A3: 'Carga Circulante (%)',
        B3: '350',
        A4: 'P80 Producto (µm)',
        B4: '180',
      },
    },
    {
      title: 'Cajetín 3×3 (Balance 3 Corrientes)',
      rows: 3,
      cols: 3,
      desc: 'Matriz de Alim., Conc. y Relave',
      data: {
        A1: 'Corriente',
        B1: 'TMSPD',
        C1: 'Ley %Cu',
        A2: 'Alimentación',
        B2: '100000',
        C2: '0.82',
        A3: 'Concentrado',
        B3: '2800',
        C3: '28.5',
      },
    },
    {
      title: 'Cajetín 2×4 (4 Columnas)',
      rows: 2,
      cols: 4,
      desc: 'Resumen horizontal de flujo',
      data: {
        A1: 'Flujo t/h',
        B1: '% Sólidos',
        C1: 'Densidad',
        D1: 'P80 µm',
        A2: '2450',
        B2: '65%',
        C2: '1.68',
        D2: '150',
      },
    },
  ];

  // Shapes catalog categorized for Flowcharts, Brainstorming, Geometric blocks, and Technical brackets
  const SHAPES_CATALOG: { type: ShapeType; name: string; icon: React.ReactNode; desc: string; category: string }[] = [
    // 1. Estándar & Brainstorming (Notas Adhesivas)
    {
      type: 'text',
      name: 'Cuadro de Texto',
      icon: <Type size={22} className="text-blue-600" />,
      desc: 'Texto libre o etiqueta de proceso',
      category: 'Notas Adhesivas / Brainstorming',
    },
    {
      type: 'sticky_note',
      name: 'Post-It Amarillo',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 3 L21 3 L21 16 L16 21 L3 21 Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <path d="M16 16 L21 16 L16 21 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      ),
      desc: 'Nota adhesiva clásica para ideas y anotaciones',
      category: 'Notas Adhesivas / Brainstorming',
    },
    {
      type: 'sticky_note_blue',
      name: 'Post-It Azul',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 3 L21 3 L21 16 L16 21 L3 21 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M16 16 L21 16 L16 21 Z" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.5" />
        </svg>
      ),
      desc: 'Nota adhesiva azul para observaciones técnicas',
      category: 'Notas Adhesivas / Brainstorming',
    },
    {
      type: 'sticky_note_green',
      name: 'Post-It Verde',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 3 L21 3 L21 16 L16 21 L3 21 Z" fill="#BBF7D0" stroke="#16A34A" strokeWidth="1.5" />
          <path d="M16 16 L21 16 L16 21 Z" fill="#86EFAC" stroke="#16A34A" strokeWidth="1.5" />
        </svg>
      ),
      desc: 'Nota adhesiva verde para mejoras y criterios OK',
      category: 'Notas Adhesivas / Brainstorming',
    },
    {
      type: 'sticky_note_pink',
      name: 'Post-It Rosa',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 3 L21 3 L21 16 L16 21 L3 21 Z" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.5" />
          <path d="M16 16 L21 16 L16 21 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
        </svg>
      ),
      desc: 'Nota adhesiva rosa para advertencias o dudas',
      category: 'Notas Adhesivas / Brainstorming',
    },
    {
      type: 'lightning',
      name: 'Rayo Disparador ⚡',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <polygon points="14 2 4 13 11 13 8 22 20 10 13 10" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ),
      desc: 'Evento detonante o interlock eléctrico',
      category: 'Notas Adhesivas / Brainstorming',
    },

    // 2. Diagrama de Flujo (Flowchart)
    {
      type: 'flow_decision',
      name: 'Decisión (Rombo)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="12 3 21 12 12 21 3 12" />
        </svg>
      ),
      desc: 'Punto de decisión lógica o bifurcación',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_document',
      name: 'Documento Técnico',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <path d="M3 4 L21 4 L21 17 C 16 14 11 20 5 17 C 4 16.5 3 17 3 17 Z" />
        </svg>
      ),
      desc: 'Reporte, protocolo o documentación técnica',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_database',
      name: 'Base de Datos / Tanque',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <ellipse cx="12" cy="6" rx="8" ry="3" />
          <path d="M4 6 L4 18 C 4 21 20 21 20 18 L20 6" />
        </svg>
      ),
      desc: 'Almacenamiento de datos, historiador SCADA o depósito',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_predefined',
      name: 'Proceso Predefinido',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="16" rx="1" />
          <line x1="7" y1="4" x2="7" y2="20" />
          <line x1="17" y1="4" x2="17" y2="20" />
        </svg>
      ),
      desc: 'Subproceso o rutina estandarizada',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_data',
      name: 'Datos E/S (Paralelogramo)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="6 5 22 5 18 19 2 19" />
        </svg>
      ),
      desc: 'Entrada o salida de información/ensayos',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_delay',
      name: 'Retardo / Espera (D)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <path d="M3 4 L14 4 C 18 4 21 7 21 12 C 21 17 18 20 14 20 L3 20 Z" />
        </svg>
      ),
      desc: 'Tiempo de retención, espera o retraso en circuito',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_manual_input',
      name: 'Entrada Manual',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="3 8 21 4 21 20 3 20" />
        </svg>
      ),
      desc: 'Ajuste manual de operador o dosificación manual',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_connector',
      name: 'Conector de Unión',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8" />
        </svg>
      ),
      desc: 'Salto de flujo a otro punto del diagrama',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_sum',
      name: 'Unión de Suma (+)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8" />
          <line x1="12" y1="4" x2="12" y2="20" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
      ),
      desc: 'Suma de caudales o convergencia de variables',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_or',
      name: 'Unión Lógica (X)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8" />
          <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
          <line x1="6.5" y1="17.5" x2="17.5" y2="6.5" />
        </svg>
      ),
      desc: 'OR lógico o bifurcación excluyente',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_offpage',
      name: 'Conector Fuera de Página',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="4 3 20 3 20 15 12 21 4 15" />
        </svg>
      ),
      desc: 'Continuación del flowsheet en otra lámina/plano',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_display',
      name: 'Pantalla / HMI',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <path d="M6 4 L19 4 C 22 8 22 16 19 20 L6 20 L2 12 Z" />
        </svg>
      ),
      desc: 'Indicador visual en sala de control o HMI',
      category: 'Diagrama de Flujo (Flowchart)',
    },
    {
      type: 'flow_internal_storage',
      name: 'Almacenamiento Interno',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="16" />
          <line x1="7" y1="4" x2="7" y2="20" />
          <line x1="3" y1="8" x2="21" y2="8" />
        </svg>
      ),
      desc: 'Buffer o memoria intermedia de proceso',
      category: 'Diagrama de Flujo (Flowchart)',
    },

    // 3. Figuras Geométricas y Bloques
    {
      type: 'cloud',
      name: 'Nube de Revisión ☁',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0284C7" strokeWidth="1.8">
          <path
            d="M6.5 17.5 C4 17.5 2 15.5 2 13 C2 10.8 3.8 9 6 9 C6.5 6.5 8.8 4.5 11.5 4.5 C14 4.5 16.2 6.2 16.8 8.5 C17.3 8.2 18 8 18.8 8 C20.8 8 22.5 9.7 22.5 11.8 C22.5 12.2 22.4 12.6 22.3 13 C22.8 13.5 23 14.2 23 15 C23 16.7 21.7 18 20 18 L6.5 18 Z"
            fill="#F0F9FF"
          />
        </svg>
      ),
      desc: 'Nube para revisiones, cambios o lluvia de ideas',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'pentagon',
      name: 'Pentágono',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="12 2 22 9.5 18 22 6 22 2 9.5" />
        </svg>
      ),
      desc: 'Polígono de 5 lados para clasificación o bloques',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'hexagon',
      name: 'Hexágono',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="6 3 18 3 23 12 18 21 6 21 1 12" />
        </svg>
      ),
      desc: 'Polígono de 6 lados para preparación o celdas',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'octagon',
      name: 'Octágono',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
          <polygon points="7.5 2 16.5 2 22 7.5 22 16.5 16.5 22 7.5 22 2 16.5 2 7.5" />
        </svg>
      ),
      desc: 'Polígono de 8 lados para paradas de emergencia o alarmas',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'cross',
      name: 'Cruz Técnica (+)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="1.8">
          <polygon points="9 2 15 2 15 9 22 9 22 15 15 15 15 22 9 22 9 15 2 15 2 9 9 9" fill="#FEF2F2" />
        </svg>
      ),
      desc: 'Cruz de seguridad, primeros auxilios o adición',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_right',
      name: 'Flecha Bloque Derecha ⇒',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="2 8 14 8 14 3 22 12 14 21 14 16 2 16" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Flecha gruesa hacia la derecha',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_left',
      name: 'Flecha Bloque Izquierda ⇐',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="22 8 10 8 10 3 2 12 10 21 10 16 22 16" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Flecha gruesa hacia la izquierda / recirculación',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_up',
      name: 'Flecha Bloque Arriba ⇑',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="8 22 8 10 3 10 12 2 21 10 16 10 16 22" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Flecha gruesa hacia arriba / rebose',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_down',
      name: 'Flecha Bloque Abajo ⇓',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="8 2 16 2 16 14 21 14 12 22 3 14 8 14" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Flecha gruesa hacia abajo / descarga de fondo',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_double_h',
      name: 'Flecha Doble Horiz. ⇔',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="2 12 7 5 7 9 17 9 17 5 22 12 17 19 17 15 7 15 7 19" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Flujo bidireccional o intercambio',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'arrow_block_double_v',
      name: 'Flecha Doble Vert. ⇕',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="12 2 19 7 15 7 15 17 19 17 12 22 5 17 9 17 9 7 5 7" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Ajuste vertical o doble sentido',
      category: 'Figuras Geométricas y Bloques',
    },
    {
      type: 'chevron',
      name: 'Puntero Chevron ⭆',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1E293B" strokeWidth="1.8">
          <polygon points="2 3 17 3 22 12 17 21 2 21 7 12" fill="#E2E8F0" />
        </svg>
      ),
      desc: 'Chevron de etapas sucesivas de proceso',
      category: 'Figuras Geométricas y Bloques',
    },

    // 4. Llaves y Corchetes Técnicos
    {
      type: 'curly_bracket_left',
      name: 'Llave Izquierda {',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
          <path d="M18 3 C10 3 9 10 5 12 C9 14 10 21 18 21" />
        </svg>
      ),
      desc: 'Llave vertical izquierda para agrupar equipos o vendors',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'curly_bracket_right',
      name: 'Llave Derecha }',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
          <path d="M6 3 C14 3 15 10 19 12 C15 14 14 21 6 21" />
        </svg>
      ),
      desc: 'Llave vertical derecha para encerrar equipos',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'curly_bracket_top',
      name: 'Llave Superior {',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
          <path d="M3 18 C3 10 10 9 12 5 C14 9 21 10 21 18" />
        </svg>
      ),
      desc: 'Llave horizontal superior para títulos de clusters',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'curly_bracket_bottom',
      name: 'Llave Inferior }',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
          <path d="M3 6 C3 14 10 15 12 19 C14 15 21 14 21 6" />
        </svg>
      ),
      desc: 'Llave horizontal inferior para títulos',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'bracket_left',
      name: 'Corchete Izquierdo [',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="square">
          <path d="M16 4 L8 4 L8 20 L16 20" />
        </svg>
      ),
      desc: 'Corchete cuadrado técnico izquierdo',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'bracket_right',
      name: 'Corchete Derecho ]',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="square">
          <path d="M8 4 L16 4 L16 20 L8 20" />
        </svg>
      ),
      desc: 'Corchete cuadrado técnico derecho',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'parenthesis_left',
      name: 'Paréntesis Izquierdo (',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round">
          <path d="M16 3 C8 8 8 16 16 21" />
        </svg>
      ),
      desc: 'Paréntesis curvado izquierdo',
      category: 'Llaves y Corchetes Técnicos',
    },
    {
      type: 'parenthesis_right',
      name: 'Paréntesis Derecho )',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round">
          <path d="M8 3 C16 8 16 16 8 21" />
        </svg>
      ),
      desc: 'Paréntesis curvado derecho',
      category: 'Llaves y Corchetes Técnicos',
    },

    // 5. Formas de Proceso
    {
      type: 'pill',
      name: 'Cápsula de Proceso (Pill)',
      icon: (
        <div className="w-10 h-5 rounded-full bg-blue-600 border border-blue-700 flex items-center justify-center">
          <span className="text-[7px] text-white font-bold">Proceso</span>
        </div>
      ),
      desc: 'Etiqueta cápsula (ej. Disposición Directa, Make Up 0.8)',
      category: 'Formas de Proceso',
    },
    {
      type: 'rounded_rectangle',
      name: 'Rectángulo Redondeado',
      icon: <div className="w-8 h-5 rounded-md border-2 border-slate-700 bg-slate-100" />,
      desc: 'Caja o tarjeta de proceso con esquinas suaves',
      category: 'Formas de Proceso',
    },
    {
      type: 'rectangle',
      name: 'Límite de Batería / Área',
      icon: <Square size={22} className="text-slate-700" />,
      desc: 'Delimitar circuitos o etapas con texto interno',
      category: 'Formas de Proceso',
    },
    {
      type: 'circle',
      name: 'Nodo / Instrumentación',
      icon: <Circle size={22} className="text-slate-700" />,
      desc: 'Tags de control o balanza',
      category: 'Formas de Proceso',
    },
    {
      type: 'triangle',
      name: 'Stockpile / Pila Mineral',
      icon: <Triangle size={22} className="text-slate-700" />,
      desc: 'Pila de acopio o tolva',
      category: 'Formas de Proceso',
    },
    {
      type: 'diamond',
      name: 'Punto de Decisión / Válvula',
      icon: <Diamond size={22} className="text-slate-700" />,
      desc: 'Derivación o criterio',
      category: 'Formas de Proceso',
    },
    {
      type: 'check',
      name: 'Aprobado Metalúrgico',
      icon: <CheckCircle2 size={22} className="text-emerald-600" />,
      desc: 'Control de calidad aprobado',
      category: 'Formas de Proceso',
    },
    {
      type: 'star',
      name: 'Hito / Punto Crítico',
      icon: <Star size={22} className="text-amber-500" />,
      desc: 'Punto crítico de control',
      category: 'Formas de Proceso',
    },
    {
      type: 'arrow_right',
      name: 'Flecha de Dirección',
      icon: <ArrowRight size={22} className="text-blue-600" />,
      desc: 'Indicar sentido de flujo',
      category: 'Formas de Proceso',
    },
    {
      type: 'callout',
      name: 'Globo de Nota / Callout',
      icon: <MessageSquare size={22} className="text-amber-600" />,
      desc: 'Nota o llamada con flecha',
      category: 'Formas de Proceso',
    },
  ];

  return (
    <div className="w-full bg-white flex flex-col h-full select-none shadow-sm">
      {/* Tab Switcher: 5 equal columns with compact layout so all tabs (including Cajetines) are 100% visible */}
      <div className="grid grid-cols-5 border-b border-slate-200 bg-slate-100 p-1 gap-1 shrink-0">
        <button
          onClick={() => setActiveTab('equipment')}
          className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-colors ${
            activeTab === 'equipment'
              ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Biblioteca de Equipos Metalúrgicos"
        >
          <Cog size={13} className="shrink-0" />
          <span className="truncate">Equipos</span>
        </button>

        <button
          onClick={() => setActiveTab('lines')}
          className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-colors ${
            activeTab === 'lines'
              ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Líneas y Corrientes de Proceso"
        >
          <Waypoints size={13} className="shrink-0" />
          <span className="truncate">Líneas</span>
        </button>

        <button
          onClick={() => setActiveTab('shapes')}
          className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-colors ${
            activeTab === 'shapes'
              ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Formas y Símbolos de Diagrama"
        >
          <Shapes size={13} className="shrink-0" />
          <span className="truncate">Formas</span>
        </button>

        <button
          onClick={() => setActiveTab('images')}
          className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-colors ${
            activeTab === 'images'
              ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Subir y Adjuntar Imágenes"
        >
          <ImageIcon size={13} className="shrink-0" />
          <span className="truncate">Imágenes</span>
        </button>

        <button
          onClick={() => setActiveTab('tables')}
          className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 transition-colors ${
            activeTab === 'tables'
              ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
          }`}
          title="Cajetines y Tablas Tipo Excel con Fórmulas"
        >
          <TableIcon size={13} className="shrink-0" />
          <span className="truncate">Cajetines</span>
        </button>
      </div>

      {/* TAB 1: EQUIPOS */}
      {activeTab === 'equipment' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header & Search */}
          <div className="p-2.5 border-b border-slate-200 bg-slate-50">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar equipo (molino, celda, ciclón...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder:text-slate-400"
              />
            </div>
            <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-500">
              <span>Haz clic en una categoría para abrir</span>
              <button
                type="button"
                onClick={handleToggleAllCategories}
                className="text-blue-700 hover:text-blue-900 font-semibold hover:underline cursor-pointer"
              >
                {allCategoriesOpen ? 'Minimizar todo' : 'Abrir todo'}
              </button>
            </div>

            {/* Crear en Paint Button */}
            <button
              onClick={() => onOpenDesigner && onOpenDesigner()}
              className="mt-2 w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              title="Dibuja un nuevo equipo desde cero con herramientas Paint"
            >
              <Paintbrush size={13} />
              <span>+ Crear Equipo en Paint</span>
            </button>
          </div>

          {/* Categories & Equipment Accordion */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {CATEGORIES.map((cat) => {
              const itemsInCat = filteredEquipment.filter((eq) => eq.category === cat.id);
              if (searchTerm && itemsInCat.length === 0) return null;

              const isOpen = searchTerm ? true : !!openCategories[cat.id];

              return (
                <div key={cat.id} className="bg-white">
                  <button
                    onClick={() => toggleCategory(cat.id)}
                    className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(cat.iconName)}
                      <span className="text-xs font-semibold text-slate-700">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 bg-slate-100 rounded">
                        {itemsInCat.length}
                      </span>
                      {isOpen ? (
                        <ChevronDown size={14} className="text-slate-400" />
                      ) : (
                        <ChevronRight size={14} className="text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="p-2 grid grid-cols-2 gap-2 bg-slate-50/50">
                      {itemsInCat.map((eq) => (
                        <div
                          key={eq.id}
                          draggable
                          onDragStart={(e) => onDragStartEquipment(e, eq)}
                          onClick={() => onAddEquipment(eq)}
                          className="group flex flex-col items-center justify-between p-2 bg-white rounded border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-grab active:cursor-grabbing transition-all relative"
                          title={`${eq.name}\n${eq.description}\nArrastra al lienzo o haz clic para agregar`}
                        >
                          {/* Quick Actions at Top Right */}
                          <div className="absolute top-1 right-1 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            {onOpenDesigner && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenDesigner(eq);
                                }}
                                className="bg-slate-100 text-slate-700 hover:bg-emerald-600 hover:text-white p-1 rounded transition-colors"
                                title="Editar dibujo en Paint"
                              >
                                <Paintbrush size={11} />
                              </button>
                            )}
                            {onEditPorts && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditPorts(eq);
                                }}
                                className="bg-slate-100 text-slate-700 hover:bg-blue-600 hover:text-white p-1 rounded transition-colors"
                                title="Configurar / Modificar Puntos de Agarre"
                              >
                                <Target size={11} />
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddEquipment(eq);
                              }}
                              className="bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white p-1 rounded transition-colors"
                              title="Agregar al lienzo"
                            >
                              <Plus size={11} />
                            </button>
                          </div>

                          {/* Technical SVG / Custom icon preview */}
                          <div className="w-14 h-14 flex items-center justify-center p-1 my-1">
                            {eq.customSvg ? (
                              <img
                                src={eq.customSvg}
                                alt={eq.name}
                                className="max-w-full max-h-full object-contain"
                              />
                            ) : (
                              eq.svgSymbol({
                                width: 48,
                                height: 48,
                                strokeColor: '#334155',
                                strokeWidth: 2,
                              })
                            )}
                          </div>

                          {/* Equipment title */}
                          <span className="text-[11px] font-medium text-slate-700 text-center leading-tight line-clamp-2 mt-1">
                            {eq.name}
                          </span>
                          <span className="text-[9px] text-blue-700 font-mono mt-0.5 font-bold">
                            {eq.tagPrefix}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: LÍNEAS DE PROCESO */}
      {activeTab === 'lines' && (
        <div className="flex-1 flex flex-col overflow-y-auto p-3 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 text-xs text-blue-900">
            <p className="font-semibold mb-1">Tipos de Flujo Metalúrgico</p>
            <p className="text-[11px] text-blue-700">
              Selecciona el flujo activo para las nuevas conexiones o arrastra un indicador de línea al lienzo.
            </p>
          </div>

          {/* Dash Style Selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-700 block mb-1.5">
              Estilo de Trazo de Línea
            </label>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded border border-slate-200">
              <button
                onClick={() => setStreamDashStyle('solid')}
                className={`py-1 text-[11px] font-medium rounded transition-colors ${
                  streamDashStyle === 'solid'
                    ? 'bg-white text-blue-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Continua ────
              </button>
              <button
                onClick={() => setStreamDashStyle('dashed')}
                className={`py-1 text-[11px] font-medium rounded transition-colors ${
                  streamDashStyle === 'dashed'
                    ? 'bg-white text-blue-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Trazos - - -
              </button>
              <button
                onClick={() => setStreamDashStyle('dotted')}
                className={`py-1 text-[11px] font-medium rounded transition-colors ${
                  streamDashStyle === 'dotted'
                    ? 'bg-white text-blue-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Punteada · · ·
              </button>
            </div>
          </div>

          {/* Quick Connectable Addition Points for Layers (Reagents, Water, Air, Electricity, Sensors) */}
          {onAddStreamTag && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-2">
              <div className="text-[11px] font-bold text-slate-800">
                Agregar Punto de Adición / Línea al Lienzo
              </div>
              <p className="text-[10px] text-slate-500 leading-tight">
                Coloca un origen conectable y arrastra su punto circular hacia cualquier equipo para trazar la línea de adición:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddStreamTag('reagents', 'dashed', 'Adición Reactivo')}
                  className="px-2 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={12} /> <span>Reactivo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddStreamTag('water', 'solid', 'Adición Agua')}
                  className="px-2 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={12} /> <span>Agua</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddStreamTag('air', 'dotted', 'Adición Aire')}
                  className="px-2 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={12} /> <span>Aire</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddStreamTag('electrical', 'dashed', 'Electricidad / kW')}
                  className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={12} /> <span>Electricidad</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddStreamTag('sensor', 'dotted', 'Señal / Sensor')}
                  className="col-span-2 px-2 py-1.5 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus size={12} /> <span>Señal de Instrumentación / Sensor</span>
                </button>
              </div>
            </div>
          )}

          {/* List of Streams */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-slate-700 block">
              Tipo de Línea Activa (o arrastra / pulsa + para colocar)
            </label>
            {Object.entries(STREAM_TYPES).map(([typeKey, cfg]) => {
              const isSelected = activeStreamType === typeKey;
              return (
                <div
                  key={typeKey}
                  draggable
                  onDragStart={(e) => onDragStartStream(e, typeKey as StreamType)}
                  onClick={() => onSelectStreamType && onSelectStreamType(typeKey as StreamType)}
                  className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/60 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Color dot and line sample */}
                    <div className="w-7 flex flex-col items-center shrink-0">
                      <div
                        className="w-full h-1 rounded"
                        style={{
                          backgroundColor: cfg.color,
                        }}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 truncate">{cfg.label}</span>
                        {isSelected && (
                          <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-semibold shrink-0">
                            Activa
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5 line-clamp-2">{cfg.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {onAddStreamTag && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddStreamTag(typeKey as StreamType, streamDashStyle);
                        }}
                        className="p-1 rounded bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white transition-colors cursor-pointer"
                        title={`Colocar origen conectable de ${cfg.label} en el lienzo`}
                      >
                        <Plus size={12} />
                      </button>
                    )}
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white shadow-xs shrink-0"
                      style={{ backgroundColor: cfg.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FORMAS Y OBJETOS (ESTÁNDAR, BRAINSTORMING, FLUJOGRAMAS, FIGURAS) */}
      {activeTab === 'shapes' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Shapes Header & Filter Pills */}
          <div className="p-2.5 border-b border-slate-200 bg-slate-50 space-y-2 shrink-0">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar forma, nota post-it o flujograma..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-700 placeholder:text-slate-400"
              />
            </div>

            {/* Category Quick Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
              {[
                { id: 'all', label: 'Todas' },
                { id: 'Notas Adhesivas / Brainstorming', label: '📌 Post-its' },
                { id: 'Diagrama de Flujo (Flowchart)', label: '🔀 Flujo' },
                { id: 'Figuras Geométricas y Bloques', label: '📐 Figuras' },
                { id: 'Llaves y Corchetes Técnicos', label: '🔲 Llaves' },
                { id: 'Formas de Proceso', label: '⚙️ Proceso' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedShapeCategory(cat.id)}
                  className={`px-2 py-0.5 rounded-full font-medium whitespace-nowrap transition-colors ${
                    selectedShapeCategory === cat.id
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped Shapes Catalog */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
            {[
              {
                id: 'Notas Adhesivas / Brainstorming',
                title: 'Notas Adhesivas / Brainstorming',
                icon: '📌',
                desc: 'Post-it clásicos y notas técnicas con esquina doblada para lluvia de ideas',
              },
              {
                id: 'Diagrama de Flujo (Flowchart)',
                title: 'Diagrama de Flujo (Flowchart)',
                icon: '🔀',
                desc: 'Decisiones, documentos, bases de datos y conectores estándar',
              },
              {
                id: 'Figuras Geométricas y Bloques',
                title: 'Figuras Geométricas y Bloques',
                icon: '📐',
                desc: 'Nubes de revisión, polígonos regulares y flechas de bloque bidireccionales',
              },
              {
                id: 'Llaves y Corchetes Técnicos',
                title: 'Llaves y Corchetes Técnicos',
                icon: '🔲',
                desc: 'Encerrar baterías de equipos, marcas y clusters de equipos',
              },
              {
                id: 'Formas de Proceso',
                title: 'Formas de Proceso',
                icon: '⚙️',
                desc: 'Cápsulas de proceso, límites de batería y hitos críticos',
              },
            ]
              .filter(
                (catGroup) =>
                  selectedShapeCategory === 'all' || selectedShapeCategory === catGroup.id
              )
              .map((catGroup) => {
                const categoryShapes = SHAPES_CATALOG.filter(
                  (shp) =>
                    shp.category === catGroup.id &&
                    (!searchTerm.trim() ||
                      shp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      shp.desc.toLowerCase().includes(searchTerm.toLowerCase()))
                );

                if (categoryShapes.length === 0) return null;

                const isCollapsed = !!collapsedCategories[catGroup.id];

                return (
                  <div key={catGroup.id} className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                    {/* Collapsible Header */}
                    <button
                      onClick={() =>
                        setCollapsedCategories((prev) => ({
                          ...prev,
                          [catGroup.id]: !prev[catGroup.id],
                        }))
                      }
                      className="w-full flex items-center justify-between p-2 bg-slate-100 hover:bg-slate-200/70 transition-colors text-left"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm">{catGroup.icon}</span>
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {catGroup.title}
                        </span>
                        <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded-full font-semibold">
                          {categoryShapes.length}
                        </span>
                      </div>
                      <div className="text-slate-400">
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </button>

                    {/* Shapes Grid */}
                    {!isCollapsed && (
                      <div className="p-2 grid grid-cols-2 gap-2 bg-white">
                        {categoryShapes.map((shp) => (
                          <div
                            key={shp.type}
                            draggable
                            onDragStart={(e) => onDragStartShape(e, shp.type)}
                            onClick={() => onAddShape && onAddShape(shp.type)}
                            className="group flex flex-col items-center justify-between p-2.5 bg-white rounded-lg border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-grab active:cursor-grabbing transition-all text-center relative"
                            title={`${shp.name}\n${shp.desc}\nArrastra al lienzo o haz clic para agregar`}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddShape && onAddShape(shp.type);
                              }}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white p-0.5 rounded transition-all"
                              title="Agregar forma al lienzo"
                            >
                              <Plus size={11} />
                            </button>

                            <div className="w-10 h-10 flex items-center justify-center my-1 bg-slate-50 rounded-md border border-slate-100 group-hover:bg-blue-50/50">
                              {shp.icon}
                            </div>

                            <span className="text-[10.5px] font-semibold text-slate-800 leading-tight mt-1 line-clamp-1">
                              {shp.name}
                            </span>
                            <span className="text-[9px] text-slate-400 mt-0.5 line-clamp-1">
                              {shp.desc}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 4: IMÁGENES Y ADJUNTOS AL LIENZO */}
      {activeTab === 'images' && (
        <div className="flex-1 flex flex-col overflow-y-auto p-3 space-y-4">
          {/* Upload Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 space-y-2.5">
            <div>
              <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                <ImageIcon size={14} className="text-blue-600" />
                Adjuntar Imágenes al Lienzo
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Sube planos, fotos de planta, diagramas P&ID o logos para complementar tu flowsheet.
              </p>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
            >
              <Upload size={14} />
              <span>Subir Imagen desde el PC</span>
            </button>

            {/* URL input */}
            <form onSubmit={handleAddUrlImage} className="flex gap-1.5 pt-1">
              <div className="relative flex-1">
                <LinkIcon size={12} className="absolute left-2 top-2 text-slate-400" />
                <input
                  type="url"
                  placeholder="Pegar URL de imagen..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 text-[11px] bg-white border border-slate-300 rounded outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="py-1 px-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-semibold rounded transition-colors"
              >
                Cargar
              </button>
            </form>

            <p className="text-[10px] text-slate-400 text-center">
              También puedes arrastrar archivos de imagen directamente desde Windows al lienzo.
            </p>
          </div>

          {/* Library of images */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Imágenes Disponibles ({userImages.length})
              </span>
              <span className="text-[10px] text-slate-400">Arrastra o clic</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {userImages.map((img) => (
                <div
                  key={img.id}
                  draggable
                  onDragStart={(e) => onDragStartImage(e, img.src, img.name)}
                  onClick={() => onAddImage && onAddImage(img.src, img.name)}
                  className="group relative bg-white border border-slate-200 hover:border-blue-500 rounded-lg p-2 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing hover:shadow-md transition-all text-center"
                  title={`${img.name}\nArrastra al lienzo o haz clic para agregar`}
                >
                  <button
                    onClick={(e) => handleDeleteUserImage(img.id, e)}
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-white/90 text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-all shadow-xs"
                    title="Eliminar de la biblioteca"
                  >
                    <Trash2 size={12} />
                  </button>

                  <div className="w-full h-16 bg-slate-50 rounded border border-slate-100 flex items-center justify-center overflow-hidden mb-1.5 p-1">
                    <img
                      src={img.src}
                      alt={img.name}
                      className="max-h-full max-w-full object-contain pointer-events-none"
                    />
                  </div>

                  <span className="text-[11px] font-medium text-slate-800 line-clamp-1 w-full text-center">
                    {img.name}
                  </span>
                  <span className="text-[9px] text-slate-400">{img.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CAJETINES Y TABLAS METALÚRGICAS (EXCEL CON FÓRMULAS) */}
      {activeTab === 'tables' && (
        <div className="flex-1 flex flex-col overflow-y-auto p-3 space-y-4">
          {/* Header Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <TableIcon size={14} className="text-blue-600" />
              <span>Cajetines y Balances Metalúrgicos</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Tablas interactivas tipo Excel que puedes adjuntar al lienzo en cualquier punto. Soportan fórmulas (=A1/B1, =SUM(A1:A3), divisiones, multiplicaciones).
            </p>
          </div>

          {/* Custom Cajetín Creator */}
          <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs space-y-2.5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
              Crear Cajetín a Medida
            </span>

            <div>
              <label className="text-[10px] text-slate-500 block mb-0.5">Título del Cajetín</label>
              <input
                type="text"
                value={customTableTitle}
                onChange={(e) => setCustomTableTitle(e.target.value)}
                placeholder="Ej. Balance Molienda SAG"
                className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Filas (1 - 10)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={customTableRows}
                  onChange={(e) => setCustomTableRows(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 block mb-0.5">Columnas (1 - 8)</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={customTableCols}
                  onChange={(e) => setCustomTableCols(Math.max(1, Math.min(8, parseInt(e.target.value) || 1)))}
                  className="w-full px-2 py-1 text-xs border border-slate-300 rounded outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <button
              onClick={() => {
                const preset = {
                  rows: customTableRows,
                  cols: customTableCols,
                  title: customTableTitle || `${customTableRows}×${customTableCols} Cajetín`,
                  data: {},
                };
                if (onAddTable) onAddTable(preset);
              }}
              className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus size={13} />
              <span>Crear Cajetín ({customTableRows}×{customTableCols})</span>
            </button>
          </div>

          {/* Predefined Presets */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Rótulo de Ingeniería & Cajetines
            </span>

            {/* Title Block Official Card */}
            <div
              draggable
              onDragStart={onDragStartTitleBlock}
              onClick={() => onAddTitleBlock && onAddTitleBlock()}
              className="group bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-lg p-2.5 flex items-center justify-between cursor-grab active:cursor-grabbing hover:shadow-lg transition-all text-left border border-slate-700"
              title="Rótulo Oficial de Ingeniería: Arrastra al lienzo o haz clic para agregar"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-blue-600/80 text-white border border-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
                  <TableIcon size={16} />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block leading-tight">
                    Rótulo de Plano (Title Block)
                  </span>
                  <span className="text-[10px] text-blue-200 block mt-0.5">
                    Planta, Proyecto, N° Plano, Rev, Escala y Fecha
                  </span>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onAddTitleBlock) onAddTitleBlock();
                }}
                className="p-1 rounded bg-blue-600 text-white hover:bg-blue-500 transition-colors shrink-0"
                title="Agregar al lienzo"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="space-y-2">
              {TABLE_PRESETS.map((preset, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={(e) => onDragStartTable(e, preset)}
                  onClick={() => onAddTable && onAddTable(preset)}
                  className="group bg-white border border-slate-200 hover:border-blue-500 rounded-lg p-2.5 flex items-center justify-between cursor-grab active:cursor-grabbing hover:shadow-md transition-all text-left"
                  title={`${preset.title}\n${preset.desc}\nArrastra al lienzo o haz clic para agregar`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold text-xs">
                      {preset.rows}×{preset.cols}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-800 block leading-tight">
                        {preset.title}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {preset.desc}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onAddTable) onAddTable(preset);
                    }}
                    className="p-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
                    title="Agregar al lienzo"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
