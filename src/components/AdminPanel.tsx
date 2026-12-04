import React, { useState, useMemo } from 'react';
import { Plan, UserAccount } from '../types';
import { 
  Users, 
  DollarSign, 
  Languages, 
  Mic, 
  FileText, 
  HardDrive, 
  Plus, 
  Filter, 
  Search, 
  Edit3, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Building2, 
  Sliders, 
  Save, 
  X,
  Layers,
  ArrowRightLeft
} from 'lucide-react';

interface Props {
  plans: Plan[];
  users: UserAccount[];
  onCreatePlan: (newPlan: Omit<Plan, 'id'>) => void;
  onUpdatePlan: (updatedPlan: Plan) => void;
  onReassignUserPlan: (userId: number, newPlanId: number) => void;
}

export const AdminPanel: React.FC<Props> = ({
  plans,
  users,
  onCreatePlan,
  onUpdatePlan,
  onReassignUserPlan
}) => {
  // Filters & Search
  const [selectedPlanFilter, setSelectedPlanFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isPlanModalOpen, setIsPlanModalOpen] = useState<boolean>(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  // Form state for creating/editing plans
  // Form state for creating/editing plans
  const [planForm, setPlanForm] = useState({
    code: '',
    name: '',
    max_users: 1,
    monthly_messages: 1500,
    monthly_text_chars: 300000,
    monthly_audio_minutes: 45,
    monthly_ocr_pages: 15,
    monthly_storage_mb: 512,
    api_cost_estimate: 0.35,
    price_monthly: 4.99,
    suggested_price_range: '$3 a $5 USD / mes',
    description: '',
    featuresText: ''
  });

  // Reassign modal state
  const [reassignModalUser, setReassignModalUser] = useState<UserAccount | null>(null);
  const [targetPlanId, setTargetPlanId] = useState<number>(1);

  // Feedback toast
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3500);
  };

  // ------------------------------------------------------------------------
  // AGGREGATED GLOBAL PLATFORM METRICS & API PROFITABILITY
  // ------------------------------------------------------------------------
  const globalMetrics = useMemo(() => {
    let totalText = 0;
    let totalMessages = 0;
    let totalAudio = 0;
    let totalOcr = 0;
    let totalStorageBytes = 0;
    let totalMRR = 0;
    let totalEstimatedApiCost = 0;
    let activeSubsCount = 0;

    users.forEach(u => {
      if (u.usage) {
        totalText += u.usage.text_chars_used;
        totalMessages += (u.usage.messages_used || Math.round(u.usage.text_chars_used / 200));
        totalAudio += u.usage.audio_minutes_used;
        totalOcr += u.usage.ocr_pages_used;
        totalStorageBytes += u.usage.storage_bytes_used;
      }
      if (u.status === 'active') {
        activeSubsCount++;
        const plan = plans.find(p => p.id === u.plan_id);
        if (plan) {
          totalMRR += plan.price_monthly;
          totalEstimatedApiCost += (plan.api_cost_estimate || 0.35);
        }
      }
    });

    const netProfit = Math.max(0, totalMRR - totalEstimatedApiCost);
    const profitMargin = totalMRR > 0 ? (netProfit / totalMRR) * 100 : 0;

    return {
      totalUsers: users.length,
      activeSubsCount,
      totalMRR,
      totalEstimatedApiCost,
      netProfit,
      profitMargin,
      totalMessages,
      totalText,
      totalAudio,
      totalOcr,
      totalStorageMB: Math.ceil(totalStorageBytes / 1048576)
    };
  }, [users, plans]);


  // Filtered users list
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Plan filter
      if (selectedPlanFilter !== 'all') {
        const plan = plans.find(p => p.id === user.plan_id);
        if (!plan || plan.code !== selectedPlanFilter) return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = user.name.toLowerCase().includes(q);
        const matchesEmail = user.email.toLowerCase().includes(q);
        const matchesCompany = user.company_name.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesCompany) return false;
      }
      return true;
    });
  }, [users, selectedPlanFilter, searchQuery, plans]);

  // Open modal for new plan
  const handleOpenCreatePlan = () => {
    setEditingPlan(null);
    setPlanForm({
      code: '',
      name: '',
      max_users: 1,
      monthly_messages: 1500,
      monthly_text_chars: 300000,
      monthly_audio_minutes: 45,
      monthly_ocr_pages: 15,
      monthly_storage_mb: 512,
      api_cost_estimate: 0.35,
      price_monthly: 4.99,
      suggested_price_range: '$3 a $5 USD / mes',
      description: 'Tier individual o grupal con cuotas calibradas según costos reales de IA.',
      featuresText: 'Acceso a traducción bilingüe\nSoporte por correo'
    });
    setIsPlanModalOpen(true);
  };

  // Open modal for editing plan
  const handleOpenEditPlan = (plan: Plan) => {
    setEditingPlan(plan);
    setPlanForm({
      code: plan.code,
      name: plan.name,
      max_users: plan.max_users,
      monthly_messages: plan.monthly_messages || Math.round(plan.monthly_text_chars / 200),
      monthly_text_chars: plan.monthly_text_chars,
      monthly_audio_minutes: plan.monthly_audio_minutes,
      monthly_ocr_pages: plan.monthly_ocr_pages,
      monthly_storage_mb: plan.monthly_storage_mb,
      api_cost_estimate: plan.api_cost_estimate || 0.35,
      price_monthly: plan.price_monthly,
      suggested_price_range: plan.suggested_price_range || `$${plan.price_monthly} USD / mes`,
      description: plan.description,
      featuresText: plan.features.join('\n')
    });
    setIsPlanModalOpen(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const featuresList = planForm.featuresText
      .split('\n')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    const marginPct = planForm.price_monthly > 0 
      ? Math.round(((planForm.price_monthly - (planForm.api_cost_estimate || 0.35)) / planForm.price_monthly) * 100)
      : 80;

    if (editingPlan) {
      onUpdatePlan({
        ...editingPlan,
        name: planForm.name,
        code: planForm.code.toLowerCase().trim().replace(/\s+/g, '_'),
        max_users: Number(planForm.max_users),
        monthly_messages: Number(planForm.monthly_messages),
        monthly_text_chars: Number(planForm.monthly_text_chars),
        monthly_audio_minutes: Number(planForm.monthly_audio_minutes),
        monthly_ocr_pages: Number(planForm.monthly_ocr_pages),
        monthly_storage_mb: Number(planForm.monthly_storage_mb),
        api_cost_estimate: Number(planForm.api_cost_estimate),
        price_monthly: Number(planForm.price_monthly),
        suggested_price_range: planForm.suggested_price_range,
        profit_margin_pct: marginPct,
        description: planForm.description,
        features: featuresList
      });
      showToast(`Plan "${planForm.name}" actualizado con éxito.`);
    } else {
      onCreatePlan({
        name: planForm.name,
        code: planForm.code.toLowerCase().trim().replace(/\s+/g, '_') || `plan_${Date.now()}`,
        max_users: Number(planForm.max_users),
        monthly_messages: Number(planForm.monthly_messages),
        monthly_text_chars: Number(planForm.monthly_text_chars),
        monthly_audio_minutes: Number(planForm.monthly_audio_minutes),
        monthly_ocr_pages: Number(planForm.monthly_ocr_pages),
        monthly_storage_mb: Number(planForm.monthly_storage_mb),
        api_cost_estimate: Number(planForm.api_cost_estimate),
        price_monthly: Number(planForm.price_monthly),
        suggested_price_range: planForm.suggested_price_range,
        profit_margin_pct: marginPct,
        description: planForm.description,
        features: featuresList
      });
      showToast(`Nuevo Plan "${planForm.name}" creado y activado.`);
    }

    setIsPlanModalOpen(false);
  };


  const handleConfirmReassign = () => {
    if (!reassignModalUser) return;
    onReassignUserPlan(reassignModalUser.id, targetPlanId);
    const targetPlan = plans.find(p => p.id === targetPlanId);
    showToast(`Usuario ${reassignModalUser.name} reasignado al Plan ${targetPlan?.name}.`);
    setReassignModalUser(null);
  };

  const formatNumber = (n: number) => new Intl.NumberFormat('es-ES').format(n);

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedback && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-xl shadow-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">Panel de Administrador (SuperAdmin)</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 font-bold uppercase tracking-wider">
                Control Central
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Crea nuevos planes, ajusta límites de recursos de IA, visualiza consumos globales y filtra usuarios por planes.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenCreatePlan}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer self-start md:self-center"
        >
          <Plus className="w-4 h-4" /> Crear Nuevo Plan
        </button>
      </div>

      {/* 1. SECCIÓN DE RENTABILIDAD FINANCIERA & COSTOS DE API */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-indigo-900/50 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-indigo-800/40">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Economía del SaaS: Ingresos (MRR) vs. Costos de APIs
            </h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-300 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
            Margen de Beneficio Global: ~{globalMetrics.profitMargin.toFixed(1)}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {/* MRR Bruto */}
          <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block mb-1">
              MRR Bruto (Suscripciones)
            </span>
            <div className="text-2xl font-black text-white">
              ${globalMetrics.totalMRR.toFixed(2)}
            </div>
            <span className="text-[10px] text-slate-400">
              {globalMetrics.activeSubsCount} clientes activos
            </span>
          </div>

          {/* Costo Real APIs */}
          <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block mb-1">
              Costo Real APIs (IA/Voz/OCR)
            </span>
            <div className="text-2xl font-black text-rose-400">
              ${globalMetrics.totalEstimatedApiCost.toFixed(2)}
            </div>
            <span className="text-[10px] text-rose-300">
              Costo mensual para ti
            </span>
          </div>

          {/* Beneficio Neto */}
          <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block mb-1">
              Beneficio Bruto Mensual
            </span>
            <div className="text-2xl font-black text-emerald-400">
              ${globalMetrics.netProfit.toFixed(2)}
            </div>
            <span className="text-[10px] text-emerald-300 font-semibold">
              Ganancia neta directa
            </span>
          </div>

          {/* Margen % */}
          <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block mb-1">
              Margen de Ganancia
            </span>
            <div className="text-2xl font-black text-amber-300">
              {globalMetrics.profitMargin.toFixed(1)}%
            </div>
            <span className="text-[10px] text-amber-200">
              Rentabilidad de alto margen
            </span>
          </div>
        </div>
      </div>

      {/* 2. CONSUMO ACUMULADO DE RECURSOS EN TODA LA PLATAFORMA */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* Metric 1: Mensajes / Texto */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Texto Bilingüe</span>
            <Languages className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white truncate">
            {formatNumber(globalMetrics.totalMessages)} <span className="text-xs font-normal">msgs</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {(globalMetrics.totalText / 1000000).toFixed(2)}M chars procesados
          </div>
        </div>

        {/* Metric 2: Total Audio */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Audio y Voz</span>
            <Mic className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {formatNumber(globalMetrics.totalAudio)} <span className="text-xs font-normal">min</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            {(globalMetrics.totalAudio / 60).toFixed(1)} horas de transcripción
          </div>
        </div>

        {/* Metric 3: Total OCR */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Documentos OCR</span>
            <FileText className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {formatNumber(globalMetrics.totalOcr)} <span className="text-xs font-normal">docs</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            Páginas escaneadas
          </div>
        </div>

        {/* Metric 4: Total Storage */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Almacenamiento</span>
            <HardDrive className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white truncate">
            {(globalMetrics.totalStorageMB / 1024).toFixed(1)} <span className="text-xs font-normal">GB</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
            En disco cloud ({globalMetrics.totalStorageMB} MB)
          </div>
        </div>
      </div>

      {/* 3. PLANS & QUOTA CONFIGURATION (ADMIN CREA Y ASIGNA RECURSOS) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Catálogo de Planes, Límites de Recursos y Márgenes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configura cuotas de mensajes, audio, OCR, storage y evalúa los costos de APIs vs. el precio de venta sugerido.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {plans.length} planes configurados
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((p) => {
            const userCountInPlan = users.filter(u => u.plan_id === p.id).length;
            const apiCost = p.api_cost_estimate || 0.35;
            const marginPct = p.profit_margin_pct || Math.round(((p.price_monthly - apiCost) / p.price_monthly) * 100);

            return (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">{p.name}</h4>
                      <code className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded">
                        {p.code}
                      </code>
                    </div>
                    <button
                      onClick={() => handleOpenEditPlan(p)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      title="Editar límites de este plan"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">${p.price_monthly}</span>
                    <span className="text-xs text-slate-500">/ mes</span>
                    <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      {userCountInPlan} {userCountInPlan === 1 ? 'cliente' : 'clientes'}
                    </span>
                  </div>

                  {/* Pricing and margin badges */}
                  <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 mb-3 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 dark:text-slate-400">Costo real API:</span>
                      <strong className="text-rose-600 dark:text-rose-400">~${apiCost.toFixed(2)} USD/mes</strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 dark:text-slate-400">Venta sugerida:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{p.suggested_price_range || `$${p.price_monthly} USD`}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-emerald-200/60 dark:border-emerald-800/40">
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Margen neto:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">~{marginPct}%</span>
                    </div>
                  </div>

                  {/* Resource Limits List */}
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-500" /> Max Usuarios:
                      </span>
                      <strong className="text-slate-900 dark:text-white">{p.max_users}</strong>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Languages className="w-3.5 h-3.5 text-indigo-500" /> Mensajes de Texto:
                      </span>
                      <strong className="text-slate-900 dark:text-white">
                        {p.monthly_messages ? `${formatNumber(p.monthly_messages)} msgs` : `${formatNumber(p.monthly_text_chars)} chars`}
                      </strong>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Mic className="w-3.5 h-3.5 text-purple-500" /> Audio:
                      </span>
                      <strong className="text-slate-900 dark:text-white">{p.monthly_audio_minutes} min</strong>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-teal-500" /> Escaneo OCR:
                      </span>
                      <strong className="text-slate-900 dark:text-white">{p.monthly_ocr_pages} documentos</strong>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <HardDrive className="w-3.5 h-3.5 text-amber-500" /> Almacenamiento:
                      </span>
                      <strong className="text-slate-900 dark:text-white">
                        {p.monthly_storage_mb >= 1024 ? `${p.monthly_storage_mb / 1024} GB` : `${p.monthly_storage_mb} MB`}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/80">
                  <button
                    onClick={() => handleOpenEditPlan(p)}
                    className="w-full py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" /> Ajustar Cuotas y Márgenes
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* 3. USUARIOS FILTRADOS POR PLANES Y CONSUMO INDIVIDUAL */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        {/* Filter bar */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Gestión de Usuarios y Supervisión de Consumos
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filtra clientes por tier de suscripción y monitorea el uso porcentual de sus cuotas mensuales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por cliente o empresa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Plan Filter Badges */}
        <div className="px-5 py-3 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filtrar por Plan:
          </span>

          <button
            onClick={() => setSelectedPlanFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedPlanFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            Todos ({users.length})
          </button>

          {plans.map(p => {
            const count = users.filter(u => u.plan_id === p.id).length;
            const isSelected = selectedPlanFilter === p.code;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPlanFilter(p.code)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <span>{p.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50/80 dark:bg-slate-900/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Usuario / Organización</th>
                <th className="py-3 px-4">Plan Asignado</th>
                <th className="py-3 px-4">Texto Bilingüe</th>
                <th className="py-3 px-4">Audio / Voz</th>
                <th className="py-3 px-4">OCR Págs</th>
                <th className="py-3 px-4">Almacenamiento</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredUsers.map((user) => {
                const plan = plans.find(p => p.id === user.plan_id) || plans[0];
                const textPct = user.usage ? Math.min(100, (user.usage.text_chars_used / plan.monthly_text_chars) * 100) : 0;
                const audioPct = user.usage ? Math.min(100, (user.usage.audio_minutes_used / plan.monthly_audio_minutes) * 100) : 0;
                const ocrPct = user.usage ? Math.min(100, (user.usage.ocr_pages_used / plan.monthly_ocr_pages) * 100) : 0;
                const storageMB = user.usage ? Math.ceil(user.usage.storage_bytes_used / 1048576) : 0;
                const storagePct = Math.min(100, (storageMB / plan.monthly_storage_mb) * 100);

                const getBarColor = (pct: number) => {
                  if (pct >= 90) return 'bg-rose-500';
                  if (pct >= 75) return 'bg-amber-500';
                  return 'bg-indigo-600';
                };

                return (
                  <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    {/* User info */}
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-xs">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> {user.company_name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Plan Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {plan.name}
                        <span className="text-[10px] text-slate-400 font-normal">(${plan.price_monthly})</span>
                      </span>
                    </td>

                    {/* Text Usage */}
                    <td className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">
                      <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {formatNumber(user.usage?.text_chars_used || 0)} <span className="text-slate-400">({textPct.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full ${getBarColor(textPct)}`} style={{ width: `${textPct}%` }}></div>
                      </div>
                    </td>

                    {/* Audio Usage */}
                    <td className="py-3.5 px-4 whitespace-nowrap min-w-[120px]">
                      <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {user.usage?.audio_minutes_used || 0} min <span className="text-slate-400">({audioPct.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full ${getBarColor(audioPct)}`} style={{ width: `${audioPct}%` }}></div>
                      </div>
                    </td>

                    {/* OCR Usage */}
                    <td className="py-3.5 px-4 whitespace-nowrap min-w-[110px]">
                      <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {user.usage?.ocr_pages_used || 0} págs <span className="text-slate-400">({ocrPct.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full ${getBarColor(ocrPct)}`} style={{ width: `${ocrPct}%` }}></div>
                      </div>
                    </td>

                    {/* Storage Usage */}
                    <td className="py-3.5 px-4 whitespace-nowrap min-w-[120px]">
                      <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {storageMB} MB <span className="text-slate-400">({storagePct.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full ${getBarColor(storagePct)}`} style={{ width: `${storagePct}%` }}></div>
                      </div>
                    </td>

                    {/* Subscription status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        user.status === 'active'
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        {user.status === 'active' ? 'Activo' : 'Vencido'}
                      </span>
                    </td>

                    {/* Action: Reassign Plan */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setReassignModalUser(user);
                          setTargetPlanId(user.plan_id);
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                        title="Cambiar plan asignado"
                      >
                        <ArrowRightLeft className="w-3 h-3" /> Reasignar
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                    No se encontraron clientes que coincidan con el filtro aplicado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: CREAR / EDITAR PLAN */}
      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingPlan ? `Editar Límites: Plan ${editingPlan.name}` : 'Crear Nuevo Plan de Recursos'}
                </h3>
              </div>
              <button
                onClick={() => setIsPlanModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Nombre del Plan</label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    placeholder="Ej. Enterprise Custom"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Código Único (Slug)</label>
                  <input
                    type="text"
                    required
                    value={planForm.code}
                    onChange={(e) => setPlanForm({ ...planForm, code: e.target.value })}
                    placeholder="Ej. enterprise_custom"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Precio Mensual de Venta ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={planForm.price_monthly}
                    onChange={(e) => setPlanForm({ ...planForm, price_monthly: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Límite Usuarios Permitidos</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planForm.max_users}
                    onChange={(e) => setPlanForm({ ...planForm, max_users: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Costo Real en APIs para Ti ($ USD)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={planForm.api_cost_estimate}
                    onChange={(e) => setPlanForm({ ...planForm, api_cost_estimate: Number(e.target.value) })}
                    placeholder="Ej. 0.35, 3.25, 16.50"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Rango de Venta Sugerido</label>
                  <input
                    type="text"
                    value={planForm.suggested_price_range}
                    onChange={(e) => setPlanForm({ ...planForm, suggested_price_range: e.target.value })}
                    placeholder="Ej. $3 a $5 USD / mes"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Live Margin Calculation Alert */}
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                <span className="text-emerald-800 dark:text-emerald-300 font-semibold">
                  Rentabilidad Proyectada: Margen del{' '}
                  <strong>
                    {planForm.price_monthly > 0
                      ? Math.round(((planForm.price_monthly - (planForm.api_cost_estimate || 0.35)) / planForm.price_monthly) * 100)
                      : 0}%
                  </strong>
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-mono">
                  +${Math.max(0, planForm.price_monthly - (planForm.api_cost_estimate || 0.35)).toFixed(2)} USD neto/cliente
                </span>
              </div>

              {/* Resource Quota Limits Section */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Asignación de Cuotas Mensuales del Plan:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                      Mensajes de Texto Bilingüe
                    </label>
                    <input
                      type="number"
                      step="100"
                      min="100"
                      value={planForm.monthly_messages}
                      onChange={(e) => {
                        const msgs = Number(e.target.value);
                        setPlanForm({ 
                          ...planForm, 
                          monthly_messages: msgs,
                          monthly_text_chars: msgs * 200
                        });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      ~{formatNumber(planForm.monthly_text_chars)} caracteres
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                      Minutos de Audio / Voz
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={planForm.monthly_audio_minutes}
                      onChange={(e) => setPlanForm({ ...planForm, monthly_audio_minutes: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      {(planForm.monthly_audio_minutes / 60).toFixed(1)} horas
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                      Documentos / Páginas OCR
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={planForm.monthly_ocr_pages}
                      onChange={(e) => setPlanForm({ ...planForm, monthly_ocr_pages: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Documentos escaneados
                    </span>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                      Almacenamiento (Megabytes MB)
                    </label>
                    <input
                      type="number"
                      step="256"
                      min="100"
                      value={planForm.monthly_storage_mb}
                      onChange={(e) => setPlanForm({ ...planForm, monthly_storage_mb: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      {planForm.monthly_storage_mb >= 1024 ? `${(planForm.monthly_storage_mb / 1024).toFixed(1)} GB` : `${planForm.monthly_storage_mb} MB`}
                    </span>
                  </div>
                </div>
              </div>


              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Descripción del Plan</label>
                <textarea
                  rows={2}
                  value={planForm.description}
                  onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {editingPlan ? 'Guardar Cambios' : 'Crear y Publicar Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REASIGNAR PLAN A USUARIO */}
      {reassignModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Reasignar Plan a Cliente
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Selecciona el nuevo tier para <strong>{reassignModalUser.name}</strong> ({reassignModalUser.company_name}).
            </p>

            <div className="space-y-2 mb-6">
              {plans.map(p => (
                <label
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    targetPlanId === p.id
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="targetPlan"
                      checked={targetPlanId === p.id}
                      onChange={() => setTargetPlanId(p.id)}
                      className="text-indigo-600"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-500">Hasta {p.max_users} usuarios · {formatNumber(p.monthly_text_chars)} chars</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">${p.price_monthly}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReassignModalUser(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmReassign}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                Confirmar Reasignación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
