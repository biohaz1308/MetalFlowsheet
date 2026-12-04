import React, { useState } from 'react';
import {
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';

interface ContactSectionProps {
  defaultReason?: string;
}

const CONTACT_REASONS = [
  'Soporte Técnico',
  'Licencia Corporativa',
  'Desarrollo de Módulo a Medida',
  'Consulta General',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  defaultReason = 'Desarrollo de Módulo a Medida',
}) => {
  const [reason, setReason] = useState(defaultReason);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.includes('@') || message.trim().length < 10) {
      setError('Completa tu nombre, un correo válido y un mensaje de al menos 10 caracteres.');
      return;
    }

    setIsSending(true);
    try {
      // TODO: Si defines BRAND_CONFIG.contactEndpoint (Formspree / EmailJS / API propia),
      // se enviará por POST automáticamente:
      if (BRAND_CONFIG.contactEndpoint) {
        const res = await fetch(BRAND_CONFIG.contactEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ reason, name, company, email, message }),
        });
        if (!res.ok) throw new Error('Error al enviar formulario');
      } else {
        await new Promise((resolve) => setTimeout(resolve, 750));
      }

      setIsSent(true);
      setName('');
      setCompany('');
      setEmail('');
      setMessage('');
    } catch {
      setError('No pudimos enviar el mensaje en este momento. Escríbenos directo al correo.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contacto" className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Info Column */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-300">
              <MessageSquare className="h-3.5 w-3.5" />
              Contacto e Ingeniería a Medida
            </span>

            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              ¿Necesitas un Módulo Específico para tu Planta?
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Conversemos sobre licencias corporativas, calibración de modelos con encuestas reales
              de tu concentradora o el desarrollo de herramientas dedicadas para tu equipo.
            </p>

            <div className="mt-8 space-y-4">
              <div className="glass-card flex items-start gap-3.5 rounded-xl p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Correo Profesional
                  </p>
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    className="mt-0.5 block font-mono text-sm font-semibold text-white hover:text-orange-300"
                  >
                    {BRAND_CONFIG.email}
                  </a>
                </div>
              </div>

              <div className="glass-card flex items-start gap-3.5 rounded-xl p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Ubicación y Cobertura
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">{BRAND_CONFIG.location}</p>
                </div>
              </div>

              <div className="glass-card flex items-start gap-3.5 rounded-xl p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Horario de Soporte Técnico
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-slate-200">
                    {BRAND_CONFIG.supportHours}
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href={BRAND_CONFIG.social.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-300"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn</span>
              </a>
              <a
                href={BRAND_CONFIG.social.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-orange-400/40 hover:text-orange-300"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
                <span>GitHub</span>
              </a>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              {isSent ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-white">
                    ¡Solicitud Recibida!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
                    Gracias por escribirnos. Nuestro equipo de ingeniería revisará tu consulta y te
                    responderá en menos de 24 horas hábiles.
                  </p>
                  <button
                    onClick={() => setIsSent(false)}
                    className="mt-6 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.1]"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Motivo de Contacto
                    </label>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {CONTACT_REASONS.map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => setReason(item)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                            reason === item
                              ? 'border-orange-500/60 bg-orange-500/15 text-orange-200'
                              : 'border-white/10 bg-[#090d16] text-slate-400 hover:border-white/20 hover:text-slate-200'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ing. Ana Torres"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#090d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Empresa / Unidad Minera
                      </label>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Ej. Cía. Minera / Consultora"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#090d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Correo electrónico corporativo *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="atorres@operacionminera.com"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#090d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Detalle de tu requerimiento *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Cuéntanos sobre tu circuito, el número de usuarios o el módulo que deseas implementar..."
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#090d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-orange-500/60"
                    />
                  </div>

                  {error && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition-all hover:brightness-110 disabled:opacity-60"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Enviando solicitud...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Enviar Consulta Técnica</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
