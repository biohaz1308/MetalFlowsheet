import React from 'react';
import { Check, Sparkles, Building2, Zap, Shield } from 'lucide-react';
import {
  PRICING_PLANS,
  PricingPlan,
  BillingCycle,
  CurrencyCode,
  computePlanPrice,
} from '../../data/plans';
import { UserPlan } from '../../context/AuthContext';

interface PricingSectionProps {
  billing: BillingCycle;
  onChangeBilling: (b: BillingCycle) => void;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  currentPlan?: UserPlan;
  onSelectPlan: (plan: PricingPlan) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  billing,
  onChangeBilling,
  currency,
  onChangeCurrency,
  currentPlan,
  onSelectPlan,
}) => {
  return (
    <section id="planes" className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-300">
            <Sparkles className="h-3.5 w-3.5" />
            Planes y Licenciamiento
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Escala desde Validaciones Rápidas hasta Toda tu Planta
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Empieza gratis con MetalFlow y utilidades esenciales, o desbloquea todo el ecosistema
            técnico en segundos.
          </p>

          {/* Controls: Billing cycle + Currency */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {/* Monthly vs Annual */}
            <div className="inline-flex items-center rounded-xl border border-white/10 bg-[#111827] p-1">
              <button
                onClick={() => onChangeBilling('monthly')}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                  billing === 'monthly'
                    ? 'bg-white/10 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Facturación Mensual
              </button>
              <button
                onClick={() => onChangeBilling('annual')}
                className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                  billing === 'annual'
                    ? 'bg-orange-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Anual</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    billing === 'annual'
                      ? 'bg-slate-950/20 text-slate-950'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  Ahorra 20%
                </span>
              </button>
            </div>

            {/* Currency Switch */}
            <div className="inline-flex items-center rounded-xl border border-white/10 bg-[#111827] p-1 font-mono text-xs">
              {(['USD', 'PEN'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  onClick={() => onChangeCurrency(code)}
                  className={`rounded-lg px-3 py-2 font-semibold transition-colors ${
                    currency === code
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {code === 'USD' ? 'USD ($)' : 'PEN (S/)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const { perMonth, totalBilled, symbol } = computePlanPrice(
              plan.monthlyPriceUSD,
              billing,
              currency
            );
            const isCurrent = currentPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-6 transition-all ${
                  plan.popular
                    ? 'border border-orange-500/50 bg-gradient-to-b from-orange-500/[0.12] via-[#111827] to-[#0d1321] shadow-2xl shadow-orange-500/10 lg:-translate-y-2'
                    : 'glass-card'
                }`}
              >
                {plan.badge && (
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        plan.popular
                          ? 'border-orange-400/50 bg-orange-500/20 text-orange-200'
                          : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-300'
                      }`}
                    >
                      {plan.popular ? (
                        <Zap className="h-3 w-3" />
                      ) : (
                        <Building2 className="h-3 w-3" />
                      )}
                      {plan.badge}
                    </span>
                    {isCurrent && (
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        TU PLAN ACTUAL
                      </span>
                    )}
                  </div>
                )}

                {!plan.badge && isCurrent && (
                  <div className="mb-4 flex justify-end">
                    <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      TU PLAN ACTUAL
                    </span>
                  </div>
                )}

                <h3 className="font-display text-2xl font-extrabold text-white">{plan.name}</h3>
                <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {plan.subtitle}
                </p>

                {/* Price Display */}
                <div className="mt-6 border-y border-white/[0.08] py-5">
                  {perMonth === null ? (
                    <div>
                      <span className="font-display text-3xl font-extrabold text-white">
                        A medida
                      </span>
                      <p className="mt-1 font-mono text-xs text-slate-400">
                        Licencia corporativa • Facturación anual
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-4xl font-extrabold text-white">
                          {symbol}
                          {perMonth % 1 === 0 ? perMonth.toFixed(0) : perMonth.toFixed(2)}
                        </span>
                        <span className="text-sm text-slate-400">/ mes</span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {perMonth === 0
                          ? 'Gratis para siempre • Sin tarjeta'
                          : billing === 'annual' && totalBilled !== null
                          ? `Facturado anualmente (${symbol}${totalBilled.toFixed(2)}/año)`
                          : 'Facturación mensual • Cancela cuando quieras'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Features */}
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.popular ? 'text-orange-400' : 'text-cyan-400'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => onSelectPlan(plan)}
                  disabled={isCurrent && plan.id !== 'enterprise'}
                  className={`mt-7 w-full rounded-xl px-4 py-3 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-xl shadow-orange-500/20 hover:brightness-110'
                      : plan.id === 'enterprise'
                      ? 'border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                      : 'border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.1]'
                  }`}
                >
                  {isCurrent && plan.id !== 'enterprise' ? 'Plan Activo Actualmente' : plan.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>

        {/* Payment methods footnote */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            Checkout seguro SSL 256-bit
          </span>
          <span>• Tarjetas Visa / Mastercard / Amex</span>
          <span>• PayPal Internacional</span>
          <span>• Yape / Plin / Transferencia Corporativa (Perú)</span>
        </div>
      </div>
    </section>
  );
};
