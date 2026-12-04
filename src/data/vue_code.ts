export const VUE_CODE = `<!-- 
  ========================================================================
  UsageBillingDashboard.vue (Lado del Cliente)
  Dashboard de Facturación y Seguimiento de Consumos Multitenant
  Framework: Vue.js 3 (Composition API <script setup lang="ts">)
  Librería de Componentes: Vuetify 3
  Soporta Tiers: Unitario (1 user), Team (10 users), Empresas (50 users)
  ========================================================================
-->
<template>
  <v-container class="billing-dashboard py-6 px-4" fluid>
    <!-- Encabezado del Dashboard -->
    <v-row class="mb-4 align-center">
      <v-col cols="12" md="8">
        <div class="d-flex align-center">
          <v-icon color="primary" size="36" class="mr-3">mdi-chart-donut</v-icon>
          <div>
            <h1 class="text-h4 font-weight-bold tracking-tight">Consumos y Facturación</h1>
            <p class="text-subtitle-1 text-medium-emphasis mb-0">
              Monitoreo en tiempo real de cuotas mensuales de IA, almacenamiento y suscripción.
            </p>
          </div>
        </div>
      </v-col>
      <v-col cols="12" md="4" class="text-md-right">
        <v-btn 
          color="primary" 
          variant="elevated" 
          prepend-icon="mdi-rocket-launch" 
          size="large"
          @click="openUpgradeDialog"
        >
          Mejorar Plan
        </v-btn>
      </v-col>
    </v-row>

    <!-- 1. SECCIÓN DE ESTADO DE SUSCRIPCIÓN -->
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card elevation="2" rounded="lg" class="subscription-banner border">
          <v-card-text class="pa-5">
            <v-row align="center">
              <v-col cols="12" sm="7" md="8">
                <div class="d-flex flex-wrap align-center ga-3 mb-2">
                  <span class="text-h5 font-weight-bold text-capitalize">
                    Plan {{ currentPlan.name }}
                  </span>
                  
                  <!-- Chip indicador con color dinámico -->
                  <v-chip
                    :color="subscriptionStatusColor"
                    variant="flat"
                    size="small"
                    class="font-weight-bold text-uppercase px-3"
                  >
                    <v-icon start size="14">{{ subscriptionStatusIcon }}</v-icon>
                    {{ isSubscriptionActive ? 'Suscripción Activa' : 'Suscripción Vencida' }}
                  </v-chip>

                  <v-chip variant="outlined" size="small" color="secondary">
                    <v-icon start size="14">mdi-account-group</v-icon>
                    Hasta {{ currentPlan.max_users }} {{ currentPlan.max_users === 1 ? 'Usuario' : 'Usuarios' }}
                  </v-chip>
                </div>

                <div class="text-body-2 text-medium-emphasis">
                  <span v-if="isSubscriptionActive">
                    Tu ciclo mensual de facturación se renueva el 
                    <strong class="text-high-emphasis">{{ formatDate(subscription.end_date) }}</strong>
                    ({{ daysRemaining }} días restantes).
                  </span>
                  <span v-else class="text-error font-weight-medium">
                    Atención: Tu suscripción expiró el {{ formatDate(subscription.end_date) }}. Renueva tu servicio para restablecer el acceso a las APIs.
                  </span>
                </div>
              </v-col>

              <v-col cols="12" sm="5" md="4" class="text-sm-right d-flex justify-sm-end ga-2">
                <v-btn
                  variant="outlined"
                  color="primary"
                  prepend-icon="mdi-swap-horizontal"
                  @click="openUpgradeDialog"
                >
                  Cambiar Plan
                </v-btn>

                <v-btn
                  :color="isSubscriptionActive ? 'success' : 'error'"
                  variant="flat"
                  prepend-icon="mdi-credit-card-refresh-outline"
                  @click="renewSubscription"
                  :loading="isRenewing"
                >
                  {{ isSubscriptionActive ? 'Renovar Cuota' : 'Pagar y Reactivar' }}
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- 2. TARJETAS DE CONSUMO DE RECURSOS CON PROGRESS LINEAR -->
    <v-row class="mb-6">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between mb-3">
          <h2 class="text-h6 font-weight-bold d-flex align-center">
            <v-icon color="primary" class="mr-2">mdi-speedometer</v-icon>
            Límites de Cuota Mensual (Periodo {{ currentPeriod }})
          </h2>
          <v-btn 
            variant="text" 
            size="small" 
            icon="mdi-refresh" 
            @click="fetchUsageData" 
            :loading="isLoadingUsage"
          ></v-btn>
        </div>
      </v-col>

      <!-- Tarjeta 1: Texto Bilingüe -->
      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="2" rounded="lg" class="pa-4 h-100 resource-card border">
          <div class="d-flex justify-space-between align-start mb-2">
            <div>
              <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                Texto Bilingüe
              </div>
              <div class="text-h5 font-weight-bold">
                {{ formatNumber(usage.text_chars_used) }}
              </div>
            </div>
            <v-avatar color="blue-lighten-5" rounded="lg" size="44">
              <v-icon color="blue-darken-2">mdi-translate</v-icon>
            </v-avatar>
          </div>

          <div class="text-caption text-medium-emphasis mb-3">
            Límite: {{ formatNumber(currentPlan.monthly_text_chars) }} caracteres
          </div>

          <!-- Barra de Progreso Lineal -->
          <v-progress-linear
            :model-value="textPercentage"
            :color="getProgressColor(textPercentage)"
            height="10"
            rounded
            class="mb-2"
          ></v-progress-linear>

          <div class="d-flex justify-space-between text-caption font-weight-medium">
            <span>{{ textPercentage.toFixed(1) }}% consumido</span>
            <span :class="textPercentage >= 90 ? 'text-error font-weight-bold' : 'text-medium-emphasis'">
              {{ formatNumber(Math.max(0, currentPlan.monthly_text_chars - usage.text_chars_used)) }} libres
            </span>
          </div>
        </v-card>
      </v-col>

      <!-- Tarjeta 2: Audio / Voz -->
      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="2" rounded="lg" class="pa-4 h-100 resource-card border">
          <div class="d-flex justify-space-between align-start mb-2">
            <div>
              <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                Audio y Transcripción
              </div>
              <div class="text-h5 font-weight-bold">
                {{ usage.audio_minutes_used }} <span class="text-body-2 font-weight-regular">min</span>
              </div>
            </div>
            <v-avatar color="purple-lighten-5" rounded="lg" size="44">
              <v-icon color="purple-darken-2">mdi-microphone</v-icon>
            </v-avatar>
          </div>

          <div class="text-caption text-medium-emphasis mb-3">
            Límite: {{ currentPlan.monthly_audio_minutes }} minutos
          </div>

          <v-progress-linear
            :model-value="audioPercentage"
            :color="getProgressColor(audioPercentage)"
            height="10"
            rounded
            class="mb-2"
          ></v-progress-linear>

          <div class="d-flex justify-space-between text-caption font-weight-medium">
            <span>{{ audioPercentage.toFixed(1) }}% consumido</span>
            <span :class="audioPercentage >= 90 ? 'text-error font-weight-bold' : 'text-medium-emphasis'">
              {{ Math.max(0, currentPlan.monthly_audio_minutes - usage.audio_minutes_used) }} min libres
            </span>
          </div>
        </v-card>
      </v-col>

      <!-- Tarjeta 3: Escaneo OCR -->
      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="2" rounded="lg" class="pa-4 h-100 resource-card border">
          <div class="d-flex justify-space-between align-start mb-2">
            <div>
              <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                Escaneo OCR
              </div>
              <div class="text-h5 font-weight-bold">
                {{ usage.ocr_pages_used }} <span class="text-body-2 font-weight-regular">págs</span>
              </div>
            </div>
            <v-avatar color="teal-lighten-5" rounded="lg" size="44">
              <v-icon color="teal-darken-2">mdi-file-document-outline</v-icon>
            </v-avatar>
          </div>

          <div class="text-caption text-medium-emphasis mb-3">
            Límite: {{ currentPlan.monthly_ocr_pages }} páginas
          </div>

          <v-progress-linear
            :model-value="ocrPercentage"
            :color="getProgressColor(ocrPercentage)"
            height="10"
            rounded
            class="mb-2"
          ></v-progress-linear>

          <div class="d-flex justify-space-between text-caption font-weight-medium">
            <span>{{ ocrPercentage.toFixed(1) }}% consumido</span>
            <span :class="ocrPercentage >= 90 ? 'text-error font-weight-bold' : 'text-medium-emphasis'">
              {{ Math.max(0, currentPlan.monthly_ocr_pages - usage.ocr_pages_used) }} págs libres
            </span>
          </div>
        </v-card>
      </v-col>

      <!-- Tarjeta 4: Almacenamiento -->
      <v-col cols="12" sm="6" lg="3">
        <v-card elevation="2" rounded="lg" class="pa-4 h-100 resource-card border">
          <div class="d-flex justify-space-between align-start mb-2">
            <div>
              <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
                Almacenamiento
              </div>
              <div class="text-h5 font-weight-bold">
                {{ formatStorageMB(usage.storage_bytes_used) }}
              </div>
            </div>
            <v-avatar color="amber-lighten-5" rounded="lg" size="44">
              <v-icon color="amber-darken-3">mdi-cloud-outline</v-icon>
            </v-avatar>
          </div>

          <div class="text-caption text-medium-emphasis mb-3">
            Límite: {{ formatPlanStorage(currentPlan.monthly_storage_mb) }}
          </div>

          <v-progress-linear
            :model-value="storagePercentage"
            :color="getProgressColor(storagePercentage)"
            height="10"
            rounded
            class="mb-2"
          ></v-progress-linear>

          <div class="d-flex justify-space-between text-caption font-weight-medium">
            <span>{{ storagePercentage.toFixed(1) }}% usado</span>
            <span :class="storagePercentage >= 90 ? 'text-error font-weight-bold' : 'text-medium-emphasis'">
              {{ Math.max(0, currentPlan.monthly_storage_mb - Math.ceil(usage.storage_bytes_used / 1048576)) }} MB libres
            </span>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- 3. TABLA DE HISTORIAL DE PAGOS (v-data-table) -->
    <v-row>
      <v-col cols="12">
        <v-card elevation="2" rounded="lg" class="border">
          <v-card-title class="px-5 pt-5 pb-2 d-flex justify-space-between align-center">
            <div class="d-flex align-center">
              <v-icon color="primary" class="mr-2">mdi-history</v-icon>
              <span class="text-h6 font-weight-bold">Historial de Transacciones y Pagos</span>
            </div>
            <v-btn
              variant="text"
              color="primary"
              prepend-icon="mdi-download"
              size="small"
              @click="exportPaymentsCSV"
            >
              Exportar CSV
            </v-btn>
          </v-card-title>

          <v-card-text class="pa-0">
            <!-- Vuetify Data Table -->
            <v-data-table
              :headers="paymentHeaders"
              :items="payments"
              :loading="isLoadingPayments"
              hover
              class="elevation-0"
              items-per-page="5"
            >
              <!-- Slot: Fecha -->
              <template #item.created_at="{ item }">
                <span class="font-weight-medium">{{ formatDate(item.created_at) }}</span>
              </template>

              <!-- Slot: Monto y Moneda -->
              <template #item.amount="{ item }">
                <span class="font-weight-bold text-high-emphasis">
                  {{ formatCurrency(item.amount, item.currency) }}
                </span>
              </template>

              <!-- Slot: ID de Pasarela -->
              <template #item.gateway_payment_id="{ item }">
                <code class="text-caption font-weight-regular bg-grey-lighten-4 px-2 py-1 rounded">
                  {{ item.gateway_payment_id }}
                </code>
              </template>

              <!-- Slot: Método de pago -->
              <template #item.payment_method="{ item }">
                <div class="d-flex align-center ga-1 text-capitalize">
                  <v-icon size="16" color="medium-emphasis">
                    {{ getPaymentMethodIcon(item.payment_method) }}
                  </v-icon>
                  <span>{{ formatPaymentMethod(item.payment_method) }}</span>
                </div>
              </template>

              <!-- Slot: Chip de Estado -->
              <template #item.status="{ item }">
                <v-chip
                  :color="getPaymentStatusColor(item.status)"
                  size="small"
                  variant="tonal"
                  class="font-weight-medium text-capitalize"
                >
                  <v-icon start size="12">
                    {{ item.status === 'succeeded' ? 'mdi-check' : 'mdi-clock-outline' }}
                  </v-icon>
                  {{ item.status === 'succeeded' ? 'Completado' : item.status }}
                </v-chip>
              </template>

              <!-- Slot: Acciones / Comprobante -->
              <template #item.actions="{ item }">
                <v-btn
                  icon="mdi-receipt-text-outline"
                  size="small"
                  variant="text"
                  color="primary"
                  :href="item.receipt_url"
                  target="_blank"
                  title="Ver Recibo"
                ></v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- DIÁLOGO MODAL: CAMBIO / MEJORA DE PLAN -->
    <v-dialog v-model="isUpgradeDialogOpen" max-width="900" scrollable>
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2 d-flex justify-space-between align-center">
          <div>
            <h3 class="text-h5 font-weight-bold">Seleccionar Plan de Suscripción</h3>
            <p class="text-body-2 text-medium-emphasis mb-0">
              Escoge el plan que mejor se adapte al volumen de tu organización.
            </p>
          </div>
          <v-btn icon="mdi-close" variant="text" @click="isUpgradeDialogOpen = false"></v-btn>
        </v-card-title>

        <v-card-text class="pa-6">
          <v-row>
            <v-col
              v-for="plan in availablePlans"
              :key="plan.id"
              cols="12"
              md="4"
            >
              <v-card
                :variant="plan.code === currentPlan.code ? 'tonal' : 'outlined'"
                :color="plan.code === currentPlan.code ? 'primary' : undefined"
                class="pa-4 h-100 d-flex flex-column rounded-lg"
                hover
              >
                <div class="d-flex justify-space-between align-center mb-2">
                  <h4 class="text-h6 font-weight-bold">{{ plan.name }}</h4>
                  <v-chip
                    v-if="plan.code === currentPlan.code"
                    size="x-small"
                    color="primary"
                    variant="flat"
                  >
                    Actual
                  </v-chip>
                </div>

                <div class="mb-4">
                  <span class="text-h4 font-weight-black">\${{ plan.price_monthly }}</span>
                  <span class="text-caption text-medium-emphasis"> / mes</span>
                </div>

                <v-divider class="mb-3"></v-divider>

                <!-- Lista de límites -->
                <div class="text-caption text-medium-emphasis mb-4 flex-grow-1">
                  <div class="d-flex align-center mb-2">
                    <v-icon color="success" size="16" class="mr-2">mdi-check</v-icon>
                    <span>Hasta {{ plan.max_users }} {{ plan.max_users === 1 ? 'Usuario' : 'Usuarios' }}</span>
                  </div>
                  <div class="d-flex align-center mb-2">
                    <v-icon color="success" size="16" class="mr-2">mdi-check</v-icon>
                    <span>{{ formatNumber(plan.monthly_text_chars) }} carácteres</span>
                  </div>
                  <div class="d-flex align-center mb-2">
                    <v-icon color="success" size="16" class="mr-2">mdi-check</v-icon>
                    <span>{{ plan.monthly_audio_minutes }} min de audio</span>
                  </div>
                  <div class="d-flex align-center mb-2">
                    <v-icon color="success" size="16" class="mr-2">mdi-check</v-icon>
                    <span>{{ plan.monthly_ocr_pages }} págs OCR</span>
                  </div>
                  <div class="d-flex align-center">
                    <v-icon color="success" size="16" class="mr-2">mdi-check</v-icon>
                    <span>{{ formatPlanStorage(plan.monthly_storage_mb) }} Almacenamiento</span>
                  </div>
                </div>

                <v-btn
                  block
                  :color="plan.code === currentPlan.code ? 'secondary' : 'primary'"
                  :variant="plan.code === currentPlan.code ? 'outlined' : 'elevated'"
                  @click="selectPlan(plan)"
                  :disabled="plan.code === currentPlan.code"
                >
                  {{ plan.code === currentPlan.code ? 'Plan Vigente' : 'Cambiar a ' + plan.name }}
                </v-btn>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// ------------------------------------------------------------------------
// TIPADOS DE DATOS
// ------------------------------------------------------------------------
interface Plan {
  id: number;
  code: 'unitario' | 'team' | 'empresas';
  name: string;
  max_users: number;
  monthly_messages: number;
  monthly_text_chars: number;
  monthly_audio_minutes: number;
  monthly_ocr_pages: number;
  monthly_storage_mb: number;
  price_monthly: number;
  api_cost_estimate: number;
  suggested_price_range: string;
}

interface UserUsage {
  period: string;
  messages_used?: number;
  text_chars_used: number;
  audio_minutes_used: number;
  ocr_pages_used: number;
  storage_bytes_used: number;
}

interface Subscription {
  id: number;
  status: 'active' | 'pending' | 'expired' | 'cancelled';
  start_date: string;
  end_date: string;
  auto_renew: boolean;
}

interface Payment {
  id: number;
  gateway_payment_id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  payment_method: string;
  receipt_url: string;
  created_at: string;
}

// ------------------------------------------------------------------------
// ESTADO REACTIVO
// ------------------------------------------------------------------------
const isLoadingUsage = ref(false);
const isLoadingPayments = ref(false);
const isRenewing = ref(false);
const isUpgradeDialogOpen = ref(false);

const availablePlans = ref<Plan[]>([
  {
    id: 1,
    code: 'unitario',
    name: 'Unitario',
    max_users: 1,
    monthly_messages: 1500,
    monthly_text_chars: 300000,
    monthly_audio_minutes: 45,
    monthly_ocr_pages: 15,
    monthly_storage_mb: 512,
    price_monthly: 4.99,
    api_cost_estimate: 0.35,
    suggested_price_range: '$3 - $5 USD'
  },
  {
    id: 2,
    code: 'team',
    name: 'Team',
    max_users: 10,
    monthly_messages: 15000,
    monthly_text_chars: 3000000,
    monthly_audio_minutes: 400,
    monthly_ocr_pages: 150,
    monthly_storage_mb: 5120,
    price_monthly: 24.99,
    api_cost_estimate: 3.25,
    suggested_price_range: '$20 - $30 USD'
  },
  {
    id: 3,
    code: 'empresas',
    name: 'Empresas',
    max_users: 50,
    monthly_messages: 80000,
    monthly_text_chars: 16000000,
    monthly_audio_minutes: 2000,
    monthly_ocr_pages: 800,
    monthly_storage_mb: 25600,
    price_monthly: 119.99,
    api_cost_estimate: 16.50,
    suggested_price_range: '$99 - $149 USD'
  }
]);

const currentPlan = ref<Plan>(availablePlans.value[1]); // Ejemplo: Plan Team

const usage = ref<UserUsage>({
  period: '2026-11',
  messages_used: 9225,
  text_chars_used: 1845000,
  audio_minutes_used: 240,
  ocr_pages_used: 82,
  storage_bytes_used: 2831155200 // ~2.7 GB
});

const subscription = ref<Subscription>({
  id: 42,
  status: 'active',
  start_date: '2026-11-01T00:00:00Z',
  end_date: '2026-12-01T23:59:59Z',
  auto_renew: true
});

const payments = ref<Payment[]>([
  {
    id: 101,
    gateway_payment_id: 'ch_3N8e19LkXzP991001',
    amount: 49.99,
    currency: 'USD',
    status: 'succeeded',
    payment_method: 'credit_card',
    receipt_url: '#',
    created_at: '2026-11-01T08:32:00Z'
  },
  {
    id: 92,
    gateway_payment_id: 'ch_3M4a88LkXzP880921',
    amount: 49.99,
    currency: 'USD',
    status: 'succeeded',
    payment_method: 'credit_card',
    receipt_url: '#',
    created_at: '2026-10-01T08:30:15Z'
  },
  {
    id: 79,
    gateway_payment_id: 'ch_3L1z77LkXzP770782',
    amount: 9.99,
    currency: 'USD',
    status: 'succeeded',
    payment_method: 'credit_card',
    receipt_url: '#',
    created_at: '2026-09-01T14:10:00Z'
  }
]);

// ------------------------------------------------------------------------
// CABECERAS PARA V-DATA-TABLE
// ------------------------------------------------------------------------
const paymentHeaders = [
  { title: 'Fecha', key: 'created_at', align: 'start' as const },
  { title: 'ID Transacción', key: 'gateway_payment_id', align: 'start' as const },
  { title: 'Monto', key: 'amount', align: 'end' as const },
  { title: 'Método', key: 'payment_method', align: 'center' as const },
  { title: 'Estado', key: 'status', align: 'center' as const },
  { title: 'Recibo', key: 'actions', align: 'end' as const, sortable: false }
];

// ------------------------------------------------------------------------
// COMPUTED PROPERTIES
// ------------------------------------------------------------------------
const currentPeriod = computed(() => usage.value.period);

const isSubscriptionActive = computed(() => {
  if (subscription.value.status !== 'active') return false;
  return new Date(subscription.value.end_date) > new Date();
});

const subscriptionStatusColor = computed(() => {
  return isSubscriptionActive.value ? 'success' : 'error';
});

const subscriptionStatusIcon = computed(() => {
  return isSubscriptionActive.value ? 'mdi-check-decagram' : 'mdi-alert-circle';
});

const daysRemaining = computed(() => {
  const diffTime = new Date(subscription.value.end_date).getTime() - new Date().getTime();
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
});

// Porcentajes de consumo
const textPercentage = computed(() => {
  return Math.min(100, (usage.value.text_chars_used / currentPlan.value.monthly_text_chars) * 100);
});

const audioPercentage = computed(() => {
  return Math.min(100, (usage.value.audio_minutes_used / currentPlan.value.monthly_audio_minutes) * 100);
});

const ocrPercentage = computed(() => {
  return Math.min(100, (usage.value.ocr_pages_used / currentPlan.value.monthly_ocr_pages) * 100);
});

const storagePercentage = computed(() => {
  const usedMB = usage.value.storage_bytes_used / 1048576;
  return Math.min(100, (usedMB / currentPlan.value.monthly_storage_mb) * 100);
});

// Color dinámico de la barra según %
const getProgressColor = (percentage: number): string => {
  if (percentage >= 90) return 'error';
  if (percentage >= 70) return 'warning';
  return 'primary';
};

// ------------------------------------------------------------------------
// FORMATEADORES
// ------------------------------------------------------------------------
const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('es-ES').format(num);
};

const formatCurrency = (val: number, cur = 'USD'): string => {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: cur }).format(val);
};

const formatDate = (isoStr: string): string => {
  return new Date(isoStr).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const formatStorageMB = (bytes: number): string => {
  const mb = bytes / 1048576;
  if (mb >= 1024) {
    return \`\${(mb / 1024).toFixed(1)} GB\`;
  }
  return \`\${Math.round(mb)} MB\`;
};

const formatPlanStorage = (mb: number): string => {
  return mb >= 1024 ? \`\${mb / 1024} GB\` : \`\${mb} MB\`;
};

const getPaymentStatusColor = (status: string): string => {
  switch (status) {
    case 'succeeded': return 'success';
    case 'pending': return 'warning';
    case 'failed': return 'error';
    default: return 'grey';
  }
};

const getPaymentMethodIcon = (method: string): string => {
  if (method === 'credit_card') return 'mdi-credit-card';
  if (method === 'paypal') return 'mdi-paypal';
  return 'mdi-bank';
};

const formatPaymentMethod = (method: string): string => {
  if (method === 'credit_card') return 'Tarjeta Crédito';
  if (method === 'paypal') return 'PayPal';
  return 'Transferencia';
};

// ------------------------------------------------------------------------
// MÉTODOS Y ACCIONES
// ------------------------------------------------------------------------
const fetchUsageData = async () => {
  isLoadingUsage.value = true;
  try {
    // Ejemplo de llamada HTTP a /api/billing/usage
    await new Promise(r => setTimeout(r, 600));
  } finally {
    isLoadingUsage.value = false;
  }
};

const openUpgradeDialog = () => {
  isUpgradeDialogOpen.value = true;
};

const selectPlan = async (plan: Plan) => {
  currentPlan.value = plan;
  isUpgradeDialogOpen.value = false;
};

const renewSubscription = async () => {
  isRenewing.value = true;
  try {
    // Llama a tu endpoint de checkout o webhook
    await new Promise(r => setTimeout(r, 800));
    subscription.value.status = 'active';
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    subscription.value.end_date = nextDate.toISOString();
  } finally {
    isRenewing.value = false;
  }
};

const exportPaymentsCSV = () => {
  console.log('Exportando pagos en CSV...');
};

onMounted(() => {
  fetchUsageData();
});
</script>

<style scoped>
.billing-dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.resource-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.resource-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08) !important;
}

.subscription-banner {
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.03) 0%, rgba(var(--v-theme-surface), 1) 100%);
}
</style>
`;

