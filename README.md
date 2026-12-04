# MetalProcess Suite — Portal SaaS de Ingeniería de Procesos Minerales + MetalFlow PFD

Portal central, vitrina comercial y plataforma de acceso multi-módulo para ingeniería metalúrgica, con **MetalFlow Plant Flowsheet** integrado de forma nativa en `/app/metalflow` mediante carga diferida (`React.lazy`).

---

## 1. Cómo editar marca, precios y URLs de tus módulos (Streamlit / Hugging Face / Apps internas)

Toda la configuración comercial y de módulos está desacoplada de la interfaz:

- **Marca, contacto y redes**: edita [`src/config/brand.ts`](src/config/brand.ts) (`BRAND_CONFIG.name`, correo, Yape/Plin, endpoint de contacto).
- **Planes, precios y cupones**: edita [`src/data/plans.ts`](src/data/plans.ts) (`PRICING_PLANS`, `EXCHANGE_RATE_PEN`, `PROMO_COUPONS`).
- **Módulos y URLs externas**: edita [`src/data/modules.ts`](src/data/modules.ts) (`ENGINEERING_MODULES`):

```ts
{
  id: 'hydrocyclone-sizing',
  name: 'Dimensionamiento y Curvas de Capacidad de Hidrociclones',
  access: 'pro',               // 'free' | 'pro' | 'enterprise'
  launchType: 'external',      // 'internal' (ruta en Vercel) o 'external' (URL externa)
  url: 'https://tu-app-real.streamlit.app', // Reemplaza con tu URL real
}
```

> **Agregar más módulos nativos dentro de Vercel**: Crea tu componente en `src/modules/mi-modulo/` e impórtalo con `React.lazy()` en [`src/App.tsx`](src/App.tsx) con una nueva ruta (ej. `/app/hidrociclones`), y regístralo en `src/data/modules.ts` con `launchType: 'internal'`.

---

## 2. Dónde conectar cobros reales (Mercado Pago, Culqi, Lemon Squeezy o Stripe)

El checkout actual ([`src/portal/components/CheckoutModal.tsx`](src/portal/components/CheckoutModal.tsx)) funciona en modo **sandbox** para probar el desbloqueo inmediato del rol `Pro`.

Para activar cobros reales en producción:

1. **Variables de entorno en Vercel** (*Project Settings → Environment Variables*):
   - **Perú / LATAM (Tarjetas + Yape/Plin)**: `MERCADOPAGO_ACCESS_TOKEN` / `VITE_MERCADOPAGO_PUBLIC_KEY` o `CULQI_SECRET_KEY` / `VITE_CULQI_PUBLIC_KEY`.
   - **Global (Merchant of Record / Tarjetas USD)**: `LEMONSQUEEZY_API_KEY` + `LEMONSQUEEZY_WEBHOOK_SECRET` (o `STRIPE_SECRET_KEY` + `VITE_STRIPE_PUBLIC_KEY` si operas con LLC en EE.UU.).
2. **Backend seguro (Vercel Serverless Functions en `/api/`)**:
   - Crea `/api/create-checkout.ts` para generar la sesión de pago con tu llave privada.
   - Crea `/api/webhooks/payments.ts` para recibir el evento de pago aprobado y actualizar `plan = 'pro'` en tu tabla `public.profiles` en **Supabase**.
3. **Frontend**:
   - Reemplaza el bloque `// TODO: CONECTAR PASARELA DE PAGO REAL EN PRODUCCIÓN` dentro de `src/portal/components/CheckoutModal.tsx` por la llamada `fetch('/api/create-checkout', ...)` y lee `plan` desde Supabase en `src/context/AuthContext.tsx`.

---

## 3. Cómo desplegar en Vercel en 2 minutos

El proyecto incluye [`vercel.json`](vercel.json) con reescritura SPA (`/(.*) -> /`) para que tanto `/` (Portal) como `/app/metalflow` (MetalFlow Studio) funcionen al recargar cualquier URL.

### Opción A — Automático vía GitHub (Recomendado)
1. Sube tus cambios a GitHub (`git push origin main`).
2. En [vercel.com](https://vercel.com), importa el repositorio (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Agrega tus variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en *Settings → Environment Variables*.
4. Cada `git push` desplegará automáticamente una nueva versión en producción.

### Opción B — Desarrollo local
```bash
npm install
npm run dev
```
- Portal principal: `http://localhost:5173/`
- Módulo MetalFlow directo: `http://localhost:5173/app/metalflow`
