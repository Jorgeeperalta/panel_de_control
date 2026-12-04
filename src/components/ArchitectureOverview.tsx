import React from 'react';
import { 
  Database, 
  Server, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  ShieldAlert, 
  Clock, 
  Webhook, 
  Zap, 
  Sparkles,
  GitBranch,
  RefreshCw
} from 'lucide-react';

export const ArchitectureOverview: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* High level Architecture Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
          <GitBranch className="w-5 h-5 text-indigo-400" />
          Arquitectura Integral de 3 Capas para Control de Consumo y Facturación
        </h2>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          Diseño desacoplado y tolerante a fallos para plataformas SaaS multitenant. Garantiza alta disponibilidad,
          prevención de fraude financiero (HTTP 402), protección de costos de IA mediante límites mensuales (HTTP 429) y conciliación contable automática vía Webhooks.
        </p>
      </div>

      {/* 3 Layers Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Layer 1: MySQL */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                Capa 1
              </span>
              <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Base de Datos (MySQL)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Estructura relacional con claves foráneas, restricciones de unicidad y control de concurrencia.
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span><code>plans</code>: Tiers (Unitario, Team, Empresas) con cuotas mensuales.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span><code>users</code>: Relacionada con <code>plan_id</code> y roles.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span><code>user_usage</code>: Clave única <code>(user_id, period)</code> con operaciones atómicas UPSERT.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span><code>subscriptions</code> & <code>payments</code>: Estados y conciliación pasarela.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Layer 2: Node.js + Express */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Capa 2
              </span>
              <Server className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Backend (Node.js + Express)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Middlewares no intrusivos que protegen los recursos costosos de IA antes de procesarlos.
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <li className="flex items-start gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><code>checkActiveSubscription</code>: Bloquea con <strong>HTTP 402</strong> si expiró la vigencia.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><code>checkResourceLimit</code>: Verifica consumo acumulado y bloquea con <strong>HTTP 429</strong>.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Webhook className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><code>POST /webhook</code>: Procesa confirmaciones de pago, amplía vigencia y renueva cuotas.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Layer 3: Vue 3 + Vuetify */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                Capa 3
              </span>
              <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Frontend (Vue 3 + Vuetify)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Panel reactivo basado en Composition API para autogestión de usuarios y equipos.
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <li className="flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>Tarjetas <code>v-card</code> con barras <code>v-progress-linear</code> dinámicas.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>Chip de suscripción (<code>v-chip</code>) con alertas visuales al superar 90% de uso.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>Tabla de auditoría <code>v-data-table</code> para facturas y comprobantes.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Sequential Flow diagram */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          Flujo de Ejecución de una Petición de IA (Ej. Traducción o Transcripción)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
            <span className="font-bold text-indigo-700 dark:text-indigo-300 block">Paso 1: Solicitud Cliente</span>
            <p className="text-slate-600 dark:text-slate-400 text-[11px]">
              El usuario en Vue 3 envía una petición HTTP con el texto o audio a procesar.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-1">
            <span className="font-bold text-amber-800 dark:text-amber-300 block">Paso 2: checkActiveSubscription</span>
            <p className="text-slate-700 dark:text-slate-300 text-[11px]">
              Verifica en MySQL que <code>status = 'active'</code> y <code>end_date &gt; NOW()</code>. Si no, retorna <strong>HTTP 402</strong>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 space-y-1">
            <span className="font-bold text-rose-800 dark:text-rose-300 block">Paso 3: checkResourceLimit</span>
            <p className="text-slate-700 dark:text-slate-300 text-[11px]">
              Compara <code>actual + solicitado &gt; límite</code>. Si excede, retorna <strong>HTTP 429</strong>. Si es válido, actualiza el contador.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-1">
            <span className="font-bold text-emerald-800 dark:text-emerald-300 block">Paso 4: Procesamiento de IA</span>
            <p className="text-slate-700 dark:text-slate-300 text-[11px]">
              El controlador ejecuta el LLM / Whisper / OCR con la tranquilidad de que el consumo fue registrado y cobrado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
