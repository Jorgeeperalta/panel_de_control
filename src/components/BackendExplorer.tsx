import React, { useState } from 'react';
import { BACKEND_CODE_FILES } from '../data/backend_code';
import { 
  Server, 
  Copy, 
  Check, 
  Download, 
  Code2, 
  ShieldAlert, 
  Webhook, 
  Route, 
  FileCode,
  AlertCircle,
  Clock
} from 'lucide-react';

export const BackendExplorer: React.FC = () => {
  const [activeFile, setActiveFile] = useState<'checkResourceLimit' | 'checkActiveSubscription' | 'webhookController' | 'apiRoutes'>('checkResourceLimit');
  const [copied, setCopied] = useState(false);

  const fileTitles = {
    checkResourceLimit: {
      name: 'checkResourceLimit.js',
      path: 'middlewares/checkResourceLimit.js',
      desc: 'Middleware de validación de cuotas de texto, audio, OCR y almacenamiento. Retorna HTTP 429.',
      icon: ShieldAlert
    },
    checkActiveSubscription: {
      name: 'checkActiveSubscription.js',
      path: 'middlewares/checkActiveSubscription.js',
      desc: 'Middleware de vigencia de suscripción. Valida status active y fecha de término. Retorna HTTP 402.',
      icon: Clock
    },
    webhookController: {
      name: 'webhook.controller.js',
      path: 'controllers/webhook.controller.js',
      desc: 'Endpoint Webhook POST /api/payments/webhook. Valida firma, registra pago y renueva fechas.',
      icon: Webhook
    },
    apiRoutes: {
      name: 'billing.routes.js',
      path: 'routes/billing.routes.js',
      desc: 'Configuración de rutas de Express encadenando middlewares y controladores.',
      icon: Route
    }
  };

  const copyCurrentFile = () => {
    navigator.clipboard.writeText(BACKEND_CODE_FILES[activeFile]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCurrentFile = () => {
    const content = BACKEND_CODE_FILES[activeFile];
    const blob = new Blob([content], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileTitles[activeFile].name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Capa Backend (Node.js + Express)</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Arquitectura Modular
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Controladores, middlewares con locking transaccional en MySQL y webhook idempotente.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyCurrentFile}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado' : 'Copiar Archivo Actual'}
          </button>
          <button
            onClick={downloadCurrentFile}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar .js
          </button>
        </div>
      </div>

      {/* File Navigation Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {(Object.keys(fileTitles) as (keyof typeof fileTitles)[]).map((key) => {
          const item = fileTitles[key];
          const Icon = item.icon;
          const isSelected = activeFile === key;
          return (
            <button
              key={key}
              onClick={() => setActiveFile(key)}
              className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/40 ring-1 ring-indigo-500 text-indigo-900 dark:text-indigo-200 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-xs font-bold truncate text-slate-900 dark:text-white">{item.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{item.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Code Display Area */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-mono text-indigo-300">{fileTitles[activeFile].path}</span>
            <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800 font-mono">
              CommonJS / Async-Await
            </span>
          </div>
          <button
            onClick={copyCurrentFile}
            className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <pre className="text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto p-2 max-h-[620px] selection:bg-indigo-700">
          {BACKEND_CODE_FILES[activeFile]}
        </pre>
      </div>
    </div>
  );
};
