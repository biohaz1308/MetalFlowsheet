// ============================================================================
// CATÁLOGO DE MÓDULOS DE INGENIERÍA — ARCHIVO DESACOPLADO
// ============================================================================
// Para agregar o actualizar un módulo (interno en Vercel o externo en Streamlit Cloud,
// Hugging Face Spaces, Render, Railway, etc.), edita únicamente este archivo.
//
// launchType:
//   - 'internal': Abre una ruta SPA dentro de esta misma app en Vercel (ej. '/app/metalflow')
//   - 'external': Abre una URL externa en nueva pestaña con loader de transición
//                 (cuando url empieza con 'https://', redirige; si está vacío o es '#demo',
//                  muestra vista previa técnica en el modal de lanzamiento).

export type ModuleCategory =
  | 'Hidrociclones'
  | 'Balances y Simulación'
  | 'Análisis Estadístico'
  | 'Utilidades de Planta';

export type AccessTier = 'free' | 'pro' | 'enterprise';

export type LaunchType = 'internal' | 'external';

export interface TechSheetBlueprintNode {
  label: string;
  detail: string;
}

export interface EngineeringModule {
  id: string;
  name: string;
  shortTitle: string;
  category: ModuleCategory;
  access: AccessTier;
  version: string;
  status: 'live' | 'beta' | 'ready';
  featured?: boolean;
  iconName:
    | 'Workflow'
    | 'Gauge'
    | 'Scale'
    | 'ScatterChart'
    | 'Cpu'
    | 'Activity'
    | 'FileSpreadsheet'
    | 'Droplets';
  description: string;
  tags: string[];
  launchType: LaunchType;
  /** Ruta interna (ej. '/app/metalflow') o URL externa (ej. 'https://mi-app.streamlit.app') */
  url: string;
  /** Etiqueta de tecnología/host mostrada en la ficha técnica */
  runtimeLabel: string;
  techSheet: {
    objective: string;
    inputs: string[];
    methodology: string;
    outputs: string[];
    blueprintFlow: TechSheetBlueprintNode[];
    validationNote: string;
  };
}

export const MODULE_CATEGORIES: Array<'Todos' | ModuleCategory> = [
  'Todos',
  'Balances y Simulación',
  'Hidrociclones',
  'Análisis Estadístico',
  'Utilidades de Planta',
];