export const VUE_ADMIN_CODE = `<!-- 
  ========================================================================
  AdminPlansDashboard.vue (Lado del Administrador / SuperAdmin)
  Dashboard de Gestión de Planes, Asignación de Cuotas y Filtros por Plan
  Framework: Vue.js 3 (Composition API <script setup lang="ts">)
  Librería de Componentes: Vuetify 3
  Capacidades:
   1. Crear y editar planes (límites mensuales de texto, audio, OCR, storage).
   2. Ver métricas globales (MRR, consumo acumulado de recursos).
   3. Filtrar usuarios por plan (con contador por plan) y reasignar planes.
  ========================================================================
-->
<template>
  <v-container class="admin-dashboard py-6 px-4" fluid>
    <!-- Encabezado del Administrador -->
    <v-row class="mb-4 align-center">
      <v-col cols="12" md="8">
        <div class="d-flex align-center">
          <v-icon color="amber-darken-2" size="40" class="mr-3">mdi-shield-crown</v-icon>
          <div>
            <div class="d-flex align-center ga-2">
              <h1 class="text-h4 font-weight-bold">Panel Administrador</h1>
              <v-chip color="amber-darken-3" size="small" variant="flat" class="font-weight-bold">
                SUPERADMIN
              </v-chip>
            </div>
            <p class="text-subtitle-1 text-medium-emphasis mb-0">
              Creación de planes, asignación de cuotas de recursos y supervisión de clientes.
            </p>
          </div>
        </div>
      </v-col>

      <v-col cols="12" md="4" class="text-md-right">
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          size="large"
          variant="elevated"
          @click="openCreatePlanDialog"
        >
          Crear Nuevo Plan
        </v-btn>
      </v-col>
    </v-row>

    <!-- 1. RESUMEN GLOBAL DE CONSUMO DE RECURSOS (MÉTRICAS PLATAFORMA) -->
    <v-row class="mb-6">
      <!-- Total Clientes -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">Clientes</div>
          <div class="text-h4 font-weight-black text-primary my-1">{{ totalUsersCount }}</div>
          <div class="text-caption text-success font-weight-medium">{{ activeUsersCount }} activos</div>
        </v-card>
      </v-col>

      <!-- MRR Total -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">MRR Total</div>
          <div class="text-h4 font-weight-black text-success my-1">\${{ totalMRR.toFixed(2) }}</div>
          <div class="text-caption text-medium-emphasis">Mensual recurrente</div>
        </v-card>
      </v-col>

      <!-- Texto Bilingüe Total -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">Texto Total</div>
          <div class="text-h4 font-weight-black text-indigo my-1">{{ (totalTextUsed / 1000000).toFixed(2) }}M</div>
          <div class="text-caption text-medium-emphasis">{{ formatNumber(totalTextUsed) }} chars</div>
        </v-card>
      </v-col>

      <!-- Audio Total -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">Audio Total</div>
          <div class="text-h4 font-weight-black text-purple my-1">{{ totalAudioMinutes }}m</div>
          <div class="text-caption text-medium-emphasis">{{ (totalAudioMinutes / 60).toFixed(1) }} horas</div>
        </v-card>
      </v-col>

      <!-- OCR Páginas Total -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">OCR Total</div>
          <div class="text-h4 font-weight-black text-teal my-1">{{ formatNumber(totalOcrPages) }}</div>
          <div class="text-caption text-medium-emphasis">Páginas escaneadas</div>
        </v-card>
      </v-col>

      <!-- Almacenamiento Total -->
      <v-col cols="6" sm="4" md="2">
        <v-card elevation="2" rounded="lg" class="pa-4 text-center border">
          <div class="text-caption text-medium-emphasis text-uppercase font-weight-bold">Storage Total</div>
          <div class="text-h4 font-weight-black text-amber-darken-2 my-1">{{ (totalStorageMB / 1024).toFixed(1) }}G</div>
          <div class="text-caption text-medium-emphasis">{{ totalStorageMB }} MB en cloud</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- 2. CATÁLOGO DE PLANES Y ASIGNACIÓN DE RECURSOS -->
    <v-row class="mb-6">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between mb-3">
          <h2 class="text-h6 font-weight-bold d-flex align-center">
            <v-icon color="primary" class="mr-2">mdi-tune</v-icon>
            Planes Disponibles y Asignación de Recursos
          </h2>
        </div>
      </v-col>

      <v-col
        v-for="plan in plans"
        :key="plan.id"
        cols="12"
        md="4"
      >
        <v-card elevation="2" rounded="lg" class="pa-4 border h-100 d-flex flex-column">
          <div class="d-flex justify-space-between align-center mb-2">
            <div>
              <h3 class="text-h6 font-weight-bold">{{ plan.name }}</h3>
              <code class="text-caption bg-grey-lighten-4 px-2 py-0.5 rounded">{{ plan.code }}</code>
            </div>
            <v-chip color="primary" variant="tonal" size="small">
              {{ getUserCountForPlan(plan.id) }} Clientes
            </v-chip>
          </div>

          <div class="mb-3">
            <span class="text-h4 font-weight-black">\${{ plan.price_monthly }}</span>
            <span class="text-caption text-medium-emphasis"> / mes</span>
          </div>

          <v-divider class="mb-3"></v-divider>

          <!-- Límites asignados por el Admin -->
          <div class="text-body-2 mb-4 flex-grow-1">
            <div class="d-flex justify-space-between py-1">
              <span class="text-medium-emphasis">Máx. Usuarios:</span>
              <strong>{{ plan.max_users }}</strong>
            </div>
            <div class="d-flex justify-space-between py-1">
              <span class="text-medium-emphasis">Texto Bilingüe:</span>
              <strong>{{ formatNumber(plan.monthly_text_chars) }} carácteres</strong>
            </div>
            <div class="d-flex justify-space-between py-1">
              <span class="text-medium-emphasis">Audio / Voz:</span>
              <strong>{{ plan.monthly_audio_minutes }} min</strong>
            </div>
            <div class="d-flex justify-space-between py-1">
              <span class="text-medium-emphasis">Escaneo OCR:</span>
              <strong>{{ plan.monthly_ocr_pages }} páginas</strong>
            </div>
            <div class="d-flex justify-space-between py-1">
              <span class="text-medium-emphasis">Almacenamiento:</span>
              <strong>{{ plan.monthly_storage_mb >= 1024 ? (plan.monthly_storage_mb / 1024) + ' GB' : plan.monthly_storage_mb + ' MB' }}</strong>
            </div>
          </div>

          <v-btn
            variant="outlined"
            color="primary"
            prepend-icon="mdi-pencil-outline"
            block
            @click="openEditPlanDialog(plan)"
          >
            Modificar Límites de Recursos
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <!-- 3. TABLA DE USUARIOS CON FILTRO POR PLAN (V-DATA-TABLE) -->
    <v-row>
      <v-col cols="12">
        <v-card elevation="2" rounded="lg" class="border">
          <v-card-title class="px-5 pt-5 pb-3">
            <div class="d-flex flex-wrap justify-space-between align-center ga-3">
              <div>
                <h3 class="text-h6 font-weight-bold d-flex align-center">
                  <v-icon color="primary" class="mr-2">mdi-account-multiple</v-icon>
                  Supervisión de Clientes y Consumo Individual
                </h3>
                <div class="text-caption text-medium-emphasis">
                  Filtra por plan para ver cuántos usuarios lo integran y su tasa de uso.
                </div>
              </div>

              <!-- Buscador -->
              <v-text-field
                v-model="searchQuery"
                density="compact"
                variant="outlined"
                label="Buscar cliente..."
                prepend-inner-icon="mdi-magnify"
                hide-details
                style="max-width: 260px;"
              ></v-text-field>
            </div>

            <!-- Chips de Filtro por Plan con conteo dinámico -->
            <div class="d-flex flex-wrap align-center ga-2 mt-4">
              <span class="text-caption font-weight-bold text-medium-emphasis mr-2">
                Filtrar por Plan:
              </span>

              <v-chip
                :variant="selectedPlanCode === 'all' ? 'flat' : 'outlined'"
                :color="selectedPlanCode === 'all' ? 'primary' : undefined"
                size="small"
                @click="selectedPlanCode = 'all'"
                class="cursor-pointer"
              >
                Todos ({{ users.length }})
              </v-chip>

              <v-chip
                v-for="p in plans"
                :key="p.id"
                :variant="selectedPlanCode === p.code ? 'flat' : 'outlined'"
                :color="selectedPlanCode === p.code ? 'primary' : undefined"
                size="small"
                @click="selectedPlanCode = p.code"
                class="cursor-pointer"
              >
                {{ p.name }} ({{ getUserCountForPlan(p.id) }})
              </v-chip>
            </div>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-0">
            <v-data-table
              :headers="userHeaders"
              :items="filteredUsers"
              hover
              class="elevation-0"
              items-per-page="10"
            >
              <!-- Slot: Usuario & Empresa -->
              <template #item.name="{ item }">
                <div>
                  <div class="font-weight-bold">{{ item.name }}</div>
                  <div class="text-caption text-medium-emphasis">{{ item.company_name }} · {{ item.email }}</div>
                </div>
              </template>

              <!-- Slot: Plan Asignado -->
              <template #item.plan_id="{ item }">
                <v-chip size="small" color="primary" variant="tonal">
                  {{ getPlanName(item.plan_id) }}
                </v-chip>
              </template>

              <!-- Slot: Barra de Texto -->
              <template #item.text_usage="{ item }">
                <div style="min-width: 140px;">
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>{{ formatNumber(item.usage?.text_chars_used || 0) }}</span>
                    <span class="text-medium-emphasis">({{ getTextPct(item).toFixed(0) }}%)</span>
                  </div>
                  <v-progress-linear
                    :model-value="getTextPct(item)"
                    :color="getTextPct(item) >= 90 ? 'error' : 'primary'"
                    height="6"
                    rounded
                  ></v-progress-linear>
                </div>
              </template>

              <!-- Slot: Audio -->
              <template #item.audio_usage="{ item }">
                <div style="min-width: 120px;">
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>{{ item.usage?.audio_minutes_used || 0 }} min</span>
                    <span class="text-medium-emphasis">({{ getAudioPct(item).toFixed(0) }}%)</span>
                  </div>
                  <v-progress-linear
                    :model-value="getAudioPct(item)"
                    :color="getAudioPct(item) >= 90 ? 'error' : 'purple'"
                    height="6"
                    rounded
                  ></v-progress-linear>
                </div>
              </template>

              <!-- Slot: OCR -->
              <template #item.ocr_usage="{ item }">
                <div style="min-width: 100px;">
                  <div class="d-flex justify-space-between text-caption mb-1">
                    <span>{{ item.usage?.ocr_pages_used || 0 }} pág</span>
                    <span class="text-medium-emphasis">({{ getOcrPct(item).toFixed(0) }}%)</span>
                  </div>
                  <v-progress-linear
                    :model-value="getOcrPct(item)"
                    :color="getOcrPct(item) >= 90 ? 'error' : 'teal'"
                    height="6"
                    rounded
                  ></v-progress-linear>
                </div>
              </template>

              <!-- Slot: Estado -->
              <template #item.status="{ item }">
                <v-chip
                  :color="item.status === 'active' ? 'success' : 'error'"
                  size="small"
                  variant="flat"
                >
                  {{ item.status === 'active' ? 'Activo' : 'Vencido' }}
                </v-chip>
              </template>

              <!-- Slot: Acciones -->
              <template #item.actions="{ item }">
                <v-btn
                  size="small"
                  variant="outlined"
                  color="primary"
                  prepend-icon="mdi-swap-horizontal"
                  @click="openReassignDialog(item)"
                >
                  Reasignar
                </v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- DIÁLOGO: CREAR O MODIFICAR PLAN -->
    <v-dialog v-model="isPlanDialogOpen" max-width="650">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-2 d-flex justify-space-between align-center">
          <div class="text-h6 font-weight-bold">
            {{ isEditing ? 'Modificar Límites de Recursos' : 'Crear Nuevo Plan' }}
          </div>
          <v-btn icon="mdi-close" variant="text" @click="isPlanDialogOpen = false"></v-btn>
        </v-card-title>

        <v-card-text class="pa-5">
          <v-form @submit.prevent="savePlan">
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="planForm.name"
                  label="Nombre del Plan"
                  variant="outlined"
                  density="compact"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="planForm.code"
                  label="Código Único (Slug)"
                  variant="outlined"
                  density="compact"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.price_monthly"
                  label="Precio Mensual ($ USD)"
                  type="number"
                  step="0.01"
                  variant="outlined"
                  density="compact"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.max_users"
                  label="Máx. Usuarios Permitidos"
                  type="number"
                  variant="outlined"
                  density="compact"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12">
                <div class="text-caption font-weight-bold my-2 text-primary">
                  Límites Mensuales de Recursos Asignados:
                </div>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.monthly_text_chars"
                  label="Límite Texto Bilingüe (Chars)"
                  type="number"
                  step="10000"
                  variant="outlined"
                  density="compact"
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.monthly_audio_minutes"
                  label="Límite Audio / Voz (Minutos)"
                  type="number"
                  variant="outlined"
                  density="compact"
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.monthly_ocr_pages"
                  label="Límite Páginas OCR"
                  type="number"
                  variant="outlined"
                  density="compact"
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  v-model.number="planForm.monthly_storage_mb"
                  label="Almacenamiento (MB)"
                  type="number"
                  step="512"
                  variant="outlined"
                  density="compact"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-card-actions class="pa-5 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="isPlanDialogOpen = false">Cancelar</v-btn>
          <v-btn color="primary" variant="elevated" @click="savePlan">
            {{ isEditing ? 'Guardar Cambios' : 'Crear Plan' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// Tipos
interface Plan {
  id: number;
  code: string;
  name: string;
  max_users: number;
  monthly_messages: number;
  monthly_text_chars: number;
  monthly_audio_minutes: number;
  monthly_ocr_pages: number;
  monthly_storage_mb: number;
  price_monthly: number;
  api_cost_estimate: number;
  suggested_price_range: string;
}

interface UserAccount {
  id: number;
  name: string;
  email: string;
  company_name: string;
  plan_id: number;
  status: 'active' | 'expired';
  usage?: {
    messages_used?: number;
    text_chars_used: number;
    audio_minutes_used: number;
    ocr_pages_used: number;
    storage_bytes_used: number;
  };
}

// Estado
const plans = ref<Plan[]>([
  { id: 1, code: 'unitario', name: 'Unitario', max_users: 1, monthly_messages: 1500, monthly_text_chars: 300000, monthly_audio_minutes: 45, monthly_ocr_pages: 15, monthly_storage_mb: 512, price_monthly: 4.99, api_cost_estimate: 0.35, suggested_price_range: '$3 - $5 USD' },
  { id: 2, code: 'team', name: 'Team', max_users: 10, monthly_messages: 15000, monthly_text_chars: 3000000, monthly_audio_minutes: 400, monthly_ocr_pages: 150, monthly_storage_mb: 5120, price_monthly: 24.99, api_cost_estimate: 3.25, suggested_price_range: '$20 - $30 USD' },
  { id: 3, code: 'empresas', name: 'Empresas', max_users: 50, monthly_messages: 80000, monthly_text_chars: 16000000, monthly_audio_minutes: 2000, monthly_ocr_pages: 800, monthly_storage_mb: 25600, price_monthly: 119.99, api_cost_estimate: 16.50, suggested_price_range: '$99 - $149 USD' }
]);

const users = ref<UserAccount[]>([
  { id: 1, name: 'Lucas Rossi', email: 'lucas@techdev.io', company_name: 'TechDev Agency', plan_id: 2, status: 'active', usage: { messages_used: 9225, text_chars_used: 1845000, audio_minutes_used: 240, ocr_pages_used: 82, storage_bytes_used: 2831155200 } },
  { id: 2, name: 'Carolina Valenzuela', email: 'caro@legallex.cl', company_name: 'Lex & Lex Abogados', plan_id: 3, status: 'active', usage: { messages_used: 58400, text_chars_used: 11680000, audio_minutes_used: 1420, ocr_pages_used: 560, storage_bytes_used: 18900000000 } },
  { id: 3, name: 'Martín Méndez', email: 'martin@freelance.me', company_name: 'Consultoría Independiente', plan_id: 1, status: 'active', usage: { messages_used: 980, text_chars_used: 196000, audio_minutes_used: 32, ocr_pages_used: 11, storage_bytes_used: 380000000 } }
]);

const selectedPlanCode = ref<string>('all');
const searchQuery = ref<string>('');
const isPlanDialogOpen = ref(false);
const isEditing = ref(false);

const planForm = ref<Partial<Plan>>({
  name: '',
  code: '',
  max_users: 1,
  monthly_text_chars: 500000,
  monthly_audio_minutes: 100,
  monthly_ocr_pages: 80,
  monthly_storage_mb: 1024,
  price_monthly: 19.99
});

// Headers
const userHeaders = [
  { title: 'Cliente / Organización', key: 'name' },
  { title: 'Plan', key: 'plan_id' },
  { title: 'Texto Bilingüe', key: 'text_usage' },
  { title: 'Audio / Voz', key: 'audio_usage' },
  { title: 'OCR', key: 'ocr_usage' },
  { title: 'Estado', key: 'status' },
  { title: 'Acción', key: 'actions', sortable: false }
];

// Computed
const totalUsersCount = computed(() => users.value.length);
const activeUsersCount = computed(() => users.value.filter(u => u.status === 'active').length);

const totalMRR = computed(() => {
  return users.value.reduce((acc, u) => {
    if (u.status !== 'active') return acc;
    const plan = plans.value.find(p => p.id === u.plan_id);
    return acc + (plan?.price_monthly || 0);
  }, 0);
});

const totalTextUsed = computed(() => users.value.reduce((acc, u) => acc + (u.usage?.text_chars_used || 0), 0));
const totalAudioMinutes = computed(() => users.value.reduce((acc, u) => acc + (u.usage?.audio_minutes_used || 0), 0));
const totalOcrPages = computed(() => users.value.reduce((acc, u) => acc + (u.usage?.ocr_pages_used || 0), 0));
const totalStorageMB = computed(() => Math.ceil(users.value.reduce((acc, u) => acc + (u.usage?.storage_bytes_used || 0), 0) / 1048576));

const filteredUsers = computed(() => {
  return users.value.filter(u => {
    if (selectedPlanCode.value !== 'all') {
      const p = plans.value.find(x => x.id === u.plan_id);
      if (!p || p.code !== selectedPlanCode.value) return false;
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.company_name.toLowerCase().includes(q);
    }
    return true;
  });
});

// Helpers
const getUserCountForPlan = (planId: number) => users.value.filter(u => u.plan_id === planId).length;
const getPlanName = (planId: number) => plans.value.find(p => p.id === planId)?.name || 'Desconocido';

const getTextPct = (u: UserAccount) => {
  const p = plans.value.find(x => x.id === u.plan_id);
  if (!p || !u.usage) return 0;
  return Math.min(100, (u.usage.text_chars_used / p.monthly_text_chars) * 100);
};

const getAudioPct = (u: UserAccount) => {
  const p = plans.value.find(x => x.id === u.plan_id);
  if (!p || !u.usage) return 0;
  return Math.min(100, (u.usage.audio_minutes_used / p.monthly_audio_minutes) * 100);
};

const getOcrPct = (u: UserAccount) => {
  const p = plans.value.find(x => x.id === u.plan_id);
  if (!p || !u.usage) return 0;
  return Math.min(100, (u.usage.ocr_pages_used / p.monthly_ocr_pages) * 100);
};

const formatNumber = (n: number) => new Intl.NumberFormat('es-ES').format(n);

const openCreatePlanDialog = () => {
  isEditing.value = false;
  planForm.value = { name: '', code: '', max_users: 1, monthly_text_chars: 500000, monthly_audio_minutes: 100, monthly_ocr_pages: 80, monthly_storage_mb: 1024, price_monthly: 19.99 };
  isPlanDialogOpen.value = true;
};

const openEditPlanDialog = (plan: Plan) => {
  isEditing.value = true;
  planForm.value = { ...plan };
  isPlanDialogOpen.value = true;
};

const savePlan = () => {
  if (isEditing.value && planForm.value.id) {
    const idx = plans.value.findIndex(p => p.id === planForm.value.id);
    if (idx !== -1) plans.value[idx] = planForm.value as Plan;
  } else {
    plans.value.push({ ...planForm.value, id: Date.now() } as Plan);
  }
  isPlanDialogOpen.value = false;
};

const openReassignDialog = (user: UserAccount) => {
  // Acción de reasignación
  console.log('Reasignar usuario', user);
};
</script>

<style scoped>
.admin-dashboard {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
`;

