import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Smartphone,
  Globe,
  CheckCircle2,
  ShieldCheck,
  Tag,
  Lock,
  Sparkles,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import {
  PricingPlan,
  BillingCycle,
  CurrencyCode,
  PROMO_COUPONS,
  computePlanPrice,
} from '../../data/plans';
import { BRAND_CONFIG } from '../../config/brand';

interface CheckoutModalProps {
  isOpen: boolean;
  plan: PricingPlan | null;
  billing: BillingCycle;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  onClose: () => void;
  onPaymentSuccess: (planId: 'pro' | 'enterprise') => void;
}

type PaymentMethod = 'card' | 'paypal' | 'local';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  plan,
  billing,
  currency,
  onChangeCurrency,
  onClose,
  onPaymentSuccess,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  // Card form fields (solo simulación UI — en producción usar Stripe Elements / Culqi.js / MercadoPago Brick)
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [operationCode, setOperationCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !plan) return null;

  const couponInfo = appliedCoupon ? PROMO_COUPONS[appliedCoupon] : null;
  const { perMonth, totalBilled, symbol } = computePlanPrice(
    plan.monthlyPriceUSD ?? 29,
    billing,
    currency,
    couponInfo?.discountPct || 0
  );

  const handleApplyCoupon = () => {
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) return;
    if (PROMO_COUPONS[normalized]) {
      setAppliedCoupon(normalized);
      setCouponFeedback(`Cupón ${normalized} aplicado (${PROMO_COUPONS[normalized].label})`);
    } else {
      setAppliedCoupon(null);
      setCouponFeedback('Cupón no válido. Prueba con MINERIA20 o UNI15.');
    }
  };

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (paymentMethod === 'card') {
      const rawCard = cardNumber.replace(/\s/g, '');
      if (!cardHolder.trim()) {
        setFormError('Ingresa el nombre del titular de la tarjeta.');
        return;
      }
      if (rawCard.length < 13) {
        setFormError('Ingresa un número de tarjeta válido (mín. 13 dígitos para prueba).');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setFormError('Ingresa la fecha de vencimiento en formato MM/AA.');
        return;
      }
      if (cardCvc.replace(/\D/g, '').length < 3) {
        setFormError('Ingresa un código CVC válido (3 o 4 dígitos).');
        return;
      }
    } else if (paymentMethod === 'paypal') {
      if (!payerEmail.includes('@')) {
        setFormError('Ingresa el correo de tu cuenta PayPal.');
        return;
      }
    } else if (paymentMethod === 'local') {
      if (operationCode.trim().length < 4) {
        setFormError('Ingresa el código de operación Yape / Plin / Transferencia (o cualquier código de prueba).');
        return;
      }
    }

    setIsProcessing(true);

    // ========================================================================
    // TODO: CONECTAR PASARELA DE PAGO REAL EN PRODUCCIÓN
    // ========================================================================
    // Opción A — Mercado Pago / Culqi (Perú & LATAM: Tarjetas + Yape + Plin):
    //   1. Llamar a tu Serverless Route en Vercel: POST /api/checkout-mercadopago
    //      con { planId: plan.id, billing, currency, coupon: appliedCoupon }
    //   2. Redirigir a `init_point` de Mercado Pago o tokenizar con Culqi.js (PK_LIVE_...)
    //   3. Configurar Webhook firmado en /api/webhooks/payments para actualizar
    //      la columna `plan` en Supabase (`public.profiles`).
    //
    // Opción B — Lemon Squeezy / Paddle / Stripe (Global SaaS):
    //   1. Insertar tu Publishable Key en .env: VITE_STRIPE_PUBLIC_KEY o VITE_LEMONSQUEEZY_STORE_ID
    //   2. Crear sesión de Checkout en /api/create-checkout-session
    //   3. Validar firma del webhook (Stripe-Signature / X-Signature) en backend
    //      antes de conceder el rol Pro real en base de datos.
    // ========================================================================

    await new Promise((resolve) => setTimeout(resolve, 1100));
    setIsProcessing(false);
    setStep(2);
    onPaymentSuccess(plan.id === 'enterprise' ? 'enterprise' : 'pro');
  };

  const resetAndClose = () => {
    setStep(1);
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        className="portal-scrollbar relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0d1321] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">
                {step === 1 ? 'Checkout de Suscripción' : '¡Suscripción Activada!'}
              </h3>
              <p className="font-mono text-[11px] text-slate-400">
                Paso {step} de 2 • Entorno Sandbox listo para pasarela real
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 1 ? (
          <form onSubmit={handleConfirmPayment} className="space-y-5 p-6">
            {/* Plan Summary & Currency */}
            <div className="rounded-xl border border-white/[0.08] bg-[#111827] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-orange-400">
                    Plan Seleccionado
                  </span>
                  <h4 className="mt-0.5 font-display text-lg font-extrabold text-white">
                    {plan.name}{' '}
                    <span className="font-mono text-xs font-normal text-slate-400">
                      ({billing === 'annual' ? 'Anual -20%' : 'Mensual'})
                    </span>
                  </h4>
                </div>

                <div className="inline-flex rounded-lg border border-white/10 bg-[#090d16] p-0.5 font-mono text-xs">
                  {(['USD', 'PEN'] as CurrencyCode[]).map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => onChangeCurrency(c)}
                      className={`rounded-md px-2.5 py-1 font-semibold ${
                        currency === c ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Coupon */}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Cupón de descuento (ej. MINERIA20)"
                    className="w-full rounded-lg border border-white/10 bg-[#090d16] py-2 pl-9 pr-3 font-mono text-xs uppercase text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.1]"
                >
                  Aplicar
                </button>
              </div>
              {couponFeedback && (
                <p
                  className={`mt-2 text-xs ${
                    appliedCoupon ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {couponFeedback}
                </p>
              )}

              {/* Totals */}
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                <span className="text-xs text-slate-400">
                  Total a cobrar {billing === 'annual' ? '(12 meses)' : '(primer mes)'}
                </span>
                <div className="text-right">
                  <span className="font-mono text-xl font-extrabold text-white">
                    {symbol}
                    {(totalBilled ?? 0).toFixed(2)} {currency}
                  </span>
                  {perMonth !== null && billing === 'annual' && (
                    <span className="block font-mono text-[10px] text-emerald-400">
                      Equivale a {symbol}
                      {perMonth.toFixed(2)}/mes
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Método de Pago
              </label>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {[
                  { id: 'card' as const, label: 'Tarjeta', sub: 'Visa / MC / Amex', icon: CreditCard },
                  { id: 'paypal' as const, label: 'PayPal', sub: 'Global USD', icon: Globe },
                  {
                    id: 'local' as const,
                    label: 'Yape / Plin',
                    sub: 'o Transferencia',
                    icon: Smartphone,
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => {
                        setPaymentMethod(m.id);
                        setFormError(null);
                      }}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-orange-500/60 bg-orange-500/10 text-white'
                          : 'border-white/10 bg-[#090d16] text-slate-400 hover:border-white/20'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-orange-400' : 'text-slate-400'}`} />
                      <span className="mt-2 text-xs font-bold">{m.label}</span>
                      <span className="text-[10px] text-slate-400">{m.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Payment Form */}
            {paymentMethod === 'card' && (
              <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090d16] p-4">
                <div>
                  <label className="text-[11px] font-medium text-slate-400">Titular de la tarjeta</label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-orange-500/60"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-400">Número de tarjeta</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4242 4242 4242 4242"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 font-mono text-sm text-white outline-none focus:border-orange-500/60"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-slate-400">Vencimiento</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="12/29"
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 font-mono text-sm text-white outline-none focus:border-orange-500/60"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-400">CVC / CVV</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 font-mono text-sm text-white outline-none focus:border-orange-500/60"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090d16] p-4">
                <p className="text-xs leading-relaxed text-slate-300">
                  Conecta tu cuenta PayPal para suscripción automática internacional en dólares.
                </p>
                <div>
                  <label className="text-[11px] font-medium text-slate-400">Correo de PayPal</label>
                  <input
                    type="email"
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                    placeholder="ingeniero@empresa.com"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-orange-500/60"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'local' && (
              <div className="space-y-3 rounded-xl border border-cyan-500/25 bg-cyan-500/[0.05] p-4">
                <div className="flex items-start justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-white">Yape / Plin / Transferencia Corporativa</p>
                    <p className="mt-1 text-slate-300">
                      Titular: <strong>{BRAND_CONFIG.yapePlinHolder}</strong>
                    </p>
                    <p className="font-mono text-cyan-300">Número: {BRAND_CONFIG.yapePlinNumber}</p>
                  </div>
                  <span className="rounded bg-cyan-500/15 px-2 py-1 font-mono text-[10px] font-bold text-cyan-200">
                    PERÚ • PEN/USD
                  </span>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300">
                    N° de Operación / Comprobante (en modo prueba escribe ej. OP-1024)
                  </label>
                  <input
                    type="text"
                    value={operationCode}
                    onChange={(e) => setOperationCode(e.target.value)}
                    placeholder="Ej. OP-884291"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#090d16] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {formError}
              </div>
            )}

            {/* Demo Notice + Submit */}
            <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Simulación segura: no se realiza ningún cargo real en tu tarjeta.</span>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 hover:brightness-110 disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <span>
                      Pagar {symbol}
                      {(totalBilled ?? 0).toFixed(2)}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Payment Confirmation */
          <div className="space-y-5 p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/35 bg-orange-500/15 px-3 py-1 font-mono text-[11px] font-bold uppercase text-orange-300">
                <Sparkles className="h-3.5 w-3.5" />
                Plan {plan.name} Desbloqueado
              </span>
              <h4 className="mt-3 font-display text-2xl font-extrabold text-white">
                ¡Pago Confirmado con Éxito!
              </h4>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
                Tu sesión ahora tiene permisos de <strong className="text-orange-300">Ingeniero Pro</strong>. Ya
                puedes abrir todos los módulos restringidos del catálogo y disfrutar de proyectos
                ilimitados en MetalFlow.
              </p>
            </div>

            <div className="mx-auto max-w-sm rounded-xl border border-white/[0.08] bg-[#090d16] p-4 text-left font-mono text-xs text-slate-300 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">ID Transacción:</span>
                <span>TX-{Math.floor(100000 + Math.random() * 900000)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Monto:</span>
                <span className="text-emerald-400">
                  {symbol}
                  {(totalBilled ?? 0).toFixed(2)} {currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estado:</span>
                <span className="text-emerald-400">ACTIVO (PRO)</span>
              </div>
            </div>

            <button
              onClick={resetAndClose}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-bold text-slate-950 hover:brightness-110"
            >
              <span>Explorar Módulos Pro Desbloqueados</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
