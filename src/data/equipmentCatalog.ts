import React from 'react';
import { EquipmentCategory, EquipmentDefinition, CategoryInfo, StreamTypeConfig } from '../types/equipment';
import {
  SvgGyratoryCrusher,
  SvgJawCrusher,
  SvgConeCrusher,
  SvgHpgrCrusher,
  SvgVibratingScreen,
  SvgBananaScreen,
  SvgApronFeeder,
  SvgOreBin,
  SvgStockpile,
  SvgGrizzly,
} from '../components/symbols/CrushingSymbols';
import {
  SvgSagMill,
  SvgBallMill,
  SvgRegrindMill,
  SvgVertimill,
  SvgCycloneFeedSump,
  SvgTrommel,
} from '../components/symbols/GrindingSymbols';
import {
  SvgHydrocyclone,
  SvgDewateringCyclone,
  SvgCycloneBattery,
  SvgSpiralClassifier,
} from '../components/symbols/ClassificationSymbols';
import {
  SvgHydrofloatCell,
  SvgFlotationBank,
  SvgMechanicalCell,
  SvgColumnCell,
  SvgFlashCell,
} from '../components/symbols/FlotationSymbols';
import {
  SvgMagneticSeparator,
  SvgSpiralConcentrator,
  SvgShakingTable,
  SvgCentrifugalConcentrator,
  SvgMineralJig,
} from '../components/symbols/SeparationSymbols';
import {
  SvgConventionalThickener,
  SvgHighRateThickener,
  SvgFilterPress,
  SvgDiscFilter,
  SvgBeltFilter,
} from '../components/symbols/ThickeningSymbols';
import {
  SvgSlurryPump,
  SvgVerticalPump,
  SvgConveyorBelt,
  SvgSlurryTank,
  SvgDistributorBox,
} from '../components/symbols/TransportPumpsSymbols';
import {
  SvgStreamTerminalConcentrate,
  SvgStreamTerminalTailings,
  SvgStreamTerminalFeed,
  SvgTailingsDam,
  SvgWaterRecoveryBarge,
} from '../components/symbols/TailingsWaterSymbols';
import {
  SvgReagentPrepTank,
  SvgDosingPump,
  SvgReagentAdditionPoint,
} from '../components/symbols/ReagentsSymbols';
import {
  SvgFlowmeter,
  SvgDensimeter,
  SvgParticleSizeAnalyzer,
  SvgControlValve,
} from '../components/symbols/InstrumentationSymbols';

export const CATEGORIES: CategoryInfo[] = [
  { id: 'chancado', name: '1. Chancado', iconName: 'Hammer', description: 'Trituración primaria, secundaria, terciaria y harneros' },
  { id: 'molienda', name: '2. Molienda', iconName: 'Cog', description: 'Molinos SAG, de bolas, barras, Vertimill y cajones' },
  { id: 'clasificacion', name: '3. Clasificación', iconName: 'Filter', description: 'Hidrociclones, baterías de ciclones y clasificadores' },
  { id: 'flotacion', name: '4. Flotación', iconName: 'Layers', description: 'Celdas mecánicas, bancos, celdas columna e Hydrofloat' },
  { id: 'separacion_magnetica', name: '5. Separación Magnética', iconName: 'Magnet', description: 'Separadores de baja y alta intensidad (LIMS/WHIMS)' },
  { id: 'separacion_gravimetrica', name: '6. Separación Gravimétrica', iconName: 'Disc', description: 'Espirales, mesas concentradoras, jigs y centrífugos' },
  { id: 'espesamiento', name: '7. Espesamiento', iconName: 'Minimize2', description: 'Espesadores convencionales, high-rate y alta densidad' },
  { id: 'filtrado', name: '8. Filtrado y Desaguado', iconName: 'Grid', description: 'Filtros prensa, de discos, de banda y cerámicos' },
  { id: 'relaves', name: '9. Relaves y Agua', iconName: 'Droplets', description: 'Presas de relaves, recuperación de agua y terminales' },
  { id: 'transporte', name: '10. Transporte de Materiales', iconName: 'Truck', description: 'Fajas transportadoras, tolvas, silos y chutes' },
  { id: 'bombeo', name: '11. Bombeo', iconName: 'Activity', description: 'Bombas centrífugas de pulpa, agua y sumideros' },
  { id: 'reactivos', name: '12. Preparación de Reactivos', iconName: 'FlaskConical', description: 'Tanques de reactivos, dosificación y agitadores' },
  { id: 'almacenamiento', name: '13. Almacenamiento', iconName: 'Database', description: 'Stockpiles, tolvas de finos, tanques agitados' },
  { id: 'auxiliares', name: '14. Equipos Auxiliares', iconName: 'Wrench', description: 'Cajones distribuidores, divisores de flujo y sumideros' },
  { id: 'instrumentacion', name: '15. Instrumentación', iconName: 'Gauge', description: 'Flujómetros, densímetros, analizadores PSI y válvulas' },
  { id: 'personalizados', name: '16. Equipos Personalizados', iconName: 'PlusSquare', description: 'Símbolos libres y configurables por el usuario' },
];

