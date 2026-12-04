export const MYSQL_DDL_SCRIPT = `-- ========================================================================
-- SISTEMA DE FACTURACIÓN Y SEGUIMIENTO DE CONSUMOS MULTITENANT (MySQL 8.0+)
-- Arquitectura de Cuotas: Unitario (1 usuario), Team (10), Empresas (50)
-- ========================================================================

-- Configuración de codificación recomendada
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------
-- 1. TABLA: plans
-- Almacena los catálogos de planes y límites mensuales de recursos
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`plans\` (
  \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`code\` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Identificador único en código: unitario, team, empresas',
  \`name\` VARCHAR(100) NOT NULL COMMENT 'Nombre legible del plan',
  \`max_users\` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Límite de usuarios permitidos',
  \`monthly_messages\` INT UNSIGNED NOT NULL DEFAULT 1500 COMMENT 'Límite mensual de mensajes de texto bilingües',
  \`monthly_text_chars\` BIGINT UNSIGNED NOT NULL DEFAULT 300000 COMMENT 'Límite mensual de caracteres bilingües (~200 chars/msg)',
  \`monthly_audio_minutes\` INT UNSIGNED NOT NULL DEFAULT 45 COMMENT 'Límite mensual de minutos de audio',
  \`monthly_ocr_pages\` INT UNSIGNED NOT NULL DEFAULT 15 COMMENT 'Límite mensual de páginas OCR',
  \`monthly_storage_mb\` INT UNSIGNED NOT NULL DEFAULT 512 COMMENT 'Límite mensual de almacenamiento en Megabytes (MB)',
  \`price_monthly\` DECIMAL(10, 2) NOT NULL DEFAULT 4.99 COMMENT 'Precio mensual sugerido en USD',
  \`api_cost_estimate\` DECIMAL(8, 2) NOT NULL DEFAULT 0.35 COMMENT 'Costo real de APIs de IA para el proveedor en USD',
  \`suggested_price_range\` VARCHAR(50) NOT NULL DEFAULT '$3 - $5 USD' COMMENT 'Rango sugerido de venta en el mercado',
  \`currency\` VARCHAR(3) NOT NULL DEFAULT 'USD',
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_plans_code\` (\`code\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 2. AMPLIACIÓN DE LA TABLA: users
-- Relacionada con plan_id y soporte de organizaciones
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`plan_id\` INT UNSIGNED NOT NULL DEFAULT 1,
  \`name\` VARCHAR(150) NOT NULL,
  \`email\` VARCHAR(191) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`company_name\` VARCHAR(150) NULL,
  \`role\` ENUM('owner', 'admin', 'member') NOT NULL DEFAULT 'owner',
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_users_plan\` (\`plan_id\`),
  INDEX \`idx_users_email\` (\`email\`),
  CONSTRAINT \`fk_users_plan\` FOREIGN KEY (\`plan_id\`) REFERENCES \`plans\` (\`id\`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nota: Si la tabla users ya existiese previamente en tu base de datos:
-- ALTER TABLE \`users\` 
--   ADD COLUMN \`plan_id\` INT UNSIGNED NOT NULL DEFAULT 1 AFTER \`id\`,
--   ADD CONSTRAINT \`fk_users_plan\` FOREIGN KEY (\`plan_id\`) REFERENCES \`plans\` (\`id\`) ON UPDATE CASCADE;

-- ------------------------------------------------------------------------
-- 3. TABLA: user_usage
-- Control de consumo mensual por usuario / periodo (ej. '2026-11')
-- Clave compuesta única (user_id, period) para garantizar unicidad mensual
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`user_usage\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`period\` VARCHAR(7) NOT NULL COMMENT 'Formato YYYY-MM, ej. 2026-11',
  \`messages_used\` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total de mensajes de texto bilingüe consumidos',
  \`text_chars_used\` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total de caracteres de texto bilingüe consumidos',
  \`audio_minutes_used\` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total de minutos de audio procesados',
  \`ocr_pages_used\` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Total de páginas escaneadas mediante OCR',
  \`storage_bytes_used\` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Bytes usados de almacenamiento (1 MB = 1048576 B)',
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uk_user_period\` (\`user_id\`, \`period\`),
  INDEX \`idx_usage_period\` (\`period\`),
  CONSTRAINT \`fk_usage_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 4. TABLA: subscriptions
-- Ciclo de vida de la suscripción (active, pending, expired, cancelled)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`subscriptions\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`plan_id\` INT UNSIGNED NOT NULL,
  \`status\` ENUM('active', 'pending', 'expired', 'cancelled') NOT NULL DEFAULT 'pending',
  \`start_date\` DATETIME NOT NULL COMMENT 'Fecha y hora de inicio de la cobertura',
  \`end_date\` DATETIME NOT NULL COMMENT 'Fecha y hora de vencimiento',
  \`gateway_customer_id\` VARCHAR(100) NULL COMMENT 'Identificador de cliente en Stripe / MercadoPago / etc.',
  \`gateway_subscription_id\` VARCHAR(100) NULL COMMENT 'Identificador de suscripción recurrente en la pasarela',
  \`auto_renew\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_sub_user_status\` (\`user_id\`, \`status\`),
  INDEX \`idx_sub_end_date\` (\`end_date\`),
  INDEX \`idx_gateway_sub\` (\`gateway_subscription_id\`),
  CONSTRAINT \`fk_sub_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT \`fk_sub_plan\` FOREIGN KEY (\`plan_id\`) REFERENCES \`plans\` (\`id\`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------
-- 5. TABLA: payments
-- Historial detallado de transacciones y conciliación de pasarela
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS \`payments\` (
  \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`subscription_id\` BIGINT UNSIGNED NOT NULL,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`amount\` DECIMAL(10, 2) NOT NULL COMMENT 'Monto cobrado con precisión decimal',
  \`currency\` VARCHAR(3) NOT NULL DEFAULT 'USD',
  \`status\` ENUM('succeeded', 'pending', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  \`gateway_payment_id\` VARCHAR(150) NOT NULL UNIQUE COMMENT 'ID de transacción proporcionado por la pasarela',
  \`payment_method\` VARCHAR(50) NOT NULL DEFAULT 'credit_card' COMMENT 'credit_card, paypal, bank_transfer',
  \`receipt_url\` TEXT NULL COMMENT 'Enlace directo al comprobante de pago oficial',
  \`raw_metadata\` JSON NULL COMMENT 'Payload de auditoría recibido en el webhook',
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX \`idx_payments_sub\` (\`subscription_id\`),
  INDEX \`idx_payments_user\` (\`user_id\`),
  INDEX \`idx_payments_status\` (\`status\`),
  INDEX \`idx_gateway_payment\` (\`gateway_payment_id\`),
  CONSTRAINT \`fk_payments_sub\` FOREIGN KEY (\`subscription_id\`) REFERENCES \`subscriptions\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_payments_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ========================================================================
-- SEED DATA: INSERCIÓN DE LOS 3 PLANES INICIALES CALIBRADOS
-- ========================================================================
INSERT INTO \`plans\` 
  (\`id\`, \`code\`, \`name\`, \`max_users\`, \`monthly_messages\`, \`monthly_text_chars\`, \`monthly_audio_minutes\`, \`monthly_ocr_pages\`, \`monthly_storage_mb\`, \`price_monthly\`, \`api_cost_estimate\`, \`suggested_price_range\`)
VALUES
  (1, 'unitario', 'Unitario', 1, 1500, 300000, 45, 15, 512, 4.99, 0.35, '$3 - $5 USD'),
  (2, 'team', 'Team', 10, 15000, 3000000, 400, 150, 5120, 24.99, 3.25, '$20 - $30 USD'),
  (3, 'empresas', 'Empresas', 50, 80000, 16000000, 2000, 800, 25600, 119.99, 16.50, '$99 - $149 USD')
ON DUPLICATE KEY UPDATE
  \`name\` = VALUES(\`name\`),
  \`max_users\` = VALUES(\`max_users\`),
  \`monthly_messages\` = VALUES(\`monthly_messages\`),
  \`monthly_text_chars\` = VALUES(\`monthly_text_chars\`),
  \`monthly_audio_minutes\` = VALUES(\`monthly_audio_minutes\`),
  \`monthly_ocr_pages\` = VALUES(\`monthly_ocr_pages\`),
  \`monthly_storage_mb\` = VALUES(\`monthly_storage_mb\`),
  \`price_monthly\` = VALUES(\`price_monthly\`),
  \`api_cost_estimate\` = VALUES(\`api_cost_estimate\`),
  \`suggested_price_range\` = VALUES(\`suggested_price_range\`);

-- ========================================================================
-- CONSULTAS ADMINISTRATIVAS: MÉTRICAS GLOBALES Y FILTRADO POR PLANES
-- ========================================================================

-- 1. Resumen Global de Uso y MRR Proyectado (SuperAdmin)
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
LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = '2026-11');

-- 2. Conteo de Usuarios y Consumos Agrupados por Plan
SELECT 
  p.id AS plan_id,
  p.name AS plan_name,
  p.code AS plan_code,
  p.price_monthly,
  COUNT(u.id) AS total_users_in_plan,
  COALESCE(SUM(uu.text_chars_used), 0) AS plan_text_consumed,
  COALESCE(SUM(uu.audio_minutes_used), 0) AS plan_audio_consumed,
  COALESCE(SUM(uu.ocr_pages_used), 0) AS plan_ocr_consumed,
  COALESCE(SUM(uu.storage_bytes_used), 0) AS plan_storage_bytes
FROM plans p
LEFT JOIN users u ON u.plan_id = p.id
LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = '2026-11')
GROUP BY p.id, p.name, p.code, p.price_monthly
ORDER BY p.price_monthly ASC;

-- 3. Listado de Usuarios con Filtro Dinámico por Plan y Porcentaje de Uso
SELECT 
  u.id, 
  u.name, 
  u.email, 
  u.company_name, 
  p.id AS plan_id, 
  p.name AS plan_name, 
  p.code AS plan_code,
  COALESCE(s.status, 'none') AS subscription_status,
  COALESCE(uu.text_chars_used, 0) AS text_chars_used,
  p.monthly_text_chars,
  ROUND((COALESCE(uu.text_chars_used, 0) / p.monthly_text_chars) * 100, 1) AS text_usage_pct,
  COALESCE(uu.audio_minutes_used, 0) AS audio_minutes_used,
  p.monthly_audio_minutes,
  COALESCE(uu.ocr_pages_used, 0) AS ocr_pages_used,
  p.monthly_ocr_pages,
  COALESCE(uu.storage_bytes_used, 0) AS storage_bytes_used,
  p.monthly_storage_mb
FROM users u
INNER JOIN plans p ON u.plan_id = p.id
LEFT JOIN subscriptions s ON (s.user_id = u.id)
LEFT JOIN user_usage uu ON (uu.user_id = u.id AND uu.period = '2026-11')
WHERE (? IS NULL OR p.code = ?)
ORDER BY u.id DESC;

-- 4. Creación Administrativa de un Nuevo Plan con Límites Personalizados
-- INSERT INTO plans (code, name, max_users, monthly_text_chars, monthly_audio_minutes, monthly_ocr_pages, monthly_storage_mb, price_monthly)
-- VALUES ('enterprise_custom', 'Enterprise Custom', 100, 30000000, 7000, 6000, 102400, 399.99);

-- 5. Reasignación de Plan a un Cliente por parte del Administrador
-- UPDATE users SET plan_id = 3 WHERE id = 101;
`;

