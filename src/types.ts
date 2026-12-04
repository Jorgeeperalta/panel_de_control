export type PlanTier = 'unitario' | 'team' | 'empresas' | string;

export interface Plan {
  id: number;
  code: string;
  name: string;
  max_users: number;
  monthly_text_chars: number;
  monthly_messages?: number; // Cantidad de mensajes de texto bilingüe
  monthly_audio_minutes: number;
  monthly_ocr_pages: number;
  monthly_storage_mb: number;
  price_monthly: number;
  api_cost_estimate?: number; // Costo real para el admin en APIs (ej. $0.35, $3.25, $16.50)
  suggested_price_range?: string; // Ej: "$3 a $5 USD / mes"
  profit_margin_pct?: number; // Margen de rentabilidad estimado
  description: string;
  features: string[];
  is_active?: boolean;
}

export interface UserUsage {
  id: number;
  user_id: number;
  period: string; // e.g. '2026-11'
  text_chars_used: number;
  messages_used?: number;
  audio_minutes_used: number;
  ocr_pages_used: number;
  storage_bytes_used: number; // in bytes (1 MB = 1,048,576 bytes)
  updated_at: string;
}


export type SubscriptionStatus = 'active' | 'pending' | 'expired' | 'cancelled';

export interface Subscription {
  id: number;
  user_id: number;
  plan_id: number;
  status: SubscriptionStatus;
  start_date: string;
  end_date: string;
  gateway_customer_id: string;
  gateway_subscription_id: string;
  auto_renew: boolean;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus = 'succeeded' | 'pending' | 'failed' | 'refunded';

export interface Payment {
  id: number;
  subscription_id: number;
  user_id: number;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gateway_payment_id: string;
  payment_method: string;
  receipt_url: string;
  created_at: string;
}

export interface UserAccount {
  id: number;
  name: string;
  email: string;
  company_name: string;
  plan_id: number;
  role: 'owner' | 'admin' | 'member' | 'superadmin';
  created_at: string;
  status?: SubscriptionStatus;
  usage?: UserUsage;
}

export type ResourceType = 'text' | 'audio' | 'ocr' | 'storage';

export interface GlobalPlatformMetrics {
  totalUsers: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  projectedMRR: number; // Monthly Recurring Revenue
  totalTextCharsUsed: number;
  totalAudioMinutesUsed: number;
  totalOcrPagesUsed: number;
  totalStorageBytesUsed: number;
  planBreakdown: {
    planId: number;
    planName: string;
    planCode: string;
    userCount: number;
    totalRevenue: number;
    textCharsUsed: number;
    audioMinutesUsed: number;
    ocrPagesUsed: number;
    storageMbUsed: number;
  }[];
}

