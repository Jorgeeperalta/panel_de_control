import React, { useState } from 'react';
import { VUE_CODE, VUE_ADMIN_CODE } from '../data/vue_code';
import { 
  Layers, 
  Copy, 
  Check, 
  Download, 
  FileCode, 
  Sparkles,
  ExternalLink,
  Code2,
  CheckCircle2,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export const VueExplorer: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'client' | 'admin'>('admin');
  const [copied, setCopied] = useState(false);

  const currentCode = activeSubTab === 'admin' ? VUE_ADMIN_CODE : VUE_CODE;
  const currentFilename = activeSubTab === 'admin' ? 'AdminPlansDashboard.vue' : 'UsageBillingDashboard.vue';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadVue = () => {
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Capa Frontend (Vue.js 3 + Vuetify)</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                Composition API / &lt;script setup lang="ts"&gt;
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Componentes SFC de Vuetify para <strong>Cliente</strong> (Consumos y Facturación) y <strong>SuperAdmin</strong> (Gestión de Planes, Asignación de Recursos y Filtros).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado al portapapeles' : `Copiar ${currentFilename}`}
          </button>
          <button
            onClick={downloadVue}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar {currentFilename}
          </button>
        </div>
      </div>

      {/* Subtabs: Admin Component vs Client Component */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('admin')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'admin'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          👑 AdminPlansDashboard.vue (Vista SuperAdmin)
        </button>

        <button
          onClick={() => setActiveSubTab('client')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'client'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          👤 UsageBillingDashboard.vue (Vista Cliente)
        </button>
      </div>

      {/* Quick Setup Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 transition-colors">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            1. Componentes Vuetify Utilizados
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            <code>v-data-table</code>, <code>v-chip-group</code>, <code>v-progress-linear</code>, <code>v-dialog</code>, <code>v-form</code>, <code>v-card</code>.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 transition-colors">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            2. Modo Oscuro en Vuetify (main.ts)
          </div>
          <pre className="p-2 bg-slate-900 text-slate-300 font-mono text-[11px] rounded border border-slate-800">
            {`createVuetify({
  theme: { defaultTheme: 'dark' }
})`}
          </pre>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 transition-colors">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            3. Integración con Backend
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Consume endpoints <code>/api/admin/metrics</code>, <code>/api/admin/plans</code> y <code>/api/admin/users</code>.
          </p>
        </div>
      </div>

      {/* Code Display Area */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-xs text-slate-400">
          <span className="font-mono text-teal-300">src/components/{currentFilename}</span>
          <span className="text-[11px] bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
            Vue 3 SFC + Vuetify 3
          </span>
        </div>
        <pre className="text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto p-2 max-h-[620px] selection:bg-teal-700">
          {currentCode}
        </pre>
      </div>
    </div>
  );
};

