import { Plan } from '../types';

export const PLANS_DATA: Plan[] = [
  {
    id: 1,
    code: 'unitario',
    name: 'Unitario',
    max_users: 1,
    monthly_messages: 1500,       // 1,500 mensajes de texto bilingües
    monthly_text_chars: 300000,    // ~300,000 caracteres estimados
    monthly_audio_minutes: 45,     // 45 minutos de audio
    monthly_ocr_pages: 15,         // 15 documentos OCR
    monthly_storage_mb: 512,       // 512 MB almacenamiento
    api_cost_estimate: 0.35,       // Costo real para ti (APIs): < $0.35 USD/mes
    price_monthly: 4.99,           // Precio venta sugerido: ~$3 a $5 USD / mes
    suggested_price_range: '$3 a $5 USD / mes',
    profit_margin_pct: 93,
    description: 'Uso personal / individual: ideal para profesionales y estudiantes independientes.',
    features: [
      '1 Usuario individual',
      '1,500 mensajes de texto bilingüe / mes',
      '45 minutos de audio y transcripción / mes',
      '15 documentos y páginas de OCR / mes',
      '512 MB de almacenamiento seguro',
      'Costo en APIs para el SaaS: < $0.35 USD/mes'
    ]
  },
  {
    id: 2,
    code: 'team',
    name: 'Team',
    max_users: 10,
    monthly_messages: 15000,      // 15,000 mensajes globales compartidos
    monthly_text_chars: 3000000,   // ~3,000,000 caracteres
    monthly_audio_minutes: 400,    // 400 minutos de audio
    monthly_ocr_pages: 150,        // 150 OCR mensuales globales
    monthly_storage_mb: 5120,      // 5,120 MB (5 GB)
    api_cost_estimate: 3.25,       // Costo real para ti: ~$3.00 a $3.50 USD/mes
    price_monthly: 24.99,          // Precio venta sugerido: ~$20 a $30 USD / mes equipo
    suggested_price_range: '$20 a $30 USD / mes',
    profit_margin_pct: 87,
    description: 'Hasta 10 personas: ideal para grupos de estudio, agencias o equipos pequeños.',
    features: [
      'Hasta 10 usuarios colaborativos',
      '15,000 mensajes globales compartidos / mes',
      '400 minutos de audio mensuales / mes',
      '150 documentos OCR mensuales globales',
      '5 GB de almacenamiento compartido',
      'Costo en APIs para el SaaS: ~$3.00 a $3.50 USD/mes'
    ]
  },
  {
    id: 3,
    code: 'empresas',
    name: 'Empresas',
    max_users: 50,
    monthly_messages: 80000,      // 80,000 mensajes corporativos
    monthly_text_chars: 16000000,  // ~16,000,000 caracteres
    monthly_audio_minutes: 2000,   // 2,000 minutos de audio (~33 horas)
    monthly_ocr_pages: 800,        // 800 OCR mensuales
    monthly_storage_mb: 51200,     // 51,200 MB (50 GB)
    api_cost_estimate: 16.50,      // Costo real para ti: ~$15.00 a $18.00 USD/mes
    price_monthly: 119.99,         // Precio venta sugerido: ~$99 a $149 USD / mes
    suggested_price_range: '$99 a $149 USD / mes',
    profit_margin_pct: 86,
    description: 'Hasta 50 personas: límites corporativos avanzados con SLA y soporte prioritario.',
    features: [
      'Hasta 50 usuarios corporativos con SSO',
      '80,000 mensajes corporativos / mes',
      '2,000 minutos de audio mensuales / mes',
      '800 documentos OCR mensuales',
      '50 GB de almacenamiento cifrado',
      'Costo en APIs para el SaaS: ~$15.00 a $18.00 USD/mes'
    ]
  }
];

