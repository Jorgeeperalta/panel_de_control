import React, { useState } from 'react';
import { MYSQL_DDL_SCRIPT } from '../data/mysql_ddl';
import { 
  Database, 
  Copy, 
  Check, 
  Download, 
  Table, 
  Key, 
  Layers, 
  FileCode,
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const SqlExplorer: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'ddl' | 'schema' | 'upsert'>('ddl');

  const copyToClipboard = () => {
    navigator.clipboard.writeText(MYSQL_DDL_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSql = () => {
    const blob = new Blob([MYSQL_DDL_SCRIPT], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schema_billing_quotas.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center justify-center">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Capa de Base de Datos (MySQL 8.0+)</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                InnoDB / utf8mb4
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Esquema relacional de alta concurrencia para planes, control mensual de cuotas, suscripciones y auditoría de transacciones.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado al portapapeles' : 'Copiar DDL Completo'}
          </button>
          <button
            onClick={downloadSql}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar .sql
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('ddl')}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'ddl'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/20 dark:bg-indigo-950/30'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileCode className="w-4 h-4" />
          Sentencias DDL Completas (SQL)
        </button>
        <button
          onClick={() => setActiveTab('schema')}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'schema'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/20 dark:bg-indigo-950/30'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Table className="w-4 h-4" />
          Diccionario y Relaciones de Tablas
        </button>
        <button
          onClick={() => setActiveTab('upsert')}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'upsert'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/20 dark:bg-indigo-950/30'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Patrón Atómico Anticolisión (UPSERT)
        </button>
      </div>

      {activeTab === 'ddl' && (
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-xs text-slate-400">
            <span className="font-mono">schema_billing_quotas.sql — MySQL 8.0 DDL & Seeds</span>
            <span className="text-[11px] bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
              5 Tablas + Índices + Claves Foráneas
            </span>
          </div>
          <pre className="text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto p-2 max-h-[600px] selection:bg-indigo-700">
            {MYSQL_DDL_SCRIPT}
          </pre>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Table: plans */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h4 className="font-mono font-bold text-slate-900 dark:text-white text-sm">plans</h4>
              </div>
              <span className="text-[10px] bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-mono border border-blue-200 dark:border-blue-800">Catálogo</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Define los 3 tiers y sus cuotas mensuales fijas.</p>
            <ul className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
              <li className="pt-1 flex items-center justify-between"><span>id <strong className="text-indigo-600 dark:text-indigo-400">[PK]</strong></span> <span className="text-slate-400">INT UNSIGNED</span></li>
              <li className="pt-1 flex items-center justify-between"><span>code <strong className="text-amber-600 dark:text-amber-400">[UQ]</strong></span> <span className="text-slate-400">VARCHAR(50)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>name</span> <span className="text-slate-400">VARCHAR(100)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>max_users</span> <span className="text-slate-400">INT (1, 10, 50)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>monthly_text_chars</span> <span className="text-slate-400">BIGINT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>monthly_audio_minutes</span> <span className="text-slate-400">INT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>monthly_ocr_pages</span> <span className="text-slate-400">INT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>monthly_storage_mb</span> <span className="text-slate-400">INT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>price_monthly</span> <span className="text-slate-400">DECIMAL(10,2)</span></li>
            </ul>
          </div>

          {/* Table: users */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className="font-mono font-bold text-slate-900 dark:text-white text-sm">users</h4>
              </div>
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded font-mono border border-emerald-200 dark:border-emerald-800">Entidad</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ampliación con <code>plan_id</code> y rol de usuario.</p>
            <ul className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
              <li className="pt-1 flex items-center justify-between"><span>id <strong className="text-indigo-600 dark:text-indigo-400">[PK]</strong></span> <span className="text-slate-400">BIGINT UNSIGNED</span></li>
              <li className="pt-1 flex items-center justify-between"><span>plan_id <strong className="text-blue-600 dark:text-blue-400">[FK]</strong></span> <span className="text-slate-400">-&gt; plans(id)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>email <strong className="text-amber-600 dark:text-amber-400">[UQ]</strong></span> <span className="text-slate-400">VARCHAR(191)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>role</span> <span className="text-slate-400">ENUM(owner, ...)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>is_active</span> <span className="text-slate-400">TINYINT(1)</span></li>
            </ul>
          </div>

          {/* Table: user_usage */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h4 className="font-mono font-bold text-slate-900 dark:text-white text-sm">user_usage</h4>
              </div>
              <span className="text-[10px] bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded font-mono border border-purple-200 dark:border-purple-800">Métricas</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Clave única compuesta <code>(user_id, period)</code>.</p>
            <ul className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
              <li className="pt-1 flex items-center justify-between"><span>id <strong className="text-indigo-600 dark:text-indigo-400">[PK]</strong></span> <span className="text-slate-400">BIGINT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>user_id <strong className="text-blue-600 dark:text-blue-400">[FK]</strong></span> <span className="text-slate-400">-&gt; users(id)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>period <strong className="text-amber-600 dark:text-amber-400">[UQ_C]</strong></span> <span className="text-slate-400">VARCHAR(7) '2026-11'</span></li>
              <li className="pt-1 flex items-center justify-between"><span>text_chars_used</span> <span className="text-slate-400">BIGINT UNSIGNED</span></li>
              <li className="pt-1 flex items-center justify-between"><span>audio_minutes_used</span> <span className="text-slate-400">INT UNSIGNED</span></li>
              <li className="pt-1 flex items-center justify-between"><span>ocr_pages_used</span> <span className="text-slate-400">INT UNSIGNED</span></li>
              <li className="pt-1 flex items-center justify-between"><span>storage_bytes_used</span> <span className="text-slate-400">BIGINT UNSIGNED</span></li>
            </ul>
          </div>

          {/* Table: subscriptions */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h4 className="font-mono font-bold text-slate-900 dark:text-white text-sm">subscriptions</h4>
              </div>
              <span className="text-[10px] bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded font-mono border border-amber-200 dark:border-amber-800">Financiero</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Estado de vigencia (active, pending, expired, cancelled).</p>
            <ul className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
              <li className="pt-1 flex items-center justify-between"><span>id <strong className="text-indigo-600 dark:text-indigo-400">[PK]</strong></span> <span className="text-slate-400">BIGINT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>user_id <strong className="text-blue-600 dark:text-blue-400">[FK]</strong></span> <span className="text-slate-400">-&gt; users(id)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>plan_id <strong className="text-blue-600 dark:text-blue-400">[FK]</strong></span> <span className="text-slate-400">-&gt; plans(id)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>status</span> <span className="text-slate-400">ENUM(active, ...)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>start_date / end_date</span> <span className="text-slate-400">DATETIME</span></li>
              <li className="pt-1 flex items-center justify-between"><span>gateway_subscription_id</span> <span className="text-slate-400">VARCHAR(100)</span></li>
            </ul>
          </div>

          {/* Table: payments */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <h4 className="font-mono font-bold text-slate-900 dark:text-white text-sm">payments</h4>
              </div>
              <span className="text-[10px] bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded font-mono border border-rose-200 dark:border-rose-800">Auditoría</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Historial transaccional con ID único de pasarela.</p>
            <ul className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1.5 divide-y divide-slate-100 dark:divide-slate-800">
              <li className="pt-1 flex items-center justify-between"><span>id <strong className="text-indigo-600 dark:text-indigo-400">[PK]</strong></span> <span className="text-slate-400">BIGINT</span></li>
              <li className="pt-1 flex items-center justify-between"><span>subscription_id <strong className="text-blue-600 dark:text-blue-400">[FK]</strong></span> <span className="text-slate-400">-&gt; subscriptions(id)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>amount / currency</span> <span className="text-slate-400">DECIMAL(10,2) / USD</span></li>
              <li className="pt-1 flex items-center justify-between"><span>status</span> <span className="text-slate-400">ENUM(succeeded, ...)</span></li>
              <li className="pt-1 flex items-center justify-between"><span>gateway_payment_id</span> <span className="text-slate-400">VARCHAR(150) UNIQUE</span></li>
              <li className="pt-1 flex items-center justify-between"><span>receipt_url</span> <span className="text-slate-400">TEXT</span></li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'upsert' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4 transition-colors">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Control de Concurrencia y Bloqueo Atómico
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Para evitar <strong>Race Conditions</strong> cuando un usuario o equipo realiza múltiples peticiones simultáneas, se utilizan dos técnicas en MySQL:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 text-slate-200 rounded-xl p-4 font-mono text-xs space-y-2 border border-slate-800">
              <div className="text-amber-400 font-semibold border-b border-slate-800 pb-1">1. Lectura con Bloqueo Exclusivo (FOR UPDATE)</div>
              <p className="text-slate-400 text-[11px]">Garantiza que ninguna otra solicitud lea el consumo acumulado antes de completar la verificación:</p>
              <pre className="text-emerald-300">
{`SELECT p.monthly_text_chars, uu.text_chars_used
FROM users u
INNER JOIN plans p ON u.plan_id = p.id
LEFT JOIN user_usage uu 
  ON (uu.user_id = u.id AND uu.period = '2026-11')
WHERE u.id = ?
FOR UPDATE;`}
              </pre>
            </div>

            <div className="bg-slate-900 text-slate-200 rounded-xl p-4 font-mono text-xs space-y-2 border border-slate-800">
              <div className="text-amber-400 font-semibold border-b border-slate-800 pb-1">2. Inserción o Incremento Atómico (UPSERT)</div>
              <p className="text-slate-400 text-[11px]">Si el mes no existe en la tabla, lo crea; si ya existe, incrementa el total atómicamente:</p>
              <pre className="text-emerald-300">
{`INSERT INTO user_usage (
  user_id, period, text_chars_used
) VALUES (?, '2026-11', ?)
ON DUPLICATE KEY UPDATE 
  text_chars_used = text_chars_used + VALUES(text_chars_used),
  updated_at = CURRENT_TIMESTAMP;`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
