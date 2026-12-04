// ============================================================================
// CONFIGURACIÓN CENTRAL DE MARCA — METALPROCESS ENGINEERING SUITE
// ============================================================================
// Cambia aquí el nombre, eslogan, contacto o redes y se actualizará en toda la web.
// Ideas alternativas de nombre: "MetalProcess", "Metal-Engineering", "MetalFlow Suite", "OreFlow Analytics"

export const BRAND_CONFIG = {
  name: 'MetalProcess',
  accentName: 'Suite',
  shortBadge: 'MP',
  tagline: 'Ecosistema SaaS de Ingeniería de Procesos Minerales',
  domain: 'metalprocess.app',
  email: 'contacto@metalprocess.app',
  supportEmail: 'soporte@metalprocess.app',
  location: 'Lima, Perú • Atención Global',
  supportHours: 'Lun – Vie: 08:00 – 19:00 (PET / UTC-5)',
  whatsappPhone: '+51 999 000 000',
  yapePlinNumber: '+51 999 000 000',
  yapePlinHolder: 'MetalProcess Engineering S.A.C.',
  social: {
    linkedin: 'https://www.linkedin.com',
    github: 'https://github.com/biohaz1308/MetalFlowsheet',
  },
  systemStatus: {
    label: 'Todos los sistemas operativos • 99.9% Uptime',
    operational: true,
  },
  // TODO: Conectar formulario de contacto con Formspree, EmailJS o API propia:
  // Ejemplo Formspree: 'https://formspree.io/f/tu_id_aqui'
  contactEndpoint: '',
} as const;