export const STREAM_TYPES: Record<string, StreamTypeConfig> = {
  slurry: {
    type: 'slurry',
    label: 'Pulpa de Proceso',
    color: '#374151', // Dark technical grey
    strokeWidth: 2,
    dashPattern: 'none',
    description: 'Flujo principal de pulpa mineral con sólidos suspendidos',
  },
  mineral: {
    type: 'mineral',
    label: 'Mineral Seco / Grueso',
    color: '#92400E', // Earth brown
    strokeWidth: 2.5,
    dashPattern: 'none',
    description: 'Mineral de mina, chancado y fajas transportadoras',
  },
  water: {
    type: 'water',
    label: 'Agua de Proceso / Reclaim',
    color: '#0284C7', // Engineering cyan-blue
    strokeWidth: 2,
    dashPattern: 'none',
    description: 'Agua fresca, agua recuperada y lavado',
  },
  concentrate: {
    type: 'concentrate',
    label: 'Concentrado de Mineral',
    color: '#D97706', // Copper golden amber
    strokeWidth: 2.5,
    dashPattern: 'none',
    description: 'Espumas concentradas, concentrado bulk o final',
  },
  tailings: {
    type: 'tailings',
    label: 'Relaves / Colas',
    color: '#64748B', // Slate gray
    strokeWidth: 2,
    dashPattern: 'none',
    description: 'Relave de flotación y efluentes a espesamiento',
  },
  reagents: {
    type: 'reagents',
    label: 'Reactivos Químicos',
    color: '#7C3AED', // Purple
    strokeWidth: 1.5,
    dashPattern: 'dash',
    description: 'Colectores, espumantes, modificadores y floculante',
  },
  air: {
    type: 'air',
    label: 'Aire de Flotación / Soplador',
    color: '#0891B2', // Cyan
    strokeWidth: 1.5,
    dashPattern: 'dot',
    description: 'Inyección de aire a celdas y secado',
  },
  return: {
    type: 'return',
    label: 'Flujo de Retorno / Carga Circulante',
    color: '#EA580C', // Orange
    strokeWidth: 2,
    dashPattern: 'dash',
    description: 'Carga circulante de molienda y recirculaciones',
  },
  auxiliary: {
    type: 'auxiliary',
    label: 'Línea Auxiliar / Drenaje',
    color: '#94A3B8', // Light slate
    strokeWidth: 1.5,
    dashPattern: 'dot',
    description: 'Rebalses de emergencia, drenajes y purgas',
  },
};

