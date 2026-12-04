import { UserAccount } from '../types';

export const INITIAL_MOCK_USERS: UserAccount[] = [
  {
    id: 1,
    name: 'Carlos Mendoza',
    email: 'carlos.mendoza@techlingua.io',
    company_name: 'TechLingua Labs',
    plan_id: 2, // Team (15k msgs, 400 min, 150 OCR, 5GB)
    role: 'owner',
    created_at: '2026-02-15T10:00:00Z',
    status: 'active',
    usage: {
      id: 1,
      user_id: 1,
      period: '2026-11',
      text_chars_used: 1680000,
      messages_used: 8400,
      audio_minutes_used: 260,
      ocr_pages_used: 95,
      storage_bytes_used: 2831155200, // 2.7 GB
      updated_at: '2026-11-05T18:20:00Z'
    }
  },
  {
    id: 2,
    name: 'Valeria Rossi',
    email: 'valeria@rossitranslations.com',
    company_name: 'Rossi Freelance Studio',
    plan_id: 1, // Unitario (1.5k msgs, 45 min, 15 OCR, 512MB)
    role: 'owner',
    created_at: '2026-05-10T14:30:00Z',
    status: 'active',
    usage: {
      id: 2,
      user_id: 2,
      period: '2026-11',
      text_chars_used: 190000,
      messages_used: 950,
      audio_minutes_used: 34,
      ocr_pages_used: 11,
      storage_bytes_used: 398458880, // ~380 MB
      updated_at: '2026-11-06T09:15:00Z'
    }
  },
  {
    id: 3,
    name: 'Martín Gómez',
    email: 'mgomez@bancoglobal.com',
    company_name: 'Banco Global Corporativo',
    plan_id: 3, // Empresas (80k msgs, 2000 min, 800 OCR, 50GB)
    role: 'owner',
    created_at: '2026-01-08T08:00:00Z',
    status: 'active',
    usage: {
      id: 3,
      user_id: 3,
      period: '2026-11',
      text_chars_used: 10800000,
      messages_used: 54000,
      audio_minutes_used: 1450,
      ocr_pages_used: 580,
      storage_bytes_used: 36700160000, // ~35 GB
      updated_at: '2026-11-06T11:45:00Z'
    }
  },
  {
    id: 4,
    name: 'Elena Fuentes',
    email: 'elena@fuentes-legal.es',
    company_name: 'Fuentes & Asociados Notarios',
    plan_id: 2, // Team
    role: 'owner',
    created_at: '2026-04-20T12:00:00Z',
    status: 'active',
    usage: {
      id: 4,
      user_id: 4,
      period: '2026-11',
      text_chars_used: 2840000,
      messages_used: 14200,
      audio_minutes_used: 380,
      ocr_pages_used: 142,
      storage_bytes_used: 4823449600, // ~4.6 GB
      updated_at: '2026-11-06T07:10:00Z'
    }
  },
  {
    id: 5,
    name: 'Diego Morales',
    email: 'diego@independent-subtitles.net',
    company_name: 'Morales Media',
    plan_id: 1, // Unitario
    role: 'owner',
    created_at: '2026-07-01T16:00:00Z',
    status: 'expired',
    usage: {
      id: 5,
      user_id: 5,
      period: '2026-11',
      text_chars_used: 84000,
      messages_used: 420,
      audio_minutes_used: 18,
      ocr_pages_used: 6,
      storage_bytes_used: 157286400, // 150 MB
      updated_at: '2026-10-31T20:00:00Z'
    }
  },
  {
    id: 6,
    name: 'Carolina Zhang',
    email: 'czhang@sinotech-solutions.cn',
    company_name: 'SinoTech Global Trade',
    plan_id: 3, // Empresas
    role: 'owner',
    created_at: '2026-03-12T09:30:00Z',
    status: 'active',
    usage: {
      id: 6,
      user_id: 6,
      period: '2026-11',
      text_chars_used: 8200000,
      messages_used: 41000,
      audio_minutes_used: 1120,
      ocr_pages_used: 430,
      storage_bytes_used: 29360128000, // ~28 GB
      updated_at: '2026-11-06T10:12:00Z'
    }
  },
  {
    id: 7,
    name: 'Javier Navarro',
    email: 'javier@medico-traduccion.com',
    company_name: 'BioLingua Consultoría',
    plan_id: 2, // Team
    role: 'owner',
    created_at: '2026-06-18T15:20:00Z',
    status: 'active',
    usage: {
      id: 7,
      user_id: 7,
      period: '2026-11',
      text_chars_used: 1040000,
      messages_used: 5200,
      audio_minutes_used: 170,
      ocr_pages_used: 55,
      storage_bytes_used: 1887436800, // ~1.8 GB
      updated_at: '2026-11-05T14:30:00Z'
    }
  },
  {
    id: 8,
    name: 'Sofía Benítez',
    email: 'sofia@editorial-latam.org',
    company_name: 'Editorial LatAm Digital',
    plan_id: 1, // Unitario
    role: 'owner',
    created_at: '2026-08-05T11:10:00Z',
    status: 'active',
    usage: {
      id: 8,
      user_id: 8,
      period: '2026-11',
      text_chars_used: 284000,
      messages_used: 1420,
      audio_minutes_used: 42,
      ocr_pages_used: 14,
      storage_bytes_used: 503316480, // ~480 MB
      updated_at: '2026-11-06T08:00:00Z'
    }
  }
];

