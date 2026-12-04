import React, { useState } from 'react';
import { Plan, UserUsage, Subscription, Payment } from '../types';
import { PLANS_DATA } from '../data/plans_data';
import { 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Languages, 
  Mic, 
  FileText, 
  HardDrive, 
  RotateCcw, 
  ArrowUpRight, 
  Calendar,
  CreditCard,
  Download,
  Receipt,
  Sparkles,
  ExternalLink,
  Plus
} from 'lucide-react';

interface Props {
  currentPlan: Plan;
  plans?: Plan[];
  usage: UserUsage;
  subscription: Subscription;
  payments: Payment[];
  onSelectPlan: (plan: Plan) => void;
  onRenewSubscription: () => void;
  onSimulateConsume: (type: 'text' | 'audio' | 'ocr' | 'storage', amount: number) => { success: boolean; message: string; status: number };
  onResetUsage: () => void;
  onToggleSubscriptionStatus: () => void;
}

export const LiveVuetifyPreview: React.FC<Props> = ({
  currentPlan,
  plans,
  usage,
  subscription,
  payments,
  onSelectPlan,
  onRenewSubscription,
  onSimulateConsume,
  onResetUsage,
  onToggleSubscriptionStatus
}) => {
  const planList = plans || PLANS_DATA;
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  const isSubActive = subscription.status === 'active' && new Date(subscription.end_date) > new Date();
  
  // Calculate percentages
  const textPct = Math.min(100, (usage.text_chars_used / currentPlan.monthly_text_chars) * 100);
  const audioPct = Math.min(100, (usage.audio_minutes_used / currentPlan.monthly_audio_minutes) * 100);
  const ocrPct = Math.min(100, (usage.ocr_pages_used / currentPlan.monthly_ocr_pages) * 100);
  const storageMbUsed = Math.ceil(usage.storage_bytes_used / 1048576);
  const storagePct = Math.min(100, (storageMbUsed / currentPlan.monthly_storage_mb) * 100);

  const getProgressColor = (pct: number) => {
    if (pct >= 90) return 'bg-rose-500';
    if (pct >= 75) return 'bg-amber-500';
    return 'bg-indigo-600';
  };

  const getProgressTrackBg = (pct: number) => {
    if (pct >= 90) return 'bg-rose-100';
    if (pct >= 75) return 'bg-amber-100';
    return 'bg-indigo-50';
  };

  const getBadgeStyle = (pct: number) => {
    if (pct >= 90) return 'text-rose-700 bg-rose-50 border-rose-200';
    if (pct >= 75) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-slate-600 bg-slate-100 border-slate-200';
  };

  const handleQuickConsume = (type: 'text' | 'audio' | 'ocr' | 'storage', amount: number, label: string) => {
    const result = onSimulateConsume(type, amount);
    if (result.success) {
      setActionFeedback({ message: `+${label} procesado con éxito (HTTP 200)`, type: 'success' });
    } else {
      setActionFeedback({ message: `${result.message} (HTTP ${result.status})`, type: 'error' });
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const formatNumber = (n: number) => new Intl.NumberFormat('es-ES').format(n);
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Simulation Toolbar Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl p-4 shadow-sm border border-indigo-900/40 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center p-2 rounded-lg bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
            <Sparkles className="w-5 h-5 text-indigo-300" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-wide text-white">Simulador en Vivo Vue 3 + Vuetify</h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                Interactivo
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Prueba el consumo de cuotas, límites de 429, validación de suscripción 402 y cambio de tiers en tiempo real.
            </p>
          </div>
        </div>

        {/* Quick simulator controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleQuickConsume('text', 20000, '100 mensajes (~20k chars)')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-indigo-700 text-slate-200 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Consumir 100 mensajes de texto bilingüe (~20,000 chars)"
          >
            <Plus className="w-3.5 h-3.5" /> +100 Mensajes
          </button>
          <button
            onClick={() => handleQuickConsume('audio', 30, '30 min audio')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-indigo-700 text-slate-200 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Consumir 30 minutos de audio"
          >
            <Plus className="w-3.5 h-3.5" /> 30m Audio
          </button>
          <button
            onClick={() => handleQuickConsume('ocr', 25, '25 págs OCR')}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-indigo-700 text-slate-200 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Consumir 25 páginas OCR"
          >
            <Plus className="w-3.5 h-3.5" /> 25p OCR
          </button>
          <button
            onClick={onToggleSubscriptionStatus}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              isSubActive 
                ? 'bg-rose-950/60 hover:bg-rose-900 text-rose-200 border-rose-800/50' 
                : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-200 border-emerald-800/50'
            }`}
            title="Alternar entre suscripción activa o expirada"
          >
            {isSubActive ? 'Vencer Suscripción (402)' : 'Activar Suscripción'}
          </button>
          <button
            onClick={onResetUsage}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all flex items-center gap-1 cursor-pointer"
            title="Reiniciar contadores de consumo del mes"
          >
            <RotateCcw className="w-3 h-3" /> Reiniciar Mes
          </button>
        </div>
      </div>

      {/* Floating feedback message */}
      {actionFeedback && (
        <div className={`p-3 rounded-lg text-sm flex items-center gap-2 shadow-md animate-fade-in transition-all ${
          actionFeedback.type === 'error' 
            ? 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800' 
            : 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800'
        }`}>
          {actionFeedback.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" /> : <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />}
          <span className="font-medium">{actionFeedback.message}</span>
        </div>
      )}

      {/* Vuetify Styled Window Frame */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden font-sans transition-colors">
        {/* Vuetify Top App Bar imitation */}
        <div className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Consumos y Facturación</h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  Vue 3 + Vuetify 3
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monitoreo en tiempo real de cuotas mensuales de IA, almacenamiento y suscripción.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Mejorar Plan
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* 1. SECCIÓN DE ESTADO DE SUSCRIPCIÓN (v-card) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-50/40 via-white to-slate-50/40 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 p-5 shadow-xs transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xl font-bold text-slate-900 dark:text-white">
                    Plan {currentPlan.name}
                  </span>

                  {/* Vuetify Chip Indicator */}
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    isSubActive
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700'
                      : 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-700 animate-pulse'
                  }`}>
                    {isSubActive ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Suscripción Activa
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                        Suscripción Vencida (402)
                      </>
                    )}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    Hasta {currentPlan.max_users} {currentPlan.max_users === 1 ? 'Usuario' : 'Usuarios'}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800">
                    ${currentPlan.price_monthly} USD / mes
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {isSubActive ? (
                    <span>
                      Tu ciclo mensual se renueva el{' '}
                      <strong className="text-slate-900 dark:text-slate-200">{formatDate(subscription.end_date)}</strong>{' '}
                      (Auto-renovación habilitada).
                    </span>
                  ) : (
                    <span className="text-rose-700 dark:text-rose-400 font-medium">
                      Atención: Tu suscripción venció el {formatDate(subscription.end_date)}. Las solicitudes a la API retornarán HTTP 402 hasta reactivar.
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setIsUpgradeModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> Cambiar Plan
                </button>

                <button
                  onClick={onRenewSubscription}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSubActive 
                      ? 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500' 
                      : 'bg-rose-600 hover:bg-rose-700 animate-bounce'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isSubActive ? 'Renovar Cuota' : 'Pagar y Reactivar'}
                </button>
              </div>
            </div>
          </div>

          {/* 2. TARJETAS DE CONSUMO DE RECURSOS CON PROGRESS LINEAR */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Límites de Cuota Mensual — Periodo {usage.period}
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Reinicio automático el día 1 de cada mes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Mensajes de Texto Bilingüe */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 p-4.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Mensajes de Texto Bilingüe
                      </span>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {formatNumber(usage.messages_used || Math.round(usage.text_chars_used / 200))}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1.5">
                          msgs
                        </span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Languages className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Límite mensual: <strong className="text-slate-800 dark:text-slate-200">{formatNumber(currentPlan.monthly_messages || 1500)}</strong> msgs (~{formatNumber(currentPlan.monthly_text_chars)} chars)
                  </div>

                  {/* Vuetify v-progress-linear */}
                  <div className="relative mb-2">
                    <div className={`w-full h-2.5 rounded-full overflow-hidden ${getProgressTrackBg(textPct)} dark:bg-slate-700`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(textPct)}`}
                        style={{ width: `${textPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-700/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{textPct.toFixed(1)}% consumido</span>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getBadgeStyle(textPct)} dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600`}>
                    {formatNumber(Math.max(0, (currentPlan.monthly_messages || 1500) - (usage.messages_used || Math.round(usage.text_chars_used / 200))))} msgs libres
                  </span>
                </div>
              </div>

              {/* Card 2: Audio y Transcripción */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 p-4.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Audio y Voz
                      </span>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {usage.audio_minutes_used} <span className="text-sm font-medium text-slate-500 dark:text-slate-400">min</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                      <Mic className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Límite mensual: <strong className="text-slate-800 dark:text-slate-200">{currentPlan.monthly_audio_minutes}</strong> minutos
                  </div>

                  <div className="relative mb-2">
                    <div className={`w-full h-2.5 rounded-full overflow-hidden ${getProgressTrackBg(audioPct)} dark:bg-slate-700`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(audioPct)}`}
                        style={{ width: `${audioPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-700/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{audioPct.toFixed(1)}% consumido</span>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getBadgeStyle(audioPct)} dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600`}>
                    {Math.max(0, currentPlan.monthly_audio_minutes - usage.audio_minutes_used)} min libres
                  </span>
                </div>
              </div>

              {/* Card 3: Escaneo OCR */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 p-4.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Escaneo OCR
                      </span>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {usage.ocr_pages_used} <span className="text-sm font-medium text-slate-500 dark:text-slate-400">págs</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Límite mensual: <strong className="text-slate-800 dark:text-slate-200">{currentPlan.monthly_ocr_pages}</strong> páginas
                  </div>

                  <div className="relative mb-2">
                    <div className={`w-full h-2.5 rounded-full overflow-hidden ${getProgressTrackBg(ocrPct)} dark:bg-slate-700`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(ocrPct)}`}
                        style={{ width: `${ocrPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-700/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{ocrPct.toFixed(1)}% consumido</span>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getBadgeStyle(ocrPct)} dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600`}>
                    {Math.max(0, currentPlan.monthly_ocr_pages - usage.ocr_pages_used)} págs libres
                  </span>
                </div>
              </div>

              {/* Card 4: Almacenamiento */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 p-4.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Almacenamiento
                      </span>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {storageMbUsed >= 1024 ? `${(storageMbUsed / 1024).toFixed(1)} GB` : `${storageMbUsed} MB`}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <HardDrive className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Capacidad: <strong className="text-slate-800 dark:text-slate-200">
                      {currentPlan.monthly_storage_mb >= 1024 ? `${currentPlan.monthly_storage_mb / 1024} GB` : `${currentPlan.monthly_storage_mb} MB`}
                    </strong>
                  </div>

                  <div className="relative mb-2">
                    <div className={`w-full h-2.5 rounded-full overflow-hidden ${getProgressTrackBg(storagePct)} dark:bg-slate-700`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getProgressColor(storagePct)}`}
                        style={{ width: `${storagePct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-700/60">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{storagePct.toFixed(1)}% usado</span>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getBadgeStyle(storagePct)} dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600`}>
                    {Math.max(0, currentPlan.monthly_storage_mb - storageMbUsed)} MB libres
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. TABLA DE HISTORIAL DE PAGOS (v-data-table) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 shadow-xs overflow-hidden transition-colors">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Historial de Transacciones (v-data-table)
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {payments.length} transacciones registradas
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50/80 dark:bg-slate-900/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">ID Pasarela</th>
                    <th className="py-3 px-4 text-right">Monto</th>
                    <th className="py-3 px-4 text-center">Método</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-right">Comprobante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/40 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(p.created_at)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                          {p.gateway_payment_id}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        ${p.amount.toFixed(2)} {p.currency}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400 capitalize">
                        {p.payment_method.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === 'succeeded' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700'
                        }`}>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          {p.status === 'succeeded' ? 'Completado' : p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <a
                          href={p.receipt_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Ver
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DIÁLOGO DE SELECCIÓN DE PLAN (v-dialog) */}
      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Seleccionar Plan de Suscripción</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Escala tus límites de texto bilingüe, minutos de audio y páginas OCR al instante.
                </p>
              </div>
              <button 
                onClick={() => setIsUpgradeModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
              {planList.map((plan) => {
                const isSelected = plan.code === currentPlan.code;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
                      isSelected 
                        ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20 shadow-md' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">{plan.name}</h4>
                        {isSelected && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                            Actual
                          </span>
                        )}
                      </div>

                      <div className="mb-2">
                        <span className="text-3xl font-black text-slate-900 dark:text-white">${plan.price_monthly}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400"> USD / mes</span>
                      </div>

                      {plan.suggested_price_range && (
                        <div className="mb-3">
                          <span className="inline-block text-[11px] font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                            Sugerido: {plan.suggested_price_range}
                          </span>
                        </div>
                      )}

                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">{plan.description}</p>

                      <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-4 mb-6">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() => {
                        onSelectPlan(plan);
                        setIsUpgradeModalOpen(false);
                        setActionFeedback({ message: `Cambiado a Plan ${plan.name} exitosamente`, type: 'success' });
                        setTimeout(() => setActionFeedback(null), 3000);
                      }}
                      disabled={isSelected}
                      className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/30'
                      }`}
                    >
                      {isSelected ? 'Plan Vigente' : `Elegir ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* End Modal */}
    </div>
  );
};
