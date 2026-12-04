import React, { useState, useEffect } from 'react';
import { Plan, UserUsage, Subscription, Payment, ResourceType, UserAccount } from './types';
import { PLANS_DATA } from './data/plans_data';
import { INITIAL_MOCK_USERS } from './data/mock_users';
import { LiveVuetifyPreview } from './components/LiveVuetifyPreview';
import { ApiSimulator } from './components/ApiSimulator';
import { SqlExplorer } from './components/SqlExplorer';
import { BackendExplorer } from './components/BackendExplorer';
import { VueExplorer } from './components/VueExplorer';
import { ArchitectureOverview } from './components/ArchitectureOverview';
import { AdminPanel } from './components/AdminPanel';
import { 
  Database, 
  Server, 
  Layers, 
  Terminal, 
  LayoutDashboard, 
  GitBranch, 
  Sparkles,
  Download,
  Copy,
  Check,
  Languages,
  Moon,
  Sun,
  ShieldCheck
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'admin' | 'preview' | 'sandbox' | 'mysql' | 'backend' | 'vue' | 'architecture'>('admin');

  // Global Plans & Users State (can be extended, edited and reassigned by Admin)
  const [plans, setPlans] = useState<Plan[]>(PLANS_DATA);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_MOCK_USERS);

  // Dark mode state: default to dark for developer elegance, with toggle support
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme_preference');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme_preference', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme_preference', 'light');
    }
  }, [isDarkMode]);

  // Initial simulated state for user (Plan Team)
  const [currentPlan, setCurrentPlan] = useState<Plan>(plans[1] || PLANS_DATA[1]); // Team Plan default


  const [usage, setUsage] = useState<UserUsage>({
    id: 1,
    user_id: 1,
    period: '2026-11',
    messages_used: 9225,
    text_chars_used: 1845000,
    audio_minutes_used: 240, // 240 min of 400 min
    ocr_pages_used: 82,      // 82 pages of 150 pages
    storage_bytes_used: 2831155200, // ~2.7 GB of 5.12 GB
    updated_at: new Date().toISOString()
  });

  const [subscription, setSubscription] = useState<Subscription>({
    id: 42,
    user_id: 1,
    plan_id: 2,
    status: 'active',
    start_date: '2026-11-01T00:00:00Z',
    end_date: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000).toISOString(), // 24 days left
    gateway_customer_id: 'cus_994821',
    gateway_subscription_id: 'sub_live_0912',
    auto_renew: true,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z'
  });

  const [payments, setPayments] = useState<Payment[]>([
    {
      id: 101,
      subscription_id: 42,
      user_id: 1,
      amount: 24.99,
      currency: 'USD',
      status: 'succeeded',
      gateway_payment_id: 'ch_3N8e19LkXzP991001',
      payment_method: 'credit_card',
      receipt_url: 'https://billing.example.com/receipts/ch_3N8e19LkXzP991001',
      created_at: '2026-11-01T08:32:00Z'
    },
    {
      id: 92,
      subscription_id: 42,
      user_id: 1,
      amount: 24.99,
      currency: 'USD',
      status: 'succeeded',
      gateway_payment_id: 'ch_3M4a88LkXzP880921',
      payment_method: 'credit_card',
      receipt_url: 'https://billing.example.com/receipts/ch_3M4a88LkXzP880921',
      created_at: '2026-10-01T08:30:15Z'
    },
    {
      id: 79,
      subscription_id: 42,
      user_id: 1,
      amount: 4.99,
      currency: 'USD',
      status: 'succeeded',
      gateway_payment_id: 'ch_3L1z77LkXzP770782',
      payment_method: 'credit_card',
      receipt_url: 'https://billing.example.com/receipts/ch_3L1z77LkXzP770782',
      created_at: '2026-09-01T14:10:00Z'
    }
  ]);

  // Admin Actions: Create plan, adjust resource limits, and reassign user plans
  const handleCreatePlan = (newPlanData: Omit<Plan, 'id'>) => {
    const newId = plans.length > 0 ? Math.max(...plans.map(p => p.id)) + 1 : 1;
    const createdPlan: Plan = { ...newPlanData, id: newId };
    setPlans(prev => [...prev, createdPlan]);
  };

  const handleUpdatePlan = (updatedPlan: Plan) => {
    setPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p));
    if (currentPlan.id === updatedPlan.id) {
      setCurrentPlan(updatedPlan);
    }
  };

  const handleReassignUserPlan = (userId: number, newPlanId: number) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, plan_id: newPlanId } : u));
    if (userId === 1) {
      const targetPlan = plans.find(p => p.id === newPlanId);
      if (targetPlan) {
        setCurrentPlan(targetPlan);
        setSubscription(sub => ({ ...sub, plan_id: targetPlan.id }));
      }
    }
  };

  // Handle plan change
  const handleSelectPlan = (newPlan: Plan) => {
    setCurrentPlan(newPlan);
    setSubscription(prev => ({
      ...prev,
      plan_id: newPlan.id,
      updated_at: new Date().toISOString()
    }));
  };

  // Handle subscription renewal
  const handleRenewSubscription = () => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);

    const newPayment: Payment = {
      id: Date.now(),
      subscription_id: subscription.id,
      user_id: 1,
      amount: currentPlan.price_monthly,
      currency: 'USD',
      status: 'succeeded',

      gateway_payment_id: `ch_renew_${Math.random().toString(36).substring(2, 9)}`,
      payment_method: 'credit_card',
      receipt_url: `https://billing.example.com/receipts/renew_${Date.now()}`,
      created_at: new Date().toISOString()
    };

    setSubscription(prev => ({
      ...prev,
      status: 'active',
      end_date: nextDate.toISOString(),
      updated_at: new Date().toISOString()
    }));

    setPayments(prev => [newPayment, ...prev]);
  };

  // Toggle active / expired subscription state
  const handleToggleSubscriptionStatus = () => {
    setSubscription(prev => {
      const isCurrentlyActive = prev.status === 'active' && new Date(prev.end_date) > new Date();
      if (isCurrentlyActive) {
        // Expire it
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 5);
        return {
          ...prev,
          status: 'expired',
          end_date: pastDate.toISOString()
        };
      } else {
        // Reactivate
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 30);
        return {
          ...prev,
          status: 'active',
          end_date: futureDate.toISOString()
        };
      }
    });
  };

  // Simulate resource consumption through checkResourceLimit & checkActiveSubscription
  const handleSimulateConsume = (type: ResourceType, amount: number) => {
    // 1. Check subscription
    const isSubActive = subscription.status === 'active' && new Date(subscription.end_date) > new Date();
    if (!isSubActive) {
      return {
        success: false,
        status: 402,
        message: 'HTTP 402 Payment Required: Tu suscripción se encuentra vencida o inactiva.'
      };
    }

    // 2. Check resource limits
    let limit = 0;
    let current = 0;
    let unit = '';

    if (type === 'text') {
      limit = currentPlan.monthly_text_chars;
      current = usage.text_chars_used;
      unit = 'caracteres';
    } else if (type === 'audio') {
      limit = currentPlan.monthly_audio_minutes;
      current = usage.audio_minutes_used;
      unit = 'minutos';
    } else if (type === 'ocr') {
      limit = currentPlan.monthly_ocr_pages;
      current = usage.ocr_pages_used;
      unit = 'páginas';
    } else if (type === 'storage') {
      limit = currentPlan.monthly_storage_mb;
      current = Math.ceil(usage.storage_bytes_used / 1048576);
      unit = 'MB';
    }

    if (current + amount > limit) {
      return {
        success: false,
        status: 429,
        message: `HTTP 429 Too Many Requests: Has superado el límite mensual de ${unit} de tu plan ${currentPlan.name}.`,
        details: {
          resource: type,
          limit,
          current,
          requested: amount,
          exceeded_by: current + amount - limit
        }
      };
    }

    // 3. Atomically increment
    setUsage(prev => {
      const next = { ...prev, updated_at: new Date().toISOString() };
      if (type === 'text') {
        next.text_chars_used += amount;
        next.messages_used = (prev.messages_used || 0) + Math.max(1, Math.round(amount / 200));
      }
      if (type === 'audio') next.audio_minutes_used += amount;
      if (type === 'ocr') next.ocr_pages_used += amount;
      if (type === 'storage') next.storage_bytes_used += amount * 1048576;
      return next;
    });

    return {
      success: true,
      status: 200,
      message: `Consumo de ${amount} ${unit} registrado exitosamente.`
    };
  };

  // Handle incoming webhook callback
  const handleProcessWebhook = (payload: any) => {
    const { data } = payload;
    const nextEndDate = new Date();
    nextEndDate.setDate(nextEndDate.getDate() + 30);

    const newPayment: Payment = {
      id: Date.now(),
      subscription_id: subscription.id,
      user_id: data.user_id || 1,
      amount: data.amount,
      currency: data.currency || 'USD',
      status: 'succeeded',
      gateway_payment_id: data.gateway_payment_id,
      payment_method: data.payment_method || 'credit_card',
      receipt_url: data.receipt_url || `https://billing.example.com/receipts/${data.gateway_payment_id}`,
      created_at: new Date().toISOString()
    };

    setSubscription(prev => ({
      ...prev,
      status: 'active',
      plan_id: data.plan_id || prev.plan_id,
      end_date: nextEndDate.toISOString()
    }));

    if (data.plan_id) {
      const matchedPlan = PLANS_DATA.find(p => p.id === data.plan_id);
      if (matchedPlan) setCurrentPlan(matchedPlan);
    }

    setPayments(prev => [newPayment, ...prev]);

    return {
      success: true,
      message: 'Pago conciliado e insertado en tabla payments.',
      data: {
        payment_id: newPayment.id,
        subscription_status: 'active',
        valid_until: nextEndDate.toISOString()
      }
    };
  };

  const handleResetUsage = () => {
    setUsage(prev => ({
      ...prev,
      messages_used: 0,
      text_chars_used: 0,
      audio_minutes_used: 0,
      ocr_pages_used: 0,
      storage_bytes_used: 52428800, // 50 MB base
      updated_at: new Date().toISOString()
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased flex flex-col transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                <Languages className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white block leading-tight">
                  Sistema de Consumos y Facturación SaaS
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block leading-none">
                  Unitario (1) · Team (10) · Empresas (50) — Arquitectura 3 Capas
                </span>
              </div>
            </div>

            {/* Quick Actions: Dark Mode Toggle & Active Tier Pill */}
            <div className="flex items-center gap-3">
              {/* Dark mode switch button */}
              <button
                onClick={() => setIsDarkMode(prev => !prev)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-xs cursor-pointer"
                title={isDarkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
              >
                {isDarkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Modo Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="hidden sm:inline">Modo Oscuro</span>
                  </>
                )}
              </button>

              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Plan:</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {currentPlan.name} (${currentPlan.price_monthly}/mes)
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800 py-1.5">
            {[
              { id: 'admin', label: '👑 Panel Administrador (SuperAdmin)', icon: ShieldCheck, highlight: true },
              { id: 'preview', label: '🖥️ Vista Previa en Vivo (Cliente)', icon: LayoutDashboard },
              { id: 'sandbox', label: '⚙️ Consola API (429 & 402)', icon: Terminal },
              { id: 'mysql', label: '🗄️ 1. Base de Datos (MySQL)', icon: Database },
              { id: 'backend', label: '🚀 2. Backend (Express)', icon: Server },
              { id: 'vue', label: '🎨 3. Frontend (Vue 3 + Vuetify)', icon: Layers },
              { id: 'architecture', label: '📋 Arquitectura y Flujo', icon: GitBranch }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? tab.id === 'admin' 
                        ? 'bg-amber-600 text-white shadow-xs' 
                        : 'bg-indigo-600 text-white shadow-xs'
                      : tab.id === 'admin'
                        ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'admin' && (
          <AdminPanel
            plans={plans}
            users={users}
            onCreatePlan={handleCreatePlan}
            onUpdatePlan={handleUpdatePlan}
            onReassignUserPlan={handleReassignUserPlan}
          />
        )}

        {activeTab === 'preview' && (
          <LiveVuetifyPreview
            currentPlan={currentPlan}
            plans={plans}
            usage={usage}
            subscription={subscription}
            payments={payments}
            onSelectPlan={handleSelectPlan}
            onRenewSubscription={handleRenewSubscription}
            onSimulateConsume={handleSimulateConsume}
            onResetUsage={handleResetUsage}
            onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
          />
        )}

        {activeTab === 'sandbox' && (
          <ApiSimulator
            currentPlan={currentPlan}
            usage={usage}
            subscription={subscription}
            payments={payments}
            onSimulateConsume={handleSimulateConsume}
            onProcessWebhook={handleProcessWebhook}
            onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
          />
        )}

        {activeTab === 'mysql' && <SqlExplorer />}

        {activeTab === 'backend' && <BackendExplorer />}

        {activeTab === 'vue' && <VueExplorer />}

        {activeTab === 'architecture' && <ArchitectureOverview />}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-4 mt-8 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Sistema de Seguimiento de Cuotas y Facturación SaaS</span>
          <div className="flex items-center gap-4 text-[11px] text-slate-400 dark:text-slate-500">
            <span>MySQL 8.0</span>
            <span>·</span>
            <span>Node.js / Express</span>
            <span>·</span>
            <span>Vue 3 / Vuetify 3</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
