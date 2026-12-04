// ============================================================================
// PREGUNTAS FRECUENTES (FAQ) — ARCHIVO DESACOPLADO
// ============================================================================

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'install',
    question: '¿Necesito instalar algún software pesado en mi PC o laptop de mina?',
    answer:
      'No. Todos los módulos de la plataforma funcionan 100% en la nube desde cualquier navegador moderno (Chrome, Edge, Safari o Firefox). Incluso el editor CAD interactivo MetalFlow y los módulos de cálculo corren sin instalaciones locales, sin licencias USB (dongles) y sin conflictos con TI corporativo.',
  },
  {
    id: 'security',
    question: '¿Cómo se protegen los datos operativos y balances de mi planta?',
    answer:
      'Todas las conexiones utilizan cifrado TLS/HTTPS en tránsito. Los proyectos guardados en MetalFlow se aíslan mediante Row Level Security (RLS) en PostgreSQL/Supabase, garantizando que solo tu cuenta acceda a tus diagramas. Los archivos CSV/XLSX cargados en utilidades de limpieza o estadística se procesan en sesiones temporales aisladas. Para empresas mineras, ofrecemos despliegue privado y acuerdo NDA.',
  },
  {
    id: 'custom-module',
    question: '¿Puedo solicitar un módulo personalizado calibrado para mi circuito específico?',
    answer:
      'Sí. Nuestro equipo de ingeniería metalúrgica y desarrollo desarrolla módulos dedicados (por ejemplo: modelos geometalúrgicos propios, calculadoras de dosificación de reactivos, simuladores de espesadores o balances calibrados a tu diagrama de flujo real) y los despliega de forma privada bajo tu cuenta Enterprise.',
  },
  {
    id: 'billing',
    question: '¿Cómo funciona la facturación, pagos locales (Yape/Plin/Transferencia) y cancelación?',
    answer:
      'Puedes suscribirte de forma mensual o anual (ahorrando 20%) en dólares (USD) o soles (PEN) usando tarjeta de crédito/débito, PayPal o pagos locales corporativos (Yape, Plin o transferencia bancaria con emisión de factura/boleta). Puedes cancelar o cambiar de plan en cualquier momento sin penalidades y mantendrás acceso hasta el fin del periodo pagado.',
  },
  {
    id: 'formats',
    question: '¿Qué formatos de archivo soportan para entrada y exportación de entregables?',
    answer:
      'Para entrada de datos operativos soportamos CSV, Excel (.xlsx/.xls) y JSON de proyecto. Para entregables de ingeniería soportamos exportación directa a PDF vectorial, PowerPoint (.pptx) editable, imágenes de alta resolución (PNG/SVG) y hojas de cálculo Excel con fórmulas y tablas listas para reportes de guardia o gerencia.',
  },
  {
    id: 'metalflow-included',
    question: '¿El editor MetalFlow Plant Flowsheet está incluido directamente aquí?',
    answer:
      'Sí. MetalFlow está integrado de forma nativa como módulo principal dentro de este ecosistema. Puedes abrirlo directamente desde el catálogo, diseñar tu planta concentradora con balance de masa en vivo y volver al portal en cualquier momento manteniendo tu misma sesión.',
  },
];
