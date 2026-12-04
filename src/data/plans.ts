// ============================================================================
// PLANES, PRECIOS, MONEDAS Y CUPONES — ARCHIVO DESACOPLADO
// ============================================================================
// Edita aquí precios, beneficios o cupones sin modificar ningún componente UI.

export type PlanId = 'free' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'annual';
export type CurrencyCode = 'USD' | 'PEN';

export interface PricingPlan {
  id: PlanId;
  name: string;
  subtitle: string;
  badge?: string;
  popular?: boolean;
  monthlyPriceUSD: number | null; // null = A medida
  annualDiscountPct: number; // ej. 20 => 20% descuento
  ctaLabel: string;
  features: string[];
  limitations?: string[];
}

export const EXCHANGE_RATE_PEN = 3.75; // Tipo de cambio referencial USD -> PEN

export const PROMO_COUPONS: Record<string, { discountPct: number; label: string }> = {
  MINERIA20: { discountPct: 20, label: '20% de descuento lanzamiento' },
  UNI15: { discountPct: 15, label: '15% beneficio comunidad ingeniería' },
  METAL10: { discountPct: 10, label: '10% descuento primer periodo' },
};

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Starter / Free',
    subtitle: 'Para estudiantes, pruebas rápidas y validaciones puntuales en planta.',
    monthlyPriceUSD: 0,
    annualDiscountPct: 0,
    ctaLabel: 'Comenzar Gratis',
    features: [
      'Acceso completo a MetalFlow PFD (hasta 2 proyectos en la nube)',
      'Balance de Masa y Eficiencia (-200 Mallas)',
      'Procesador y Limpieza Rápida de Datos (CSV/XLSX)',
      'Exportación estándar PNG / JSON y límites diarios de cálculo',
      'Soporte comunitario vía documentación y correo',
    ],
  },
  {
    id: 'pro',
    name: 'Ingeniero Pro',
    subtitle: 'El arsenal completo para ingenieros metalurgistas, consultores y jefes de guardia.',
    badge: 'Más Popular',
    popular: true,
    monthlyPriceUSD: 29,
    annualDiscountPct: 20,
    ctaLabel: 'Suscribirse a Pro',
    features: [
      'Acceso ilimitado a todos los módulos Pro (Hidrociclones, PCA, Auditoría, Bombas)',
      'MetalFlow PFD sin límite de proyectos en la nube + exportación PPTX/PDF avanzada',
      'Curvas de Tromp, reconciliación multivariable y reportes ejecutivos descargables',
      'Ejecuciones ilimitadas sin cola de espera y sin marca de agua',
      'Soporte técnico prioritario en horario laboral (PET / UTC-5)',
    ],
  },
  {
    id: 'enterprise',
    name: 'Planta / Enterprise',
    subtitle: 'Para unidades mineras, ingenierías y equipos corporativos multi-usuario.',
    badge: 'Corporativo',
    monthlyPriceUSD: null,
    annualDiscountPct: 0,
    ctaLabel: 'Solicitar Cotización',
    features: [
      'Licenciamiento multi-usuario con SSO corporativo y gestión de roles',
      'Acceso a ComminutionSim y módulos calibrados con data real de tu planta',
      'Despliegue privado / dedicado (VPC o nube propia) y NDA de confidencialidad',
      'Desarrollo de módulos a medida e integración con historiadores PI System',
      'Capacitación in-house para el equipo metalúrgico y SLA dedicado 99.9%',
    ],
  },
];

export function computePlanPrice(
  monthlyPriceUSD: number | null,
  billing: BillingCycle,
  currency: CurrencyCode,
  couponDiscountPct = 0
): {
  perMonth: number | null;
  totalBilled: number | null;
  symbol: string;
} {
  const symbol = currency === 'PEN' ? 'S/' : '$';
  if (monthlyPriceUSD === null) {
    return { perMonth: null, totalBilled: null, symbol };
  }
  const rate = currency === 'PEN' ? EXCHANGE_RATE_PEN : 1;
  const baseMonthly = monthlyPriceUSD * rate;
  const cycleMultiplier = billing === 'annual' ? 0.8 : 1; // 20% off anual
  const couponMultiplier = 1 - couponDiscountPct / 100;
  const finalMonthly = Math.round(baseMonthly * cycleMultiplier * couponMultiplier * 100) / 100;
  const totalBilled =
    billing === 'annual' ? Math.round(finalMonthly * 12 * 100) / 100 : finalMonthly;

  return {
    perMonth: finalMonthly,
    totalBilled,
    symbol,
  };
}
