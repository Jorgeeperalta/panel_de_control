import React, { useState } from 'react';
import { Plan, UserUsage, Subscription, Payment, ResourceType } from '../types';
import { 
  Play, 
  Terminal, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Zap, 
  RotateCcw,
  Copy,
  Check,
  CreditCard,
  Layers,
  Code
} from 'lucide-react';

interface Props {
  currentPlan: Plan;
  usage: UserUsage;
  subscription: Subscription;
  payments: Payment[];
  onSimulateConsume: (type: ResourceType, amount: number) => { success: boolean; message: string; status: number; details?: any };
  onProcessWebhook: (webhookPayload: any) => { success: boolean; message: string; data?: any };
  onToggleSubscriptionStatus: () => void;
}

export const ApiSimulator: React.FC<Props> = ({
  currentPlan,
  usage,
  subscription,
  onSimulateConsume,
  onProcessWebhook,
  onToggleSubscriptionStatus
}) => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<'text' | 'audio' | 'ocr' | 'storage' | 'webhook' | 'sub_check'>('text');
  const [consumeAmount, setConsumeAmount] = useState<number>(35000);
  const [webhookAmount, setWebhookAmount] = useState<number>(49.99);
  const [webhookPlanId, setWebhookPlanId] = useState<number>(2);
  const [lastResponse, setLastResponse] = useState<{ status: number; statusText: string; body: any } | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isSubActive = subscription.status === 'active' && new Date(subscription.end_date) > new Date();

  const handleExecuteRequest = async () => {
    setIsLoading(true);
    setLastResponse(null);

    // Simulate network delay
    await new Promise(r => setTimeout(r, 350));

    // Case 1: Subscription verification endpoint check
    if (selectedEndpoint === 'sub_check') {
      if (!isSubActive) {
        setLastResponse({
          status: 402,
          statusText: 'Payment Required',
          body: {
            error: 'PAYMENT_REQUIRED',
            code: 402,
            message: `Tu suscripción se encuentra en estado '${subscription.status}'. Requiere regularización de pago para acceder a los servicios.`,
            subscription_status: subscription.status,
            plan_name: currentPlan.name,
            expired_at: subscription.end_date,
            checkout_url: '/billing/renew'
          }
        });
      } else {
        setLastResponse({
          status: 200,
          statusText: 'OK',
          body: {
            success: true,
            message: 'Suscripción activa y válida.',
            subscription: {
              id: subscription.id,
              plan: currentPlan.name,
              status: subscription.status,
              valid_until: subscription.end_date
            }
          }
        });
      }
      setIsLoading(false);
      return;
    }

    // Case 2: Webhook payment endpoint
    if (selectedEndpoint === 'webhook') {
      const generatedPaymentId = `ch_sim_${Math.random().toString(36).substring(2, 9)}`;
      const webhookPayload = {
        event_type: 'invoice.payment_succeeded',
        event_id: `evt_${Date.now()}`,
        data: {
          user_id: 1,
          plan_id: webhookPlanId,
          amount: Number(webhookAmount),
          currency: 'USD',
          gateway_payment_id: generatedPaymentId,
          gateway_customer_id: 'cus_994821',
          gateway_subscription_id: 'sub_live_0912',
          payment_method: 'credit_card',
          receipt_url: `https://billing.example.com/receipts/${generatedPaymentId}`
        }
      };

      const result = onProcessWebhook(webhookPayload);
      setLastResponse({
        status: 200,
        statusText: 'OK',
        body: {
          success: true,
          message: 'Pago procesado exitosamente por Webhook.',
          event_type: webhookPayload.event_type,
          processed_data: result.data
        }
      });
      setIsLoading(false);
      return;
    }

    // Case 3: Resource consumption with checkResourceLimit
    const res = onSimulateConsume(selectedEndpoint, Number(consumeAmount));

    if (res.status === 402) {
      setLastResponse({
        status: 402,
        statusText: 'Payment Required',
        body: {
          error: 'PAYMENT_REQUIRED',
          code: 402,
          message: 'Middleware checkActiveSubscription rechazó la petición: Suscripción inactiva o expirada.',
          action_required: 'Regularizar pago vía Stripe/MercadoPago'
        }
      });
    } else if (res.status === 429) {
      const retryDate = new Date();
      retryDate.setMonth(retryDate.getMonth() + 1, 1);
      setLastResponse({
        status: 429,
        statusText: 'Too Many Requests',
        body: {
          error: 'RESOURCE_LIMIT_EXCEEDED',
          code: 429,
          message: res.message,
          details: {
            resource: selectedEndpoint,
            period: usage.period,
            plan: currentPlan.name,
            requested_amount: Number(consumeAmount),
            reset_at: retryDate.toISOString()
          },
          action_required: 'Mejora tu plan a Team o Empresas para ampliar tus cuotas mensuales.'
        }
      });
    } else {
      setLastResponse({
        status: 200,
        statusText: 'OK',
        body: {
          success: true,
          message: `Recurso '${selectedEndpoint}' consumido e incrementado en tabla user_usage.`,
          quota_tracking: {
            resource: selectedEndpoint,
            period: usage.period,
            consumed_in_request: Number(consumeAmount),
            plan_name: currentPlan.name
          }
        }
      });
    }

    setIsLoading(false);
  };

  const copyResponse = () => {
    if (!lastResponse) return;
    navigator.clipboard.writeText(JSON.stringify(lastResponse.body, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCurlSnippet = () => {
    if (selectedEndpoint === 'webhook') {
      return `curl -X POST https://api.tu-app.com/api/payments/webhook \\
  -H "Content-Type: application/json" \\
  -H "stripe-signature: t=1730900000,v1=9a8b7c..." \\
  -d '{
    "event_type": "invoice.payment_succeeded",
    "data": {
      "user_id": 1,
      "plan_id": ${webhookPlanId},
      "amount": ${webhookAmount},
      "currency": "USD",
      "gateway_payment_id": "ch_sim_example"
    }
  }'`;
    }

    if (selectedEndpoint === 'sub_check') {
      return `curl -X GET https://api.tu-app.com/api/billing/subscription/check \\
  -H "x-user-id: 1" \\
  -H "Authorization: Bearer <TOKEN>"`;
    }

    const endpointPaths: Record<string, string> = {
      text: '/api/ai/translate-text',
      audio: '/api/ai/process-audio',
      ocr: '/api/ai/ocr-scan',
      storage: '/api/storage/upload'
    };

    const payloads: Record<string, string> = {
      text: `{"text": "Texto bilingüe a procesar...", "char_count": ${consumeAmount}}`,
      audio: `{"duration_minutes": ${consumeAmount}, "language": "es"}`,
      ocr: `{"page_count": ${consumeAmount}, "doc_type": "pdf"}`,
      storage: `{"file_size_bytes": ${consumeAmount * 1048576}}`
    };

    return `curl -X POST https://api.tu-app.com${endpointPaths[selectedEndpoint]} \\
  -H "Content-Type: application/json" \\
  -H "x-user-id: 1" \\
  -d '${payloads[selectedEndpoint]}'`;
  };

  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Consola de Pruebas de Middlewares y Webhooks
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  HTTP 200 / 429 / 402
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Ejecuta peticiones simuladas en tiempo real para verificar cómo interactúan las tres capas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSubscriptionStatus}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                isSubActive 
                  ? 'bg-rose-950/60 hover:bg-rose-900 text-rose-300 border-rose-800' 
                  : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border-emerald-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Estado: {isSubActive ? 'Activo (Forzar 402 Vencido)' : 'Vencido (Activar)'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Request Builder */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5 transition-colors">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Configurador de Petición
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Plan: {currentPlan.name}</span>
          </div>

          {/* Endpoint Selector Tabs */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-2">
              Seleccionar Endpoint a Probar
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'text', label: 'POST /ai/text', sub: 'Cuota Caracteres' },
                { id: 'audio', label: 'POST /ai/audio', sub: 'Cuota Minutos' },
                { id: 'ocr', label: 'POST /ai/ocr', sub: 'Cuota Páginas' },
                { id: 'storage', label: 'POST /storage', sub: 'Cuota MB' },
                { id: 'sub_check', label: 'GET /sub/check', sub: 'Valida Activa (402)' },
                { id: 'webhook', label: 'POST /webhook', sub: 'Confirma Pago' }
              ].map((ep) => (
                <button
                  key={ep.id}
                  onClick={() => {
                    setSelectedEndpoint(ep.id as any);
                    if (ep.id === 'text') setConsumeAmount(35000);
                    if (ep.id === 'audio') setConsumeAmount(45);
                    if (ep.id === 'ocr') setConsumeAmount(30);
                    if (ep.id === 'storage') setConsumeAmount(250);
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    selectedEndpoint === ep.id
                      ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 ring-1 ring-indigo-500 text-indigo-900 dark:text-indigo-200 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="text-xs font-bold font-mono">{ep.label}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{ep.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic parameter inputs */}
          {['text', 'audio', 'ocr', 'storage'].includes(selectedEndpoint) && (
            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Cantidad a Solicitar ({selectedEndpoint === 'text' ? 'caracteres' : selectedEndpoint === 'audio' ? 'minutos' : selectedEndpoint === 'ocr' ? 'páginas' : 'MB'}):
                </label>
                <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  {selectedEndpoint === 'text' ? `${consumeAmount.toLocaleString()} chars` : selectedEndpoint === 'audio' ? `${consumeAmount} min` : selectedEndpoint === 'ocr' ? `${consumeAmount} págs` : `${consumeAmount} MB`}
                </span>
              </div>

              <input
                type="number"
                min="1"
                value={consumeAmount}
                onChange={(e) => setConsumeAmount(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 bg-white dark:bg-slate-950 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-indigo-600"
              />

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 self-center">Pruebas rápidas:</span>
                {selectedEndpoint === 'text' && (
                  <>
                    <button onClick={() => setConsumeAmount(15000)} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-[11px] hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">15k (Normal)</button>
                    <button onClick={() => setConsumeAmount(120000)} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-[11px] hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">120k</button>
                    <button onClick={() => setConsumeAmount(currentPlan.monthly_text_chars + 1000)} className="px-2 py-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded text-[11px] hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer font-semibold">Forzar 429 ({'>'}Límite)</button>
                  </>
                )}
                {selectedEndpoint === 'audio' && (
                  <>
                    <button onClick={() => setConsumeAmount(15)} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-[11px] hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">15 min</button>
                    <button onClick={() => setConsumeAmount(currentPlan.monthly_audio_minutes + 10)} className="px-2 py-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded text-[11px] hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer font-semibold">Forzar 429</button>
                  </>
                )}
                {selectedEndpoint === 'ocr' && (
                  <>
                    <button onClick={() => setConsumeAmount(10)} className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-[11px] hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">10 págs</button>
                    <button onClick={() => setConsumeAmount(currentPlan.monthly_ocr_pages + 5)} className="px-2 py-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded text-[11px] hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer font-semibold">Forzar 429</button>
                  </>
                )}
              </div>
            </div>
          )}

          {selectedEndpoint === 'webhook' && (
            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700/80">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">Monto Cobrado (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={webhookAmount}
                    onChange={(e) => setWebhookAmount(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-950 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">Plan Pagado</label>
                  <select
                    value={webhookPlanId}
                    onChange={(e) => setWebhookPlanId(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-950 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100"
                  >
                    <option value={1}>Unitario ($9.99)</option>
                    <option value={2}>Team ($49.99)</option>
                    <option value={3}>Empresas ($199.99)</option>
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Al enviar este webhook, se simula el callback de Stripe/MercadoPago. Se registrará la transacción en la tabla `payments` y se ampliará la suscripción por 30 días.
              </p>
            </div>
          )}

          {/* cURL Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Equivalente cURL
              </label>
            </div>
            <pre className="p-3 bg-slate-900 text-slate-300 text-[11px] font-mono rounded-lg overflow-x-auto whitespace-pre-wrap border border-slate-800">
              {getCurlSnippet()}
            </pre>
          </div>

          {/* Execute Button */}
          <button
            onClick={handleExecuteRequest}
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin" />
                Ejecutando Middleware...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Ejecutar Petición y Probar Código
              </>
            )}
          </button>
        </div>

        {/* Right Column: Live HTTP Response Inspector */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-4 transition-colors">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Respuesta del Servidor Express</h3>
              </div>

              {lastResponse && (
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                    lastResponse.status === 200 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700' 
                      : lastResponse.status === 429 
                        ? 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-700' 
                        : 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-700'
                  }`}>
                    HTTP {lastResponse.status} {lastResponse.statusText}
                  </span>
                  <button
                    onClick={copyResponse}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Copiar JSON"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Response Body Display */}
            {lastResponse ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Headers:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    Content-Type: application/json
                  </span>
                  {lastResponse.status === 429 && (
                    <span className="font-mono text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                      Retry-After: 2073600
                    </span>
                  )}
                </div>

                <pre className="p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto max-h-[340px] leading-relaxed border border-slate-800">
                  {JSON.stringify(lastResponse.body, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 space-y-2">
                <Send className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-xs">
                  Haz clic en "Ejecutar Petición" para emitir la llamada y observar la respuesta del middleware.
                </p>
              </div>
            )}
          </div>

          {/* Middleware Logic Summary box */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <span className="font-bold text-slate-800 dark:text-white block">Comportamiento verificado:</span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
              <li><strong className="text-slate-800 dark:text-slate-200">checkActiveSubscription:</strong> Retorna 402 si <code>end_date &lt; NOW()</code> o <code>status != 'active'</code>.</li>
              <li><strong className="text-resource">checkResourceLimit:</strong> Retorna 429 si <code>current_usage + requested &gt; plan_limit</code>.</li>
              <li><strong className="text-emerald-700 dark:text-emerald-400">Atómica:</strong> Si la cuota no es superada, realiza <code>INSERT INTO user_usage ON DUPLICATE KEY UPDATE</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