export const ENGINEERING_MODULES: EngineeringModule[] = [
  {
    id: 'metalflow-pfd',
    name: 'MetalFlow — Editor de Flowsheets PFD y Balance de Masa',
    shortTitle: 'MetalFlow Plant Flowsheet',
    category: 'Balances y Simulación',
    access: 'free',
    version: 'v2.8',
    status: 'live',
    featured: true,
    iconName: 'Workflow',
    description:
      'Estudio interactivo CAD para diseñar diagramas de flujo de plantas concentradoras con simbología metalúrgica, cajetines vinculados en vivo, balances de masa, agua, reactivos y energía, más exportación a PDF, PNG, SVG y PowerPoint.',
    tags: ['PFD Interactivo', 'Balance en Vivo', 'Exportación PPTX/PDF', 'Cloud Supabase'],
    launchType: 'internal',
    url: '/app/metalflow',
    runtimeLabel: 'Módulo Nativo Integrado (React + XYFlow)',
    techSheet: {
      objective:
        'Estandarizar la creación de Flowsheets de plantas concentradoras (Chancado, Molienda SAG/Bolas, Clasificación, Flotación, Espesamiento y Relaves) con balances de masa sincronizados automáticamente en cada corriente y cajetín.',
      inputs: [
        'Equipos de proceso arrastrables desde biblioteca metalúrgica normalizada (+60 símbolos)',
        'Corrientes de pulpa, agua, reactivos, aire y energía con propiedades operativas',
        'Variables de alimentación: TMS/h, % Sólidos, Gravedad Específica, Leyes (Cu, Mo, Au, Ag)',
        'Formato de lámina de ingeniería (A3, A1, 16:9) y cajetín normativo editable',
      ],
      methodology:
        'Motor de grafos dirigido (React Flow) acoplado a un solucionador iterativo de balances de masa por nodos y etapas, con aislamiento por capas (Proceso, Agua, Reactivos, Eléctrico) y actualización reactiva de tablas vinculadas.',
      outputs: [
        'Planos PFD de alta resolución en PDF vectorial, SVG y PNG listos para reportes técnicos',
        'Presentaciones ejecutivas editables en formato PowerPoint (.pptx)',
        'Tablas de balance de masa, agua, reactivos y energía exportables y trazables',
        'Guardado en la nube con Supabase (2 proyectos gratis, ilimitados en Plan Pro)',
      ],
      blueprintFlow: [
        { label: 'Biblioteca CAD', detail: 'Equipos & Capas PFD' },
        { label: 'Motor de Balance', detail: 'TMS, %S, Leyes & Agua' },
        { label: 'Cajetines Vivos', detail: 'Tablas Auto-calculadas' },
        { label: 'Entregables', detail: 'PDF / PPTX / SVG / Cloud' },
      ],
      validationNote:
        'Módulo activo en producción dentro de esta plataforma. Inicia sesión una sola vez y guarda tus proyectos en la nube.',
    },
  },
  {
    id: 'hydrocyclone-sizing',
    name: 'Dimensionamiento y Curvas de Capacidad de Hidrociclones',
    shortTitle: 'HydroCyclone Pro',
    category: 'Hidrociclones',
    access: 'pro',
    version: 'v2.4',
    status: 'ready',
    iconName: 'Gauge',
    description:
      'Calcula diámetros nominales, configuración de apex/vortex, presión óptima de operación, curva de partición de Tromp (d50c) y número de ciclones en operación y standby para circuitos cerrados.',
    tags: ['Plitt / Nageswararao', 'Curva Tromp', 'd50c & Bypass', 'Selección Batería'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL real de Streamlit Cloud / Hugging Face / Vercel
    url: 'https://hydrocyclones-demo.streamlit.app',
    runtimeLabel: 'App Externa (Streamlit Cloud / Python)',
    techSheet: {
      objective:
        'Dimensionar baterías de hidrociclones y simular sensibilidad operativa ante cambios de tonelaje, dilución y granulometría de alimentación para maximizar eficiencia de clasificación.',
      inputs: [
        'Tonelaje seco de alimentación (TMS/h) y % sólidos en peso en alimentación',
        'Gravedad específica del mineral (SG) y granulometría F80 / distribución por mallas',
        'Presión de operación objetivo (kPa / psi) y corte deseado d50c (µm)',
        'Geometría de referencia (Dc, Di, Do, Du, altura cilíndrica y ángulo de cono)',
      ],
      methodology:
        'Implementación calibrable de modelos empíricos de Plitt (1976) y Nageswararao con ajuste de bypass de finos (Rf), corrección por viscosidad de pulpa (Kawatra) y simulación de curva de partición real vs. corregida.',
      outputs: [
        'Número óptimo de ciclones operativos + reserva (standby) y dimensiones recomendadas',
        'Curva de partición de Tromp (real y corregida) con parámetros d50c, alfa (α) e imperfección (I)',
        'Predicción de % sólidos en Overflow y Underflow, flujo volumétrico (m³/h) y P80',
        'Reporte técnico descargable en PDF y hoja de cálculo Excel con tablas de sensibilidad',
      ],
      blueprintFlow: [
        { label: 'Datos de Pulpa', detail: 'TMS, %S, SG, F80' },
        { label: 'Modelo Plitt/Nag.', detail: 'Presión, Dc, Apex/Vortex' },
        { label: 'Curva Tromp', detail: 'd50c, Rf, Nitidez α' },
        { label: 'Reporte Batería', detail: 'Excel / PDF Técnico' },
      ],
      validationNote:
        'Calibrado con datos de plantas concentradoras de cobre y polimetálicos de gran y mediana minería.',
    },
  },
  {
    id: 'mass-balance-200',
    name: 'Balance de Masa y Eficiencia de Clasificación (-200 Mallas)',
    shortTitle: 'Balance -200 Mallas',
    category: 'Balances y Simulación',
    access: 'free',
    version: 'v1.9',
    status: 'ready',
    iconName: 'Scale',
    description:
      'Ejecuta balances rápidos de dos y tres productos en circuitos de molienda-clasificación, calcula carga circulante (%CC), eficiencia de clasificación en malla #200 y reconcilia muestras de laboratorio.',
    tags: ['Carga Circulante', 'Malla -200', 'Reconciliación', 'Acceso Gratuito'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL real de Streamlit Cloud / módulo interno
    url: 'https://mass-balance-200.streamlit.app',
    runtimeLabel: 'App Externa (Streamlit Cloud / Python)',
    techSheet: {
      objective:
        'Eliminar errores manuales en hojas de cálculo al calcular la carga circulante, recuperación de agua al underflow y eficiencia de clasificación de nidos de ciclones a partir de muestreos de planta.',
      inputs: [
        'Análisis granulométrico (% acumulado pasante o retenido) de Alimento, Overflow y Underflow',
        'Porcentajes de sólidos medidos en las tres corrientes (F, O, U)',
        'Tonelaje fresco de alimentación al circuito (opcional para flujos absolutos en t/h)',
      ],
      methodology:
        'Cálculo clásico por malla individual y reconciliación multivariada por mínimos cuadrados ponderados (algoritmo de Lagrange) para minimizar la suma de residuales entre valores medidos y ajustados.',
      outputs: [
        'Carga Circulante (%CC) reconciliada y comparación frente a cálculo por % sólidos',
        'Eficiencia de clasificación real y corregida en malla -200 (75 µm) y bypass de agua',
        'Gráfico de paridad (Medido vs. Ajustado) para detectar errores de muestreo en laboratorio',
        'Exportación directa en XLSX y CSV con trazabilidad de factores de corrección',
      ],
      blueprintFlow: [
        { label: 'Muestreo Mallas', detail: 'F, O/F y U/F (% -200)' },
        { label: 'Reconciliación', detail: 'Mínimos Cuadrados' },
        { label: 'KPIs Circuito', detail: '%CC, Eficiencia, Bypass' },
        { label: 'Auditoría', detail: 'Paridad & Export XLSX' },
      ],
      validationNote:
        'Incluye validación automática de inconsistencias físicas (ej. % pasante O/F menor al alimento).',
    },
  },
  {
    id: 'multivariate-pca',
    name: 'Análisis Estadístico Multivariable, Correlaciones y PCA',
    shortTitle: 'MetalStats PCA',
    category: 'Análisis Estadístico',
    access: 'pro',
    version: 'v2.1',
    status: 'ready',
    iconName: 'ScatterChart',
    description:
      'Explora relaciones no obvias entre variables de molienda, dosificación de reactivos y recuperación metalúrgica mediante PCA, mapas de calor de correlación, regresiones robustas y clustering de regímenes operativos.',
    tags: ['PCA / Biplot', 'Correlaciones', 'K-Means Operativo', 'KPIs Recuperación'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL real de Streamlit Cloud / Hugging Face
    url: 'https://metalstats-pca.streamlit.app',
    runtimeLabel: 'App Externa (Python + Scikit-Learn)',
    techSheet: {
      objective:
        'Descubrir qué variables de proceso (P80, pH, colectores, potencial redox, leyes de cabeza) gobiernan realmente la variabilidad de la recuperación y la ley de concentrado en operaciones mineras.',
      inputs: [
        'Dataset histórico de planta en CSV o Excel (PI System, reportes de guardia, balances diarios)',
        'Selección de variable objetivo (ej. Recuperación Cu %, Ley Conc %, Consumo kWh/t)',
        'Parámetros de preprocesamiento: estandarización Z-score, imputación y filtrado de outliers',
      ],
      methodology:
        'Pipeline estadístico en Python (Scikit-Learn & SciPy): análisis de correlación Pearson/Spearman, Descomposición en Componentes Principales (PCA) con Biplot interactivo, importancia por Random Forest y segmentación de campañas de mineral.',
      outputs: [
        'Scree Plot de varianza explicada y Biplot interactivo (PC1 vs PC2) por tipo de mineral',
        'Matriz de correlación filtrable con p-valores de significancia estadística',
        'Ranking cuantitativo de drivers críticos sobre el KPI metalúrgico seleccionado',
        'Paquete de gráficos vectoriales PNG/SVG y resumen ejecutivo exportable a PDF',
      ],
      blueprintFlow: [
        { label: 'Histórico PI', detail: 'CSV / XLSX Operativo' },
        { label: 'Preproceso', detail: 'Escalado & Outliers' },
        { label: 'Motor PCA/ML', detail: 'Biplot, Loadings, RF' },
        { label: 'Insights', detail: 'Drivers de Recuperación' },
      ],
      validationNote:
        'Diseñado específicamente para datos con ruido industrial, colinealidad alta y cambios de litología.',
    },
  },
  {
    id: 'grinding-simulator',
    name: 'Simulador de Circuitos de Molienda y Clasificación',
    shortTitle: 'ComminutionSim',
    category: 'Balances y Simulación',
    access: 'enterprise',
    version: 'v3.0',
    status: 'beta',
    iconName: 'Cpu',
    description:
      'Modela circuitos SABC-A, SABC-B y molienda convencional (SAG + Bolas + Ciclones + Chancado de Pebbles) evaluando potencia específica, Bond Wi, geometalurgia y optimización de throughput.',
    tags: ['Circuitos SABC', 'Bond / Morrell', 'Balance Poblacional', 'Enterprise'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL de despliegue privado o Hugging Face / Railway
    url: 'https://comminution-sim.metalprocess.app',
    runtimeLabel: 'Motor Híbrido (FastAPI + React)',
    techSheet: {
      objective:
        'Evaluar escenarios What-If de capacidad de tratamiento (tpd), tamaño de molienda P80 y consumo específico de energía (kWh/t) ante cambios de dureza (A×b, BWi) antes de intervenir la planta real.',
      inputs: [
        'Caracterización geometalúrgica: A×b, BWi (kWh/t), RWi, gravedad específica y F80',
        'Dimensiones de molinos SAG/Bolas, nivel de llenado (%Jc, %Jt), velocidad crítica (%Nc)',
        'Configuración de parrillas, zarandas, chancadora de pebbles y batería de hidrociclones',
      ],
      methodology:
        'Combinación de modelos energéticos de Bond y Morrell con balance poblacional (funciones de selección y fractura) calibrable con muestreos de encuesta (plant surveys) propios de cada unidad minera.',
      outputs: [
        'Distribución granulométrica simulada en cada punto del circuito (F80, T80, P80)',
        'Potencia consumida por equipo (kW), energía específica global (kWh/t) y cuello de botella',
        'Curvas de trade-off Tonelaje vs. P80 para distintas unidades geometalúrgicas',
        'Escenarios comparativos exportables a Excel y compatibles con MetalFlow PFD',
      ],
      blueprintFlow: [
        { label: 'Geometalurgia', detail: 'A×b, BWi, SG, F80' },
        { label: 'Modelo SAG/Bolas', detail: 'Potencia & Fractura' },
        { label: 'Lazo Cerrado', detail: 'Pebbles + Ciclones' },
        { label: 'Optimización', detail: 'tpd vs P80 vs kWh/t' },
      ],
      validationNote:
        'Incluye soporte para calibración dedicada con encuestas metalúrgicas reales en el Plan Planta / Enterprise.',
    },
  },
  {
    id: 'equipment-audit',
    name: 'Evaluación Técnica de Desviaciones y Equipos',
    shortTitle: 'PlantAudit KPIs',
    category: 'Utilidades de Planta',
    access: 'pro',
    version: 'v1.7',
    status: 'ready',
    iconName: 'Activity',
    description:
      'Audita desviaciones entre criterios de diseño y operación real en chancadoras, molinos, bombas y celdas de flotación; genera alertas tempranas de pérdida de eficiencia y reportes de brechas.',
    tags: ['Diseño vs Real', 'Disponibilidad', 'Cuellos de Botella', 'Auditoría'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL real de Streamlit Cloud
    url: 'https://plantaudit-kpis.streamlit.app',
    runtimeLabel: 'App Externa (Streamlit Cloud / Python)',
    techSheet: {
      objective:
        'Cuantificar brechas de desempeño equipo por equipo comparando la línea base de ingeniería de diseño frente a los registros históricos de operación y mantenimiento.',
      inputs: [
        'Criterios de diseño del equipo (capacidad nominal, potencia instalada, presión/flujo nominal)',
        'Registros operativos diarios/horarios (horas efectivas, detenciones, amperaje, presiones)',
        'Umbrales de alerta configurables (amarillo/rojo) por área de proceso',
      ],
      methodology:
        'Cálculo normalizado de OEE metalúrgico (Disponibilidad × Utilización × Tasa de Rendimiento), cartas de control estadístico SPC (Shewhart / CUSUM) y matriz de criticidad por pérdida de tonelaje.',
      outputs: [
        'Semáforo técnico de salud por equipo y ranking de desviaciones más costosas',
        'Gráficos SPC de deriva operativa (ej. desgaste progresivo de impulsores o forros)',
        'Estimación de tonelaje perdido por restricciones mecánicas vs. restricciones de proceso',
        'Informe ejecutivo de auditoría técnica en formato PDF listo para comité operativo',
      ],
      blueprintFlow: [
        { label: 'Línea Base', detail: 'Criterios de Diseño' },
        { label: 'Motor SPC', detail: 'Desviaciones & Derivas' },
        { label: 'Matriz Brechas', detail: 'Criticidad & OEE' },
        { label: 'Informe Comité', detail: 'PDF & Alertas KPI' },
      ],
      validationNote:
        'Compatible con estructuras de exportación estándar de SAP PM, PI Vision y hojas de control de guardia.',
    },
  },
  {
    id: 'data-cleaner',
    name: 'Procesador y Limpieza Rápida de Datos Operativos (CSV/XLSX)',
    shortTitle: 'OreClean Datos',
    category: 'Utilidades de Planta',
    access: 'free',
    version: 'v1.5',
    status: 'ready',
    iconName: 'FileSpreadsheet',
    description:
      'Depura en segundos historiales crudos de PI System o SCADA: elimina etiquetas "Bad/Shutdown", filtra outliers, sincroniza timestamps por turno/guardia y entrega tablas limpias para análisis o Power BI.',
    tags: ['PI System / SCADA', 'Limpieza Outliers', 'Agrupación Turnos', 'Acceso Gratuito'],
    launchType: 'external',
    // TODO: Reemplaza con tu URL real de Streamlit Cloud / WebAssembly
    url: 'https://oreclean-data.streamlit.app',
    runtimeLabel: 'App Externa (Streamlit / Pandas)',
    techSheet: {
      objective:
        'Ahorrar horas de limpieza manual en Excel convirtiendo exportaciones ruidosas de historiadores industriales en datasets consistentes, validados y listos para modelamiento o reportes gerenciales.',
      inputs: [
        'Archivos CSV o Excel (.xlsx) exportados desde PI DataLink, SCADA, LIMS o reportes diarios',
        'Reglas opcionales de filtrado: detección de planta detenida (tonelaje < umbral) y rangos físicos',
        'Frecuencia de remuestreo deseada (minutal, horaria, por guardia de 12h o diaria)',
      ],
      methodology:
        'Motor vectorizado de curación de series de tiempo: reemplazo de strings de error de sensores, imputación controlada, detección de valores atípicos por IQR / Z-score modificado y perfilado automático de completitud.',
      outputs: [
        'Dataset depurado descargable en CSV UTF-8 o Excel multi-hoja con diccionario de variables',
        'Reporte automático de calidad de datos (% faltantes, % outliers removidos por tag)',
        'Estadísticos descriptivos (media, mediana, P10, P90, desviación estándar) por guardia',
      ],
      blueprintFlow: [
        { label: 'Carga Cruda', detail: 'CSV / XLSX PI-SCADA' },
        { label: 'Reglas Planta', detail: 'Filtro Paradas & Bad' },
        { label: 'Curación', detail: 'Outliers & Remuestreo' },
        { label: 'Dataset Limpio', detail: 'Listo para PCA / BI' },
      ],
      validationNote:
        'Procesamiento en memoria volátil: tus archivos operativos nunca se almacenan permanentemente sin tu autorización.',
    },
  },
  {
    id: 'slurry-pump-sizing',
    name: 'Hidráulica de Pulpas y Selección de Bombas Centrífugas',
    shortTitle: 'SlurryPump Hidráulica',
    category: 'Hidrociclones',
    access: 'pro',
    version: 'v1.6',
    status: 'ready',
    iconName: 'Droplets',
    description:
      'Calcula velocidad crítica de sedimentación (Durand/Wasp), pérdidas de carga en tuberías de pulpa, TDH, NPSH disponible y factor de derrateo para seleccionar bombas de alimentación a ciclones y relaves.',
    tags: ['TDH & NPSHa', 'Vel. Crítica', 'Derrateo Pulpa', 'Alimentación Ciclones'],
    launchType: 'external',
    // TODO: Puedes integrar aquí tu proyecto PumpDim_Web como módulo interno o externo
    url: 'https://slurrypump-demo.streamlit.app',
    runtimeLabel: 'Módulo Integrable (Web / Python)',
    techSheet: {
      objective:
        'Dimensionar líneas de transporte de pulpa y validar puntos de operación de bombas centrífugas evitando embancamiento de tuberías, cavitación y sobredimensionamiento energético.',
      inputs: [
        'Caudal de pulpa (m³/h), % sólidos, SG del sólido, d50 y d85 del mineral',
        'Geometría de línea: diámetro interno, longitud, desnivel estático, accesorios y material',
        'Presión requerida en descarga (ej. entrada a batería de hidrociclones) y elevación msnm',
      ],
      methodology:
        'Correlaciones hidráulicas industriales para flujo heterogéneo (Durand, Oroskar-Turian y Wasp), cálculo de fricción Darcy-Weisbach ajustada por densidad de mezcla y factores de derrateo HR/ER.',
      outputs: [
        'Velocidad de flujo vs. Velocidad límite de deposición (margen de seguridad)',
        'Curva del sistema (TDH vs Caudal), potencia al eje requerida (kW) y NPSHa vs altitud',
        'Hoja de datos hidráulica exportable para requisición de bombas Warman / Weir / Metso',
      ],
      blueprintFlow: [
        { label: 'Prop. Pulpa', detail: 'Q, %S, SG, d50/d85' },
        { label: 'Hidráulica', detail: 'Durand / Pérdidas Carga' },
        { label: 'Curva Sistema', detail: 'TDH, NPSHa, Derrateo' },
        { label: 'Datasheet', detail: 'Especificación Bomba' },
      ],
      validationNote:
        'Ideal para complementar HydroCyclone Pro y MetalFlow PFD en proyectos de ingeniería conceptual y básica.',
    },
  },
];