export const EQUIPMENT_CATALOG: EquipmentDefinition[] = [
  // 1. CHANCADO
  {
    id: 'crusher_gyratory',
    name: 'Chancadora Giratoria',
    tagPrefix: 'CH-GIR',
    category: 'chancado',
    description: 'Trituración primaria de gran capacidad para mineral ROM',
    defaultWidth: 100,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgGyratoryCrusher, props),
    ports: [
      { id: 'feed_top', name: 'Alimentación Mineral', type: 'target', position: 'top', xPercent: 50, yPercent: 8 },
      { id: 'discharge_bottom', name: 'Descarga Chancado', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Capacidad: '4,500 tph', 'Apertura OSS': '160 mm', Potencia: '600 kW' },
  },
  {
    id: 'crusher_jaw',
    name: 'Chancadora de Mandíbulas',
    tagPrefix: 'CH-MAN',
    category: 'chancado',
    description: 'Trituración primaria por compresión entre mandíbula fija y móvil',
    defaultWidth: 110,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgJawCrusher, props),
    ports: [
      { id: 'feed_top', name: 'Alimentación', type: 'target', position: 'top', xPercent: 50, yPercent: 20 },
      { id: 'discharge_bottom', name: 'Descarga', type: 'source', position: 'bottom', xPercent: 44, yPercent: 98 },
    ],
    defaultSpecs: { Capacidad: '1,200 tph', Boca: '60" x 48"', Potencia: '250 kW' },
  },
  {
    id: 'crusher_cone',
    name: 'Chancadora Cónica',
    tagPrefix: 'CH-CON',
    category: 'chancado',
    description: 'Chancado secundario o terciario de alta reducción',
    defaultWidth: 100,
    defaultHeight: 110,
    svgSymbol: (props) => React.createElement(SvgConeCrusher, props),
    ports: [
      { id: 'feed_top', name: 'Alimentación', type: 'target', position: 'top', xPercent: 50, yPercent: 14 },
      { id: 'discharge_bottom', name: 'Descarga', type: 'source', position: 'bottom', xPercent: 50, yPercent: 95 },
    ],
    defaultSpecs: { Tipo: 'MP1000', CSS: '32 mm', Potencia: '750 kW' },
  },
  {
    id: 'crusher_hpgr',
    name: 'Chancadora HPGR / Rodillos',
    tagPrefix: 'HPGR',
    category: 'chancado',
    description: 'Rodillos de molienda a alta presión para pebbles o chancado terciario',
    defaultWidth: 110,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgHpgrCrusher, props),
    ports: [
      { id: 'feed_top', name: 'Alimentación', type: 'target', position: 'top', xPercent: 50, yPercent: 10 },
      { id: 'discharge_bottom', name: 'Descarga', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Presión: '4.5 N/mm²', Diámetro: '2.4 m', Potencia: '2 x 1,800 kW' },
  },
  {
    id: 'screen_vibrating',
    name: 'Harnero Vibratorio',
    tagPrefix: 'HRN',
    category: 'chancado',
    description: 'Clasificación de mineral por tamaño en seco o húmedo',
    defaultWidth: 120,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgVibratingScreen, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 15, yPercent: 25 },
      { id: 'oversize_out', name: 'Oversize (Gruesos)', type: 'source', position: 'right', xPercent: 95, yPercent: 45 },
      { id: 'undersize_out', name: 'Undersize (Finos)', type: 'source', position: 'bottom', xPercent: 55, yPercent: 95 },
    ],
    defaultSpecs: { Dimensiones: '10ft x 24ft', Malla: '3/4"', Decks: 'Doble Deck' },
  },
  {
    id: 'screen_banana',
    name: 'Harnero Banana',
    tagPrefix: 'HRN-BAN',
    category: 'chancado',
    description: 'Harnero multipendiente de alta capacidad para gran tonelaje',
    defaultWidth: 130,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgBananaScreen, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 12, yPercent: 22 },
      { id: 'oversize_out', name: 'Oversize', type: 'source', position: 'right', xPercent: 95, yPercent: 65 },
      { id: 'undersize_out', name: 'Undersize', type: 'source', position: 'bottom', xPercent: 50, yPercent: 95 },
    ],
    defaultSpecs: { Dimensiones: '4.3m x 8.5m', Capacidad: '3,200 tph' },
  },
  {
    id: 'apron_feeder',
    name: 'Alimentador de Placas',
    tagPrefix: 'APF',
    category: 'chancado',
    description: 'Extracción de mineral pesado desde tolvas y chancado',
    defaultWidth: 120,
    defaultHeight: 60,
    svgSymbol: (props) => React.createElement(SvgApronFeeder, props),
    ports: [
      { id: 'feed_in', name: 'Entrada Tolva', type: 'target', position: 'top', xPercent: 30, yPercent: 10 },
      { id: 'discharge_out', name: 'Descarga Faja', type: 'source', position: 'right', xPercent: 98, yPercent: 50 },
    ],
    defaultSpecs: { Ancho: '84"', Velocidad: '0.25 m/s' },
  },
  {
    id: 'ore_bin',
    name: 'Tolva de Mineral',
    tagPrefix: 'TLV',
    category: 'chancado',
    description: 'Almacenamiento intermedio de mineral grueso o fino',
    defaultWidth: 100,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgOreBin, props),
    ports: [
      { id: 'feed_top', name: 'Llenado Superior', type: 'target', position: 'top', xPercent: 50, yPercent: 12 },
      { id: 'discharge_bottom', name: 'Descarga Inferior', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Capacidad: '2,500 t', Material: 'Mineral Fino' },
  },
  {
    id: 'stockpile',
    name: 'Stockpile de Mineral',
    tagPrefix: 'STK',
    category: 'chancado',
    description: 'Pila de acopio de mineral grueso con túnel de recuperación',
    defaultWidth: 130,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgStockpile, props),
    ports: [
      { id: 'feed_top', name: 'Apilamiento Tripper', type: 'target', position: 'top', xPercent: 50, yPercent: 18 },
      { id: 'reclaim_out_1', name: 'Recuperación 1', type: 'source', position: 'bottom', xPercent: 40, yPercent: 96 },
      { id: 'reclaim_out_2', name: 'Recuperación 2', type: 'source', position: 'bottom', xPercent: 65, yPercent: 96 },
    ],
    defaultSpecs: { CapacidadTotal: '150,000 t', CapacidadViva: '45,000 t' },
  },
  {
    id: 'grizzly',
    name: 'Grizzly Estático / Vibratorio',
    tagPrefix: 'GRZ',
    category: 'chancado',
    description: 'Parrilla de barras para separación previa de gruesos',
    defaultWidth: 110,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgGrizzly, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 20, yPercent: 20 },
      { id: 'oversize_out', name: 'Gruesos', type: 'source', position: 'right', xPercent: 90, yPercent: 35 },
      { id: 'undersize_out', name: 'Finos pasantes', type: 'source', position: 'bottom', xPercent: 55, yPercent: 92 },
    ],
  },

  // 2. MOLIENDA
  {
    id: 'mill_sag',
    name: 'Molino SAG',
    tagPrefix: 'SAG',
    category: 'molienda',
    description: 'Molino semiautógeno de gran diámetro para molienda primaria',
    defaultWidth: 140,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgSagMill, props),
    ports: [
      { id: 'ore_feed', name: 'Entrada Mineral', type: 'target', position: 'left', xPercent: 0, yPercent: 50 },
      { id: 'water_feed', name: 'Entrada Agua', type: 'target', position: 'top', xPercent: 33, yPercent: 17 },
      { id: 'recirculation_in', name: 'Retorno Pebbles', type: 'target', position: 'top', xPercent: 46, yPercent: 8 },
      { id: 'discharge_out', name: 'Descarga Pulpa', type: 'source', position: 'right', xPercent: 100, yPercent: 58 },
    ],
    defaultSpecs: { Dimensiones: "40' x 26'", Potencia: '28,000 HP', 'Nivel Bolas': '12 - 15%' },
  },
  {
    id: 'mill_ball',
    name: 'Molino de Bolas',
    tagPrefix: 'MLB',
    category: 'molienda',
    description: 'Molino de bolas horizontal para molienda secundaria en circuito cerrado con ciclones',
    defaultWidth: 150,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgBallMill, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación / Underflow', type: 'target', position: 'left', xPercent: 0, yPercent: 50 },
      { id: 'water_in', name: 'Agua de Molienda', type: 'target', position: 'top', xPercent: 33, yPercent: 22 },
      { id: 'discharge_out', name: 'Descarga a Cajón', type: 'source', position: 'right', xPercent: 100, yPercent: 50 },
    ],
    defaultSpecs: { Dimensiones: "26' x 40'", Potencia: '16,500 kW', CargaBolas: '35%' },
  },
  {
    id: 'mill_regrind',
    name: 'Molino de Remolienda',
    tagPrefix: 'MLR',
    category: 'molienda',
    description: 'Molino horizontal o de bolas para remolienda de concentrado rougher',
    defaultWidth: 140,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgRegrindMill, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 2, yPercent: 50 },
      { id: 'discharge_out', name: 'Descarga', type: 'source', position: 'right', xPercent: 98, yPercent: 50 },
    ],
    defaultSpecs: { Dimensiones: '14ft x 28ft', Potencia: '3,500 kW', P80: '35 µm' },
  },
  {
    id: 'mill_vertimill',
    name: 'Molino Vertical (Vertimill)',
    tagPrefix: 'VTM',
    category: 'molienda',
    description: 'Molino vertical agitado de alta eficiencia energética para remolienda fina',
    defaultWidth: 90,
    defaultHeight: 130,
    svgSymbol: (props) => React.createElement(SvgVertimill, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Inferior', type: 'target', position: 'left', xPercent: 4, yPercent: 71 },
      { id: 'water_in', name: 'Agua Dilución', type: 'target', position: 'left', xPercent: 4, yPercent: 50 },
      { id: 'overflow_out', name: 'Rebalse Producto', type: 'source', position: 'right', xPercent: 96, yPercent: 36 },
    ],
    defaultSpecs: { Modelo: 'VTM-3000-WB', Potencia: '2,240 kW' },
  },
  {
    id: 'feed_box',
    name: 'Cajón de Bomba / Sump',
    tagPrefix: 'CJB',
    category: 'molienda',
    description: 'Cajón colector con bomba centrífuga para alimentación a ciclones',
    defaultWidth: 90,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgCycloneFeedSump, props),
    ports: [
      { id: 'slurry_in_1', name: 'Entrada Molino', type: 'target', position: 'top', xPercent: 30, yPercent: 16 },
      { id: 'slurry_in_2', name: 'Entrada Rebalse/Retorno', type: 'target', position: 'top', xPercent: 62, yPercent: 16 },
      { id: 'water_in', name: 'Agua de Dilución', type: 'target', position: 'left', xPercent: 16, yPercent: 35 },
      { id: 'pump_discharge', name: 'Impulsión Bomba', type: 'source', position: 'right', xPercent: 84.4, yPercent: 66.7 },
    ],
    defaultSpecs: { Volumen: '45 m³', CapacidadBomba: '3,800 m³/h' },
  },
  {
    id: 'trommel',
    name: 'Trommel de Descarga',
    tagPrefix: 'TRM',
    category: 'molienda',
    description: 'Malla cilíndrica acoplada al muñón de descarga del molino',
    defaultWidth: 90,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgTrommel, props),
    ports: [
      { id: 'mill_in', name: 'Entrada desde Molino', type: 'target', position: 'left', xPercent: 15, yPercent: 50 },
      { id: 'pebbles_out', name: 'Pebbles Gruesos', type: 'source', position: 'right', xPercent: 95, yPercent: 50 },
      { id: 'slurry_under', name: 'Pulpa Fina Pasante', type: 'source', position: 'bottom', xPercent: 50, yPercent: 95 },
    ],
  },

  // 3. CLASIFICACIÓN
  {
    id: 'hydrocyclone',
    name: 'Hidrociclón',
    tagPrefix: 'HC',
    category: 'clasificacion',
    description: 'Clasificador centrífugo para separación de finos y gruesos',
    defaultWidth: 70,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgHydrocyclone, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Tangencial', type: 'target', position: 'left', xPercent: 5.7, yPercent: 35 },
      { id: 'overflow_out', name: 'Overflow (Finos)', type: 'source', position: 'top', xPercent: 21.4, yPercent: 10 },
      { id: 'underflow_out', name: 'Underflow (Gruesos)', type: 'source', position: 'bottom', xPercent: 50, yPercent: 100 },
    ],
    defaultSpecs: { Diámetro: '26" (660 mm)', Presión: '14 psi', D50: '180 µm' },
  },
  {
    id: 'cyclone_dewatering',
    name: 'Hidrociclón de Desaguado',
    tagPrefix: 'HC-DES',
    category: 'clasificacion',
    description: 'Hidrociclón de ángulo agudo para espesamiento y corte fino',
    defaultWidth: 65,
    defaultHeight: 110,
    svgSymbol: (props) => React.createElement(SvgDewateringCyclone, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 6, yPercent: 36.4 },
      { id: 'overflow_out', name: 'Overflow Líquido', type: 'source', position: 'top', xPercent: 73.8, yPercent: 9.1 },
      { id: 'underflow_out', name: 'Underflow Concentrado', type: 'source', position: 'bottom', xPercent: 49.2, yPercent: 96.4 },
    ],
  },
  {
    id: 'cyclone_battery',
    name: 'Batería de Hidrociclones',
    tagPrefix: 'BAT-HC',
    category: 'clasificacion',
    description: 'Nido o cluster radial de hidrociclones con distribuidor central',
    defaultWidth: 110,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgCycloneBattery, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Múltiple', type: 'target', position: 'left', xPercent: 12, yPercent: 33 },
      { id: 'overflow_out', name: 'Colector Overflow', type: 'source', position: 'top', xPercent: 68, yPercent: 8 },
      { id: 'underflow_out', name: 'Colector Underflow', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Cantidad: '14 Ciclones (12 operando + 2 stand-by)' },
  },
  {
    id: 'spiral_classifier',
    name: 'Clasificador Espiral',
    tagPrefix: 'CLE',
    category: 'clasificacion',
    description: 'Clasificación mecánica por sedimentación en artesa inclinada',
    defaultWidth: 130,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgSpiralClassifier, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Lateral', type: 'target', position: 'left', xPercent: 20, yPercent: 40 },
      { id: 'overflow_out', name: 'Rebalse Finos', type: 'source', position: 'bottom', xPercent: 14, yPercent: 82 },
      { id: 'sands_out', name: 'Arenas Gruesas', type: 'source', position: 'right', xPercent: 94, yPercent: 30 },
    ],
  },

  // 4. FLOTACIÓN
  {
    id: 'flot_hydrofloat',
    name: 'Celda Hydrofloat',
    tagPrefix: 'HF',
    category: 'flotacion',
    description: 'Separador de flotación en lecho fluidizado para partículas gruesas',
    defaultWidth: 110,
    defaultHeight: 130,
    svgSymbol: (props) => React.createElement(SvgHydrofloatCell, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Pulpa', type: 'target', position: 'left', xPercent: 20, yPercent: 32 },
      { id: 'water_fluidization', name: 'Agua Fluidización', type: 'target', position: 'bottom', xPercent: 30, yPercent: 90 },
      { id: 'air_in', name: 'Aire Microburbujas', type: 'target', position: 'left', xPercent: 20, yPercent: 65 },
      { id: 'concentrate_out', name: 'Concentrado (Rebalse)', type: 'source', position: 'right', xPercent: 95, yPercent: 24 },
      { id: 'tails_out', name: 'Colas Gruesas (Tails)', type: 'source', position: 'bottom', xPercent: 50, yPercent: 98 },
    ],
    defaultSpecs: { Modelo: 'HF-5000', Recuperacion: '92% Cu', P80: '450 µm' },
  },
  {
    id: 'flot_bank',
    name: 'Banco de Celdas de Flotación',
    tagPrefix: 'BC',
    category: 'flotacion',
    description: 'Tren de celdas mecánicas en cascada (Rougher / Scavenger / Cleaner)',
    defaultWidth: 160,
    defaultHeight: 85,
    svgSymbol: (props) => React.createElement(SvgFlotationBank, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Banco', type: 'target', position: 'left', xPercent: 9.4, yPercent: 29.4 },
      { id: 'air_header', name: 'Aire Forzado', type: 'target', position: 'top', xPercent: 50, yPercent: 5 },
      { id: 'reagents_in', name: 'Adición Reactivos', type: 'target', position: 'top', xPercent: 20, yPercent: 5 },
      { id: 'concentrate_out', name: 'Canaleta Concentrado', type: 'source', position: 'right', xPercent: 96.2, yPercent: 32.9 },
      { id: 'tailings_out', name: 'Descarga Relave Banco', type: 'source', position: 'bottom', xPercent: 78.1, yPercent: 84.7 },
    ],
    defaultSpecs: { Configuración: 'Banco 3 Celdas x 300 m³', 'Tiempo Residencia': '22 min' },
  },
  {
    id: 'flot_mechanical',
    name: 'Celda Mecánica Individual',
    tagPrefix: 'CEL',
    category: 'flotacion',
    description: 'Celda autoaspirante o con aire forzado con mecanismo rotor-estator',
    defaultWidth: 100,
    defaultHeight: 110,
    svgSymbol: (props) => React.createElement(SvgMechanicalCell, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 24, yPercent: 45 },
      { id: 'air_in', name: 'Aire Soplador', type: 'target', position: 'left', xPercent: 28, yPercent: 15 },
      { id: 'concentrate_left', name: 'Concentrado Izq', type: 'source', position: 'left', xPercent: 12, yPercent: 38 },
      { id: 'concentrate_right', name: 'Concentrado Der', type: 'source', position: 'right', xPercent: 88, yPercent: 38 },
      { id: 'tailings_out', name: 'Descarga Relave', type: 'source', position: 'bottom', xPercent: 50, yPercent: 98 },
    ],
    defaultSpecs: { Volumen: '300 m³ (TankCell)', Potencia: '250 kW' },
  },
  {
    id: 'flot_column',
    name: 'Celda Columna',
    tagPrefix: 'CLM',
    category: 'flotacion',
    description: 'Columna de limpieza final con lavado de espuma con agua fresca',
    defaultWidth: 70,
    defaultHeight: 140,
    svgSymbol: (props) => React.createElement(SvgColumnCell, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Media', type: 'target', position: 'left', xPercent: 8, yPercent: 38 },
      { id: 'wash_water', name: 'Agua de Lavado', type: 'target', position: 'top', xPercent: 50, yPercent: 8 },
      { id: 'air_sparger', name: 'Aire Sparger', type: 'target', position: 'bottom', xPercent: 15, yPercent: 78 },
      { id: 'concentrate_out', name: 'Concentrado Final', type: 'source', position: 'right', xPercent: 94, yPercent: 20 },
      { id: 'tailings_out', name: 'Colas de Limpieza', type: 'source', position: 'bottom', xPercent: 50, yPercent: 98 },
    ],
    defaultSpecs: { Dimensiones: '4m x 4m x 14m', GradoCu: '30.5%' },
  },
  {
    id: 'flot_flash',
    name: 'Celda Flash',
    tagPrefix: 'FLS',
    category: 'flotacion',
    description: 'Recuperación de minerales de alto valor en la carga circulante de molienda',
    defaultWidth: 90,
    defaultHeight: 95,
    svgSymbol: (props) => React.createElement(SvgFlashCell, props),
    ports: [
      { id: 'feed_in', name: 'Underflow Ciclón', type: 'target', position: 'left', xPercent: 18, yPercent: 35 },
      { id: 'concentrate_out', name: 'Concentrado Flash', type: 'source', position: 'right', xPercent: 92, yPercent: 38 },
      { id: 'tailings_out', name: 'Retorno a Molino', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
  },

  // 5. SEPARACIÓN MAGNÉTICA
  {
    id: 'sep_magnetic',
    name: 'Separador Magnético (LIMS / WHIMS)',
    tagPrefix: 'SEP-MAG',
    category: 'separacion_magnetica',
    description: 'Separación por susceptibilidad magnética con tambor giratorio',
    defaultWidth: 110,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgMagneticSeparator, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'top', xPercent: 50, yPercent: 12 },
      { id: 'magnetics_out', name: 'Concentrado Magnético', type: 'source', position: 'bottom', xPercent: 32, yPercent: 94 },
      { id: 'non_magnetics_out', name: 'No Magnéticos (Colas)', type: 'source', position: 'bottom', xPercent: 68, yPercent: 94 },
    ],
    defaultSpecs: { Campo: '1,200 Gauss', Tambor: '48" x 120"' },
  },

  // 6. SEPARACIÓN GRAVIMÉTRICA
  {
    id: 'sep_spiral',
    name: 'Espiral Gravimétrica',
    tagPrefix: 'ESP-GRV',
    category: 'separacion_gravimetrica',
    description: 'Separación por densidad y fuerza centrífuga en canaleta helicoidal',
    defaultWidth: 70,
    defaultHeight: 120,
    svgSymbol: (props) => React.createElement(SvgSpiralConcentrator, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'top', xPercent: 50, yPercent: 8 },
      { id: 'concentrate_out', name: 'Concentrado Pesados', type: 'source', position: 'bottom', xPercent: 30, yPercent: 96 },
      { id: 'tailings_out', name: 'Colas Livianos', type: 'source', position: 'bottom', xPercent: 70, yPercent: 96 },
    ],
  },
  {
    id: 'sep_shaking_table',
    name: 'Mesa Concentradora',
    tagPrefix: 'MSA',
    category: 'separacion_gravimetrica',
    description: 'Concentración gravimétrica fina sobre tablero estriado oscilante',
    defaultWidth: 130,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgShakingTable, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Pulpa', type: 'target', position: 'left', xPercent: 32, yPercent: 30 },
      { id: 'wash_water', name: 'Agua de Lavado', type: 'target', position: 'top', xPercent: 65, yPercent: 18 },
      { id: 'concentrate_out', name: 'Concentrado', type: 'source', position: 'right', xPercent: 96, yPercent: 50 },
      { id: 'tailings_out', name: 'Colas', type: 'source', position: 'bottom', xPercent: 70, yPercent: 90 },
    ],
  },
  {
    id: 'sep_centrifugal',
    name: 'Concentrador Centrífugo (Knelson/Falcon)',
    tagPrefix: 'KNL',
    category: 'separacion_gravimetrica',
    description: 'Recuperación centrífuga de oro libre y minerales pesados',
    defaultWidth: 90,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgCentrifugalConcentrator, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Central', type: 'target', position: 'top', xPercent: 50, yPercent: 18 },
      { id: 'water_fluid', name: 'Agua Fluidización', type: 'target', position: 'left', xPercent: 8, yPercent: 50 },
      { id: 'tailings_out', name: 'Colas Continuas', type: 'source', position: 'bottom', xPercent: 50, yPercent: 80 },
      { id: 'concentrate_out', name: 'Descarga Batch Conc', type: 'source', position: 'bottom', xPercent: 50, yPercent: 98 },
    ],
  },
  {
    id: 'sep_jig',
    name: 'Jig Mineral',
    tagPrefix: 'JIG',
    category: 'separacion_gravimetrica',
    description: 'Separación por pulsación vertical de agua a través de un lecho',
    defaultWidth: 100,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgMineralJig, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación', type: 'target', position: 'left', xPercent: 15, yPercent: 22 },
      { id: 'water_pulsing', name: 'Agua de Pulsación', type: 'target', position: 'top', xPercent: 70, yPercent: 12 },
      { id: 'concentrate_out', name: 'Concentrado Bajo Criba', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
      { id: 'tailings_out', name: 'Colas Rebalse', type: 'source', position: 'right', xPercent: 88, yPercent: 22 },
    ],
  },

  // 7. ESPESAMIENTO
  {
    id: 'thickener_conv',
    name: 'Espesador Convencional',
    tagPrefix: 'ESP',
    category: 'espesamiento',
    description: 'Sedimentación con rastras mecánicas para clarificación de agua',
    defaultWidth: 150,
    defaultHeight: 90,
    svgSymbol: (props) => React.createElement(SvgConventionalThickener, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Feedwell', type: 'target', position: 'top', xPercent: 50, yPercent: 12 },
      { id: 'flocculant_in', name: 'Floculante', type: 'target', position: 'top', xPercent: 60, yPercent: 12 },
      { id: 'overflow_out', name: 'Overflow (Agua Clara)', type: 'source', position: 'right', xPercent: 96, yPercent: 30 },
      { id: 'underflow_out', name: 'Underflow (Pulpa Espesada)', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Diámetro: '60 m', '% Sólidos U/F': '65%', Claridad: '< 100 ppm' },
  },
  {
    id: 'thickener_high_rate',
    name: 'Espesador High Rate / Alta Densidad',
    tagPrefix: 'ESP-HR',
    category: 'espesamiento',
    description: 'Espesador compacto de alta capacidad con sistema de desaireación y dilución',
    defaultWidth: 140,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgHighRateThickener, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Diluida', type: 'target', position: 'top', xPercent: 50, yPercent: 10 },
      { id: 'floc_in', name: 'Floculante', type: 'target', position: 'top', xPercent: 38, yPercent: 10 },
      { id: 'overflow_out', name: 'Overflow Agua Clara', type: 'source', position: 'right', xPercent: 94, yPercent: 25 },
      { id: 'underflow_out', name: 'Underflow Espesado', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
    ],
    defaultSpecs: { Diámetro: '32 m', Flujo: '1,500 m³/h', Floculante: '25 g/t' },
  },

  // 8. FILTRADO Y DESAGUADO
  {
    id: 'filter_press',
    name: 'Filtro Prensa',
    tagPrefix: 'FLT-PRN',
    category: 'filtrado',
    description: 'Desaguado a alta presión por placas y membranas para torta seca',
    defaultWidth: 130,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgFilterPress, props),
    ports: [
      { id: 'slurry_feed', name: 'Alimentación Pulpa', type: 'target', position: 'left', xPercent: 10, yPercent: 40 },
      { id: 'air_squeeze', name: 'Aire de Prensado', type: 'target', position: 'top', xPercent: 50, yPercent: 20 },
      { id: 'cake_out', name: 'Torta Seca (Queque)', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
      { id: 'filtrate_out', name: 'Filtrado Líquido', type: 'source', position: 'right', xPercent: 92, yPercent: 70 },
    ],
    defaultSpecs: { Placas: '120 placas (2m x 2m)', HumedadTorta: '8.5%' },
  },
  {
    id: 'filter_disc',
    name: 'Filtro de Discos al Vacío',
    tagPrefix: 'FLT-DSC',
    category: 'filtrado',
    description: 'Filtración continua al vacío con sectores de lona rotatorios',
    defaultWidth: 120,
    defaultHeight: 85,
    svgSymbol: (props) => React.createElement(SvgDiscFilter, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Tina', type: 'target', position: 'bottom', xPercent: 20, yPercent: 80 },
      { id: 'cake_out', name: 'Torta Raspada', type: 'source', position: 'right', xPercent: 90, yPercent: 45 },
      { id: 'filtrate_out', name: 'Filtrado al Vacío', type: 'source', position: 'left', xPercent: 8, yPercent: 45 },
    ],
  },
  {
    id: 'filter_belt',
    name: 'Filtro de Banda Horizontal',
    tagPrefix: 'FLT-BND',
    category: 'filtrado',
    description: 'Banda horizontal de vacío continuo para lavado y filtrado',
    defaultWidth: 130,
    defaultHeight: 65,
    svgSymbol: (props) => React.createElement(SvgBeltFilter, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Cola', type: 'target', position: 'left', xPercent: 20, yPercent: 10 },
      { id: 'wash_water', name: 'Agua de Lavado', type: 'target', position: 'top', xPercent: 60, yPercent: 12 },
      { id: 'cake_out', name: 'Descarga de Queque', type: 'source', position: 'right', xPercent: 98, yPercent: 50 },
      { id: 'filtrate_out', name: 'Filtrado', type: 'source', position: 'bottom', xPercent: 50, yPercent: 92 },
    ],
  },

  // 9. RELAVES Y AGUA
  {
    id: 'terminal_concentrate',
    name: 'Terminal: Concentrado Final',
    tagPrefix: 'CONC-FIN',
    category: 'relaves',
    description: 'Punto final del concentrado comercial vendible',
    defaultWidth: 60,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgStreamTerminalConcentrate, props),
    ports: [
      { id: 'stream_in', name: 'Llegada Concentrado', type: 'target', position: 'top', xPercent: 50, yPercent: 2.8 },
    ],
  },
  {
    id: 'terminal_tailings',
    name: 'Terminal: Relave Final',
    tagPrefix: 'REL-FIN',
    category: 'relaves',
    description: 'Punto final de descarga de relaves a la presa',
    defaultWidth: 60,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgStreamTerminalTailings, props),
    ports: [
      { id: 'stream_in', name: 'Llegada Relaves', type: 'target', position: 'top', xPercent: 50, yPercent: 2.8 },
    ],
  },
  {
    id: 'terminal_feed',
    name: 'Terminal: Alimentación Fresca (Feed)',
    tagPrefix: 'FEED',
    category: 'relaves',
    description: 'Origen de mineral fresco que entra al diagrama',
    defaultWidth: 70,
    defaultHeight: 40,
    svgSymbol: (props) => React.createElement(SvgStreamTerminalFeed, props),
    ports: [
      { id: 'feed_out', name: 'Flujo Alimentación', type: 'source', position: 'right', xPercent: 83, yPercent: 50 },
    ],
  },
  {
    id: 'tailings_dam',
    name: 'Depósito / Presa de Relaves',
    tagPrefix: 'TFS',
    category: 'relaves',
    description: 'Instalación de almacenamiento de relaves (TSF)',
    defaultWidth: 130,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgTailingsDam, props),
    ports: [
      { id: 'tailings_in', name: 'Descarga Spigots', type: 'target', position: 'left', xPercent: 10, yPercent: 40 },
      { id: 'water_pond_out', name: 'Espejo de Agua', type: 'source', position: 'top', xPercent: 40, yPercent: 45 },
    ],
  },
  {
    id: 'water_recovery',
    name: 'Balsa de Recuperación de Agua',
    tagPrefix: 'BLS',
    category: 'relaves',
    description: 'Balsa flotante con bombas de captación de agua clara',
    defaultWidth: 110,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgWaterRecoveryBarge, props),
    ports: [
      { id: 'water_intake', name: 'Captación Espejo', type: 'target', position: 'bottom', xPercent: 50, yPercent: 80 },
      { id: 'pump_discharge', name: 'Impulsión a Planta', type: 'source', position: 'right', xPercent: 96, yPercent: 25 },
    ],
  },

  // 10. TRANSPORTE
  {
    id: 'conveyor_belt',
    name: 'Faja Transportadora',
    tagPrefix: 'CV',
    category: 'transporte',
    description: 'Transporte continuo de mineral a granel entre circuitos',
    defaultWidth: 160,
    defaultHeight: 60,
    svgSymbol: (props) => React.createElement(SvgConveyorBelt, props),
    ports: [
      { id: 'feed_tail', name: 'Cola de Carga', type: 'target', position: 'left', xPercent: 12, yPercent: 30 },
      { id: 'head_discharge', name: 'Descarga de Cabeza', type: 'source', position: 'right', xPercent: 94, yPercent: 45 },
    ],
    defaultSpecs: { Ancho: '48"', Longitud: '350 m', Capacidad: '4,000 tph' },
  },

  // 11. BOMBEO
  {
    id: 'slurry_pump',
    name: 'Bomba Centrífuga de Pulpa',
    tagPrefix: 'BMB',
    category: 'bombeo',
    description: 'Bomba para pulpas abrasivas de alta densidad (Warman / Metso)',
    defaultWidth: 80,
    defaultHeight: 80,
    svgSymbol: (props) => React.createElement(SvgSlurryPump, props),
    ports: [
      { id: 'suction_in', name: 'Succión (Inlet)', type: 'target', position: 'left', xPercent: 6, yPercent: 52 },
      { id: 'discharge_out', name: 'Descarga (Impulsión)', type: 'source', position: 'top', xPercent: 68, yPercent: 16 },
    ],
    defaultSpecs: { Modelo: 'Warman 20/18 TU-AH', Caudal: '2,800 m³/h', TDH: '42 m' },
  },
  {
    id: 'pump_vertical',
    name: 'Bomba Vertical de Sumidero',
    tagPrefix: 'BMB-V',
    category: 'bombeo',
    description: 'Bomba vertical cantilever para sumideros de derrames',
    defaultWidth: 70,
    defaultHeight: 110,
    svgSymbol: (props) => React.createElement(SvgVerticalPump, props),
    ports: [
      { id: 'sump_suction', name: 'Succión Sumidero', type: 'target', position: 'bottom', xPercent: 45, yPercent: 92 },
      { id: 'discharge_out', name: 'Descarga', type: 'source', position: 'right', xPercent: 90, yPercent: 20 },
    ],
  },

  // 12. REACTIVOS
  {
    id: 'reagent_tank',
    name: 'Tanque de Preparación de Reactivos',
    tagPrefix: 'TK-RCT',
    category: 'reactivos',
    description: 'Tanque con agitador para disolución y mezcla de reactivos',
    defaultWidth: 90,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgReagentPrepTank, props),
    ports: [
      { id: 'powder_feed', name: 'Adición Polvo / Seco', type: 'target', position: 'top', xPercent: 25, yPercent: 12 },
      { id: 'water_feed', name: 'Agua de Dilución', type: 'target', position: 'top', xPercent: 65, yPercent: 26 },
      { id: 'solution_out', name: 'Solución a Dosificación', type: 'source', position: 'right', xPercent: 96, yPercent: 75 },
    ],
  },
  {
    id: 'dosing_pump',
    name: 'Bomba Dosificadora de Reactivos',
    tagPrefix: 'BMB-DOS',
    category: 'reactivos',
    description: 'Bomba de diafragma de desplazamiento positivo de precisión',
    defaultWidth: 80,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgDosingPump, props),
    ports: [
      { id: 'suction_in', name: 'Succión Tanque', type: 'target', position: 'bottom', xPercent: 70, yPercent: 90 },
      { id: 'discharge_out', name: 'Inyección Reactivo', type: 'source', position: 'top', xPercent: 70, yPercent: 14 },
    ],
  },
  {
    id: 'reagent_addition',
    name: 'Punto de Adición de Reactivo',
    tagPrefix: 'INJ',
    category: 'reactivos',
    description: 'Punto de inyección de reactivo a tubería o cajón',
    defaultWidth: 50,
    defaultHeight: 60,
    svgSymbol: (props) => React.createElement(SvgReagentAdditionPoint, props),
    ports: [
      { id: 'dosing_in', name: 'Llegada Reactivo', type: 'target', position: 'top', xPercent: 50, yPercent: 12 },
      { id: 'injection_out', name: 'Inyección en Flujo', type: 'source', position: 'bottom', xPercent: 50, yPercent: 85 },
    ],
  },

  // 13. ALMACENAMIENTO Y TANQUES
  {
    id: 'slurry_tank',
    name: 'Tanque Acondicionador Agitado',
    tagPrefix: 'TK-AGI',
    category: 'almacenamiento',
    description: 'Tanque pulmón con agitador para homogeneización de pulpa',
    defaultWidth: 90,
    defaultHeight: 100,
    svgSymbol: (props) => React.createElement(SvgSlurryTank, props),
    ports: [
      { id: 'feed_top', name: 'Alimentación', type: 'target', position: 'top', xPercent: 30, yPercent: 24 },
      { id: 'discharge_bottom', name: 'Descarga Fondo', type: 'source', position: 'right', xPercent: 90, yPercent: 85 },
    ],
  },

  // 14. AUXILIARES
  {
    id: 'distributor_box',
    name: 'Cajón Distribuidor de Flujo',
    tagPrefix: 'CJ-DST',
    category: 'auxiliares',
    description: 'Cajón divisor con vertederos para repartir pulpa a líneas paralelas',
    defaultWidth: 90,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgDistributorBox, props),
    ports: [
      { id: 'feed_in', name: 'Alimentación Central', type: 'target', position: 'top', xPercent: 50, yPercent: 6 },
      { id: 'split_1', name: 'Línea 1', type: 'source', position: 'bottom', xPercent: 28, yPercent: 96 },
      { id: 'split_2', name: 'Línea 2', type: 'source', position: 'bottom', xPercent: 50, yPercent: 96 },
      { id: 'split_3', name: 'Línea 3', type: 'source', position: 'bottom', xPercent: 72, yPercent: 96 },
    ],
  },

  // 15. INSTRUMENTACIÓN
  {
    id: 'flowmeter',
    name: 'Flujómetro Magnético (FIT)',
    tagPrefix: 'FIT',
    category: 'instrumentacion',
    description: 'Medición de caudal volumétrico en tubería de pulpa',
    defaultWidth: 60,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgFlowmeter, props),
    ports: [
      { id: 'pipe_mount', name: 'Conexión Tubería', type: 'both', position: 'bottom', xPercent: 50, yPercent: 92 },
    ],
  },
  {
    id: 'densimeter',
    name: 'Densímetro Nuclear (DIT)',
    tagPrefix: 'DIT',
    category: 'instrumentacion',
    description: 'Medición en línea de densidad de pulpa y % de sólidos',
    defaultWidth: 60,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgDensimeter, props),
    ports: [
      { id: 'pipe_mount', name: 'Conexión Tubería', type: 'both', position: 'bottom', xPercent: 50, yPercent: 92 },
    ],
  },
  {
    id: 'particle_analyzer',
    name: 'Analizador Granulométrico (PSI)',
    tagPrefix: 'PSI',
    category: 'instrumentacion',
    description: 'Medición en línea de P80 y distribución de tamaño de partículas',
    defaultWidth: 60,
    defaultHeight: 70,
    svgSymbol: (props) => React.createElement(SvgParticleSizeAnalyzer, props),
    ports: [
      { id: 'sample_in', name: 'Toma de Muestra', type: 'target', position: 'bottom', xPercent: 50, yPercent: 90 },
    ],
  },
  {
    id: 'control_valve',
    name: 'Válvula de Control',
    tagPrefix: 'FCV',
    category: 'instrumentacion',
    description: 'Válvula modulante neumática con actuador de diafragma',
    defaultWidth: 60,
    defaultHeight: 60,
    svgSymbol: (props) => React.createElement(SvgControlValve, props),
    ports: [
      { id: 'inlet', name: 'Entrada', type: 'target', position: 'left', xPercent: 20, yPercent: 63 },
      { id: 'outlet', name: 'Salida', type: 'source', position: 'right', xPercent: 80, yPercent: 63 },
    ],
  },
];

// Initialize custom equipment from localStorage if present
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    const customStored = localStorage.getItem('metalflow-custom-equipment');
    if (customStored) {
      const customList: EquipmentDefinition[] = JSON.parse(customStored);
      customList.forEach((customEq) => {
        const idx = EQUIPMENT_CATALOG.findIndex((e) => e.id === customEq.id);
        if (idx >= 0) {
          EQUIPMENT_CATALOG[idx] = customEq;
        } else {
          EQUIPMENT_CATALOG.push(customEq);
        }
      });
    }
  }
} catch (e) {
  console.error('Error loading custom equipment:', e);
}

