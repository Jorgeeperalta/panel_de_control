export const BACKEND_CODE_FILES = {
  checkResourceLimit: `/**
 * middleware/checkResourceLimit.js
 * 
 * Middleware modular de validación y control de consumo mensual por usuario.
 * Verifica si el usuario ha alcanzado o superará el límite de su plan actual.
 * Si excede el límite, responde inmediatamente con HTTP 429 (Too Many Requests).
 * Si no lo supera, permite la operación e incrementa atómicamente el consumo en MySQL.
 * 
 * @param {'text' | 'audio' | 'ocr' | 'storage'} resourceType
 * @param {Function} [getRequestedUnits] Función opcional para extraer la cantidad desde req (body, file, etc.)
 */
const pool = require('../config/db');

// Mapeo entre tipo de recurso, columna del límite en 'plans' y columna de uso en 'user_usage'
const RESOURCE_CONFIG = {
  text: {
    planLimitColumn: 'monthly_text_chars',
    usageColumn: 'text_chars_used',
    unitName: 'caracteres',
    defaultAmount: (req) => {
      // Extrae caracteres del body o calcula longitud del texto bilingüe
      if (req.body && req.body.text) return req.body.text.length;
      return req.body.char_count || 1;
    }
  },
  audio: {
    planLimitColumn: 'monthly_audio_minutes',
    usageColumn: 'audio_minutes_used',
    unitName: 'minutos',
    defaultAmount: (req) => {
      // Extrae minutos de duración estimados del archivo o parámetro
      return Math.ceil(Number(req.body.duration_minutes || req.body.audio_minutes || 1));
    }
  },
  ocr: {
    planLimitColumn: 'monthly_ocr_pages',
    usageColumn: 'ocr_pages_used',
    unitName: 'páginas',
    defaultAmount: (req) => {
      // Número de páginas del PDF o imágenes enviadas
      return Number(req.body.page_count || (req.files ? req.files.length : 1));
    }
  },
  storage: {
    planLimitColumn: 'monthly_storage_mb',
    usageColumn: 'storage_bytes_used',
    unitName: 'megabytes',
    defaultAmount: (req) => {
      // En bytes (1 MB = 1,048,576 B)
      if (req.file) return req.file.size;
      return Number(req.body.file_size_bytes || 1048576);
    }
  }
};

const checkResourceLimit = (resourceType, getRequestedUnits = null) => {
  return async (req, res, next) => {
    const config = RESOURCE_CONFIG[resourceType];
    if (!config) {
      return res.status(500).json({
        error: 'SERVER_CONFIGURATION_ERROR',
        message: \`Tipo de recurso no reconocido: \${resourceType}\`
      });
    }

    // Obtenemos el ID del usuario autenticado (inyectado por jwt/auth previo)
    const userId = req.user?.id || req.headers['x-user-id'];
    if (!userId) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Identificador de usuario no proporcionado en la solicitud.'
      });
    }

    // Periodo actual en formato 'YYYY-MM' (ej. '2026-11')
    const now = new Date();
    const period = \`\${now.getFullYear()}-\${String(now.getMonth() + 1).padStart(2, '0')}\`;

    // Calcular las unidades solicitadas para esta petición
    const requestedUnits = getRequestedUnits 
      ? getRequestedUnits(req) 
      : config.defaultAmount(req);

    const connection = await pool.getConnection();

    try {
      // Iniciar transacción con nivel de aislamiento para prevenir lecturas sucias
      await connection.beginTransaction();

      // 1. Consultar el límite del plan del usuario y su consumo acumulado en el periodo
      const query = \`
        SELECT 
          u.id AS user_id,
          p.id AS plan_id,
          p.name AS plan_name,
          p.\${config.planLimitColumn} AS plan_limit,
          COALESCE(uu.\${config.usageColumn}, 0) AS current_usage
        FROM users u
        INNER JOIN plans p ON u.plan_id = p.id
        LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = ?)
        WHERE u.id = ?
        FOR UPDATE
      \`;

      const [rows] = await connection.query(query, [period, userId]);

      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          error: 'USER_OR_PLAN_NOT_FOUND',
          message: 'No se encontró el usuario o su plan asignado.'
        });
      }

      const { plan_name, plan_limit, current_usage } = rows[0];

      // Convertir storage de bytes a MB si el recurso es storage para comparar con plan_limit
      const currentComparable = resourceType === 'storage' 
        ? Math.ceil(current_usage / 1048576) 
        : Number(current_usage);
      
      const requestedComparable = resourceType === 'storage'
        ? Math.ceil(requestedUnits / 1048576)
        : Number(requestedUnits);

      // 2. Verificar si se superaría el límite mensual
      if (currentComparable + requestedComparable > plan_limit) {
        await connection.rollback();

        const retryDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        res.setHeader('Retry-After', Math.ceil((retryDate - now) / 1000));

        return res.status(429).json({
          error: 'RESOURCE_LIMIT_EXCEEDED',
          code: 429,
          message: \`Has superado el límite mensual de \${config.unitName} de tu plan \${plan_name}.\`,
          details: {
            resource: resourceType,
            unit: config.unitName,
            period,
            limit: plan_limit,
            current_usage: currentComparable,
            requested: requestedComparable,
            exceeded_by: (currentComparable + requestedComparable) - plan_limit,
            reset_at: retryDate.toISOString()
          },
          action_required: 'Por favor, actualiza tu plan (ej. Team o Empresas) para aumentar tus cuotas.'
        });
      }

      // 3. Si no supera el límite, registrar/actualizar el incremento atómicamente
      const upsertUsageQuery = \`
        INSERT INTO user_usage (
          user_id, period, \${config.usageColumn}
        ) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          \${config.usageColumn} = \${config.usageColumn} + VALUES(\${config.usageColumn}),
          updated_at = CURRENT_TIMESTAMP
      \`;

      await connection.query(upsertUsageQuery, [userId, period, requestedUnits]);

      await connection.commit();

      // Guardar información del uso actualizado en req para trazabilidad en controladores
      req.resourceUsage = {
        resourceType,
        period,
        consumed: requestedUnits,
        newTotal: currentComparable + requestedComparable,
        limit: plan_limit
      };

      next();
    } catch (error) {
      await connection.rollback();
      console.error('Error en middleware checkResourceLimit:', error);
      return res.status(500).json({
        error: 'INTERNAL_USAGE_TRACKING_ERROR',
        message: 'No fue posible validar o registrar el consumo del recurso.'
      });
    } finally {
      connection.release();
    }
  };
};

module.exports = checkResourceLimit;`,

  checkActiveSubscription: `/**
 * middleware/checkActiveSubscription.js
 * 
 * Middleware de control de acceso financiero.
 * Valida que el usuario tenga una suscripción en estado 'active'
 * y que la fecha de vigencia (end_date) no haya expirado respecto a la hora del servidor.
 * 
 * Si la suscripción expiró o está cancelada:
 * Retorna inmediatamente HTTP 402 (Payment Required) con instrucciones de pago.
 */
const pool = require('../config/db');

const checkActiveSubscription = async (req, res, next) => {
  const userId = req.user?.id || req.headers['x-user-id'];

  if (!userId) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Autenticación requerida para acceder a los servicios de la plataforma.'
    });
  }

  try {
    // Consultar la última suscripción registrada para este usuario
    const [rows] = await pool.query(\`
      SELECT 
        s.id AS subscription_id,
        s.user_id,
        s.plan_id,
        s.status,
        s.start_date,
        s.end_date,
        s.auto_renew,
        p.name AS plan_name,
        p.code AS plan_code,
        p.price_monthly,
        NOW() AS server_now
      FROM subscriptions s
      INNER JOIN plans p ON s.plan_id = p.id
      WHERE s.user_id = ?
      ORDER BY s.id DESC
      LIMIT 1
    \`, [userId]);

    // Caso 1: No existe registro de suscripción previa
    if (rows.length === 0) {
      return res.status(402).json({
        error: 'PAYMENT_REQUIRED',
        code: 402,
        message: 'No tienes una suscripción activa vinculada a tu cuenta.',
        subscription_status: 'none',
        checkout_url: '/billing/checkout',
        suggestion: 'Selecciona uno de los planes disponibles (Unitario, Team o Empresas).'
      });
    }

    const sub = rows[0];
    const serverNow = new Date(sub.server_now);
    const endDate = new Date(sub.end_date);

    // Caso 2: La suscripción no tiene estado 'active'
    if (sub.status !== 'active') {
      return res.status(402).json({
        error: 'PAYMENT_REQUIRED',
        code: 402,
        message: \`Tu suscripción se encuentra en estado '\${sub.status}'. Requiere regularización de pago.\`,
        subscription_status: sub.status,
        plan_name: sub.plan_name,
        expired_at: sub.end_date,
        checkout_url: '/billing/renew'
      });
    }

    // Caso 3: La fecha de finalización expiró
    if (serverNow > endDate) {
      // Opcional: Actualizar el estado en base de datos a 'expired' asíncronamente
      pool.query(
        'UPDATE subscriptions SET status = "expired" WHERE id = ?',
        [sub.subscription_id]
      ).catch(err => console.error('Error actualizando suscripción a expired:', err));

      return res.status(402).json({
        error: 'SUBSCRIPTION_EXPIRED',
        code: 402,
        message: \`Tu suscripción al plan \${sub.plan_name} venció el \${endDate.toISOString().split('T')[0]}.\`,
        subscription_status: 'expired',
        plan_name: sub.plan_name,
        expired_at: sub.end_date,
        days_past_due: Math.floor((serverNow - endDate) / (1000 * 60 * 60 * 24)),
        checkout_url: '/billing/renew'
      });
    }

    // Inyectar datos de la suscripción verificada en el objeto req
    req.subscription = {
      id: sub.subscription_id,
      plan_id: sub.plan_id,
      plan_code: sub.plan_code,
      plan_name: sub.plan_name,
      end_date: sub.end_date,
      days_left: Math.ceil((endDate - serverNow) / (1000 * 60 * 60 * 24))
    };

    next();
  } catch (error) {
    console.error('Error en checkActiveSubscription:', error);
    return res.status(500).json({
      error: 'SUBSCRIPTION_VERIFICATION_FAILED',
      message: 'No fue posible validar el estado de la suscripción.'
    });
  }
};

module.exports = checkActiveSubscription;`,

  webhookController: `/**
 * controllers/webhook.controller.js
 * 
 * Controlador de confirmación de pagos vía Webhook (Stripe, MercadoPago, etc.)
 * Ruta: POST /api/payments/webhook
 * 
 * Maneja eventos de pago exitoso (payment_intent.succeeded / checkout.session.completed),
 * registra la transacción en 'payments', activa o renueva la suscripción en 'subscriptions'
 * y amplía la fecha de fin de vigencia (end_date) por 1 mes calendario.
 */
const pool = require('../config/db');
const crypto = require('crypto');

/**
 * Validador de firma criptográfica para webhooks de pasarela
 */
const verifyWebhookSignature = (req) => {
  const signature = req.headers['stripe-signature'] || req.headers['x-webhook-signature'];
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;

  // Si no hay firma configurada en entorno de pruebas, continuar (con advertencia)
  if (!webhookSecret || !signature) {
    if (process.env.NODE_ENV === 'production') return false;
    return true;
  }

  // En producción se verifica HMAC-SHA256
  try {
    const hmac = crypto.createHmac('sha256', webhookSecret);
    const computedSignature = hmac.update(JSON.stringify(req.body)).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(computedSignature));
  } catch (err) {
    return false;
  }
};

const handlePaymentWebhook = async (req, res) => {
  // 1. Validar autenticidad de la petición
  if (!verifyWebhookSignature(req)) {
    return res.status(400).json({ error: 'INVALID_WEBHOOK_SIGNATURE' });
  }

  const { event_type, data } = req.body;
  // Soporta eventos como 'payment.succeeded', 'invoice.paid', 'checkout.completed'
  const isSuccessEvent = [
    'payment.succeeded',
    'invoice.payment_succeeded',
    'checkout.session.completed'
  ].includes(event_type);

  if (!isSuccessEvent) {
    // Si es un evento no relacionado con cobro exitoso (ej. ping, refund), responder 200 OK
    return res.status(200).json({ received: true, ignored: true, event_type });
  }

  const {
    user_id,
    plan_id,
    amount,
    currency = 'USD',
    gateway_payment_id,
    gateway_customer_id,
    gateway_subscription_id,
    payment_method = 'credit_card',
    receipt_url = null
  } = data || {};

  if (!user_id || !gateway_payment_id || !amount) {
    return res.status(422).json({
      error: 'UNPROCESSABLE_ENTITY',
      message: 'Faltan parámetros requeridos: user_id, gateway_payment_id o amount.'
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 2. Comprobar idempotencia: verificar si este pago ya fue procesado con anterioridad
    const [existingPayments] = await connection.query(
      'SELECT id, status FROM payments WHERE gateway_payment_id = ?',
      [gateway_payment_id]
    );

    if (existingPayments.length > 0) {
      await connection.rollback();
      return res.status(200).json({
        received: true,
        status: 'already_processed',
        payment_id: existingPayments[0].id
      });
    }

    // 3. Buscar la suscripción actual o crear una nueva si es primera compra
    let subscriptionId = null;
    let nextEndDate;

    const [subs] = await connection.query(\`
      SELECT id, plan_id, status, end_date 
      FROM subscriptions 
      WHERE user_id = ? 
      ORDER BY id DESC 
      LIMIT 1
      FOR UPDATE
    \`, [user_id]);

    const now = new Date();

    if (subs.length > 0) {
      const currentSub = subs[0];
      subscriptionId = currentSub.id;
      const currentEndDate = new Date(currentSub.end_date);

      // Si la suscripción aún está vigente, sumamos 30 días a su fecha de expiración actual.
      // Si ya estaba vencida, el nuevo periodo de 30 días arranca desde hoy.
      const baseDate = (currentEndDate > now) ? currentEndDate : now;
      nextEndDate = new Date(baseDate);
      nextEndDate.setDate(nextEndDate.getDate() + 30);

      // Actualizar la suscripción existente a estado 'active'
      await connection.query(\`
        UPDATE subscriptions 
        SET 
          status = 'active',
          plan_id = COALESCE(?, plan_id),
          end_date = ?,
          gateway_customer_id = COALESCE(?, gateway_customer_id),
          gateway_subscription_id = COALESCE(?, gateway_subscription_id),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      \`, [
        plan_id || null, 
        nextEndDate, 
        gateway_customer_id || null, 
        gateway_subscription_id || null, 
        subscriptionId
      ]);
    } else {
      // Crear nueva suscripción por 30 días
      nextEndDate = new Date(now);
      nextEndDate.setDate(nextEndDate.getDate() + 30);

      const targetPlanId = plan_id || 1; // Default Unitario

      const [insertSubResult] = await connection.query(\`
        INSERT INTO subscriptions (
          user_id, plan_id, status, start_date, end_date, 
          gateway_customer_id, gateway_subscription_id, auto_renew
        ) VALUES (?, ?, 'active', ?, ?, ?, ?, 1)
      \`, [
        user_id, 
        targetPlanId, 
        now, 
        nextEndDate, 
        gateway_customer_id || null, 
        gateway_subscription_id || null
      ]);

      subscriptionId = insertSubResult.insertId;
    }

    // 4. Asegurar que el usuario tenga actualizado su plan_id en la tabla users
    if (plan_id) {
      await connection.query(
        'UPDATE users SET plan_id = ? WHERE id = ?',
        [plan_id, user_id]
      );
    }

    // 5. Insertar el registro contable en la tabla payments
    const [insertPaymentResult] = await connection.query(\`
      INSERT INTO payments (
        subscription_id, user_id, amount, currency, status,
        gateway_payment_id, payment_method, receipt_url, raw_metadata
      ) VALUES (?, ?, ?, ?, 'succeeded', ?, ?, ?, ?)
    \`, [
      subscriptionId,
      user_id,
      amount,
      currency,
      gateway_payment_id,
      payment_method,
      receipt_url || \`https://billing.example.com/receipts/\${gateway_payment_id}\`,
      JSON.stringify(req.body)
    ]);

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Pago procesado y suscripción activada exitosamente.',
      data: {
        payment_id: insertPaymentResult.insertId,
        subscription_id: subscriptionId,
        user_id,
        new_status: 'active',
        valid_until: nextEndDate.toISOString()
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error procesando webhook de pago:', error);
    return res.status(500).json({
      error: 'WEBHOOK_INTERNAL_ERROR',
      message: 'Fallo al actualizar la suscripción o registrar el pago.'
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  handlePaymentWebhook
};`,

  apiRoutes: `/**
 * routes/billing.routes.js
 * 
 * Configuración de rutas Express integrando middlewares y controladores
 */
const express = require('express');
const router = express.Router();

const checkActiveSubscription = require('../middlewares/checkActiveSubscription');
const checkResourceLimit = require('../middlewares/checkResourceLimit');
const { handlePaymentWebhook } = require('../controllers/webhook.controller');

// 1. Endpoint público para recibir webhooks de pasarela de pago
router.post('/payments/webhook', handlePaymentWebhook);

// 2. Endpoints protegidos por suscripción activa Y límite de recurso mensual:

// Procesamiento de Texto Bilingüe (valida cuota mensual de caracteres)
router.post(
  '/ai/translate-text',
  checkActiveSubscription,
  checkResourceLimit('text'),
  async (req, res) => {
    // Si pasa los middlewares, la cuota fue debitada con éxito
    res.json({
      success: true,
      message: 'Texto bilingüe procesado exitosamente.',
      usage: req.resourceUsage,
      data: {
        translated_text: 'Resultado traducido correctamente...'
      }
    });
  }
);

// Transcripción y Procesamiento de Audio (valida cuota mensual en minutos)
router.post(
  '/ai/process-audio',
  checkActiveSubscription,
  checkResourceLimit('audio'),
  async (req, res) => {
    res.json({
      success: true,
      message: 'Audio analizado y transcrito exitosamente.',
      usage: req.resourceUsage,
      data: {
        transcription: 'Transcripción del audio...'
      }
    });
  }
);

// Escaneo OCR y extracción de documentos (valida cuota mensual de páginas)
router.post(
  '/ai/ocr-scan',
  checkActiveSubscription,
  checkResourceLimit('ocr'),
  async (req, res) => {
    res.json({
      success: true,
      message: 'Documento procesado con OCR exitosamente.',
      usage: req.resourceUsage,
      data: {
        extracted_pages: req.resourceUsage.consumed,
        text_content: 'Contenido extraído del OCR...'
      }
    });
  }
);

module.exports = router;
`,

  adminController: `/**
 * controllers/admin.controller.js

 * 
 * Controlador exclusivo para el Administrador / SuperAdmin de la plataforma SaaS.
 * - Crear nuevos planes con asignación de recursos y límites.
 * - Editar cuotas y precios de planes existentes.
 * - Consultar métricas de uso global de la plataforma (Texto, Audio, OCR, Almacenamiento, MRR).
 * - Listar y filtrar clientes por plan y porcentaje de uso.
 * - Reasignar planes a clientes específicos.
 */
const pool = require('../config/db');

/**
 * 1. Métricas Globales de Uso de Recursos y Facturación (MRR)
 * GET /api/admin/metrics
 */
const getGlobalMetrics = async (req, res) => {
  const period = req.query.period || \`\${new Date().getFullYear()}-\${String(new Date().getMonth() + 1).padStart(2, '0')}\`;

  try {
    // 1.1 Resumen global
    const [summaryRows] = await pool.query(\`
      SELECT 
        COUNT(DISTINCT u.id) AS total_users,
        COUNT(DISTINCT CASE WHEN s.status = 'active' THEN s.id END) AS active_subscriptions,
        COALESCE(SUM(CASE WHEN s.status = 'active' THEN p.price_monthly ELSE 0 END), 0) AS projected_mrr,
        COALESCE(SUM(uu.text_chars_used), 0) AS total_text_chars_used,
        COALESCE(SUM(uu.audio_minutes_used), 0) AS total_audio_minutes_used,
        COALESCE(SUM(uu.ocr_pages_used), 0) AS total_ocr_pages_used,
        COALESCE(SUM(uu.storage_bytes_used), 0) AS total_storage_bytes_used
      FROM users u
      LEFT JOIN plans p ON u.plan_id = p.id
      LEFT JOIN subscriptions s ON (s.user_id = u.id AND s.status = 'active')
      LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = ?)
    \`, [period]);

    // 1.2 Desglose por plan (cantidad de usuarios y consumo por tier)
    const [planBreakdown] = await pool.query(\`
      SELECT 
        p.id AS plan_id,
        p.name AS plan_name,
        p.code AS plan_code,
        p.price_monthly,
        p.max_users,
        COUNT(u.id) AS user_count,
        COALESCE(SUM(uu.text_chars_used), 0) AS total_text_consumed,
        COALESCE(SUM(uu.audio_minutes_used), 0) AS total_audio_consumed,
        COALESCE(SUM(uu.ocr_pages_used), 0) AS total_ocr_consumed,
        COALESCE(SUM(uu.storage_bytes_used), 0) AS total_storage_bytes
      FROM plans p
      LEFT JOIN users u ON u.plan_id = p.id
      LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = ?)
      GROUP BY p.id, p.name, p.code, p.price_monthly, p.max_users
      ORDER BY p.price_monthly ASC
    \`, [period]);

    res.json({
      success: true,
      period,
      summary: summaryRows[0],
      plans: planBreakdown
    });
  } catch (error) {
    console.error('Error obteniendo métricas de admin:', error);
    res.status(500).json({ error: 'ADMIN_METRICS_ERROR', message: error.message });
  }
};

/**
 * 2. Listado de usuarios con filtros por Plan y Búsqueda
 * GET /api/admin/users?plan_code=team&search=carlos&status=active
 */
const listUsersWithUsage = async (req, res) => {
  const { plan_code, search, status, period } = req.query;
  const currentPeriod = period || \`\${new Date().getFullYear()}-\${String(new Date().getMonth() + 1).padStart(2, '0')}\`;

  try {
    let whereClauses = ['1=1'];
    let params = [currentPeriod];

    if (plan_code && plan_code !== 'all') {
      whereClauses.push('p.code = ?');
      params.push(plan_code);
    }

    if (status && status !== 'all') {
      whereClauses.push('s.status = ?');
      params.push(status);
    }

    if (search && search.trim()) {
      whereClauses.push('(u.name LIKE ? OR u.email LIKE ? OR u.company_name LIKE ?)');
      const term = \`%\${search.trim()}%\`;
      params.push(term, term, term);
    }

    const query = \`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.company_name,
        u.role,
        u.created_at,
        p.id AS plan_id,
        p.name AS plan_name,
        p.code AS plan_code,
        p.price_monthly,
        p.max_users,
        p.monthly_text_chars,
        p.monthly_audio_minutes,
        p.monthly_ocr_pages,
        p.monthly_storage_mb,
        COALESCE(s.status, 'none') AS subscription_status,
        s.end_date AS subscription_end_date,
        COALESCE(uu.text_chars_used, 0) AS text_chars_used,
        COALESCE(uu.audio_minutes_used, 0) AS audio_minutes_used,
        COALESCE(uu.ocr_pages_used, 0) AS ocr_pages_used,
        COALESCE(uu.storage_bytes_used, 0) AS storage_bytes_used
      FROM users u
      INNER JOIN plans p ON u.plan_id = p.id
      LEFT JOIN subscriptions s ON (s.user_id = u.id)
      LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = ?)
      WHERE \${whereClauses.join(' AND ')}
      ORDER BY u.id DESC
    \`;

    const [users] = await pool.query(query, params);

    res.json({
      success: true,
      total: users.length,
      period: currentPeriod,
      users
    });
  } catch (error) {
    console.error('Error listando usuarios admin:', error);
    res.status(500).json({ error: 'ADMIN_USERS_ERROR' });
  }
};

/**
 * 3. Crear Nuevo Plan con límites y asignación de recursos
 * POST /api/admin/plans
 */
const createPlan = async (req, res) => {
  const {
    code,
    name,
    max_users = 1,
    monthly_text_chars = 200000,
    monthly_audio_minutes = 60,
    monthly_ocr_pages = 50,
    monthly_storage_mb = 512,
    price_monthly = 9.99,
    currency = 'USD'
  } = req.body;

  if (!code || !name) {
    return res.status(422).json({ error: 'VALIDATION_ERROR', message: 'Nombre y código de plan son obligatorios.' });
  }

  try {
    const [result] = await pool.query(\`
      INSERT INTO plans (
        code, name, max_users, monthly_text_chars, monthly_audio_minutes, 
        monthly_ocr_pages, monthly_storage_mb, price_monthly, currency, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    \`, [
      code.toLowerCase().trim().replace(/\\s+/g, '_'),
      name,
      max_users,
      monthly_text_chars,
      monthly_audio_minutes,
      monthly_ocr_pages,
      monthly_storage_mb,
      price_monthly,
      currency
    ]);

    res.status(201).json({
      success: true,
      message: 'Nuevo plan creado exitosamente.',
      plan: {
        id: result.insertId,
        code,
        name,
        max_users,
        monthly_text_chars,
        monthly_audio_minutes,
        monthly_ocr_pages,
        monthly_storage_mb,
        price_monthly
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'PLAN_EXISTS', message: 'Ya existe un plan con ese código identificador.' });
    }
    res.status(500).json({ error: 'CREATE_PLAN_ERROR' });
  }
};

/**
 * 4. Actualizar Límites de Recursos de un Plan Existente
 * PUT /api/admin/plans/:id
 */
const updatePlanLimits = async (req, res) => {
  const { id } = req.params;
  const {
    name,
    max_users,
    monthly_text_chars,
    monthly_audio_minutes,
    monthly_ocr_pages,
    monthly_storage_mb,
    price_monthly,
    is_active
  } = req.body;

  try {
    await pool.query(\`
      UPDATE plans 
      SET 
        name = COALESCE(?, name),
        max_users = COALESCE(?, max_users),
        monthly_text_chars = COALESCE(?, monthly_text_chars),
        monthly_audio_minutes = COALESCE(?, monthly_audio_minutes),
        monthly_ocr_pages = COALESCE(?, monthly_ocr_pages),
        monthly_storage_mb = COALESCE(?, monthly_storage_mb),
        price_monthly = COALESCE(?, price_monthly),
        is_active = COALESCE(?, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    \`, [
      name || null,
      max_users || null,
      monthly_text_chars || null,
      monthly_audio_minutes || null,
      monthly_ocr_pages || null,
      monthly_storage_mb || null,
      price_monthly || null,
      is_active !== undefined ? is_active : null,
      id
    ]);

    res.json({
      success: true,
      message: \`Límites del plan ID \${id} actualizados correctamente.\`
    });
  } catch (error) {
    res.status(500).json({ error: 'UPDATE_PLAN_ERROR' });
  }
};

/**
 * 5. Reasignar Plan a un Cliente
 * PUT /api/admin/users/:id/plan
 */
const reassignUserPlan = async (req, res) => {
  const { id } = req.params;
  const { plan_id } = req.body;

  if (!plan_id) {
    return res.status(422).json({ error: 'MISSING_PLAN_ID' });
  }

  try {
    await pool.query('UPDATE users SET plan_id = ? WHERE id = ?', [plan_id, id]);
    res.json({
      success: true,
      message: \`Plan actualizado exitosamente para el usuario \${id}.\`
    });
  } catch (error) {
    res.status(500).json({ error: 'REASSIGN_PLAN_ERROR' });
  }
};

module.exports = {
  getGlobalMetrics,
  listUsersWithUsage,
  createPlan,
  updatePlanLimits,
  reassignUserPlan
};
`
};


