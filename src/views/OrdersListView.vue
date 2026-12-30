<template>
  <Layout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="break-words text-2xl font-bold text-gray-900 sm:text-3xl">
            Daftar Sales Order
          </h1>
          <p class="text-gray-600 mt-1">Kelola semua sales order Anda</p>
        </div>
        <router-link
          to="/orders/create"
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 sm:w-auto"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Buat Order Baru
        </router-link>
      </div>

      <!-- Filter Ringkas -->
      <div class="min-w-0 rounded-lg bg-white p-3 shadow sm:p-4">
        <div class="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
          <div class="min-w-0">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Dari Tanggal Pengiriman</label
            >
            <input
              v-model="filters.date_from"
              type="date"
              class="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            />
            <p v-if="filters.date_from" class="mt-1 text-xs text-gray-500">
              {{ formatDateInputValue(filters.date_from) }}
            </p>
          </div>
          <div class="min-w-0">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Sampai Tanggal Pengiriman</label
            >
            <input
              v-model="filters.date_to"
              type="date"
              class="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            />
            <p v-if="filters.date_to" class="mt-1 text-xs text-gray-500">
              {{ formatDateInputValue(filters.date_to) }}
            </p>
          </div>
          <div class="flex min-w-0 items-end">
            <button
              @click="loadOrders"
              :disabled="isLoading"
              class="w-full rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:bg-gray-400"
            >
              <span v-if="isLoading">Memuat...</span>
              <span v-else>Muat Daftar Order</span>
            </button>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 mt-3">
          <button
            @click="applyQuickFilter('today')"
            :disabled="isLoading"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
          >
            Hari Ini
          </button>
          <button
            @click="applyQuickFilter('last7days')"
            :disabled="isLoading"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
          >
            7 Hari
          </button>
          <button
            @click="applyQuickFilter('thisMonth')"
            :disabled="isLoading"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
          >
            Bulan Ini
          </button>
          <button
            @click="applyQuickFilter('all')"
            :disabled="isLoading"
            class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
          >
            Semua
          </button>
        </div>
      </div>

      <!-- Data Table -->
      <div class="min-w-0 overflow-hidden rounded-lg bg-white shadow">
        <div
          class="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3"
        >
          <p class="text-sm text-gray-600">
            Total Order:
            <span class="font-semibold text-gray-900">{{ totalOrders }}</span>
          </p>
          <p v-if="lastSourceLabel" class="text-xs text-gray-500">Sumber: {{ lastSourceLabel }}</p>
        </div>
        <div class="space-y-3 p-3 md:hidden">
          <div
            v-if="!isLoading && orders.length === 0"
            class="rounded-lg border border-dashed border-gray-300 px-4 py-10 text-center text-sm text-gray-500"
          >
            Belum ada Sales Order pada rentang tanggal ini.
          </div>
          <article
            v-for="(order, idx) in orders"
            :key="`mobile-${orderKey(order, idx)}`"
            class="min-w-0 rounded-xl border border-gray-200 p-4"
          >
            <div class="flex min-w-0 items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="break-words font-semibold text-gray-900">{{ orderName(order) }}</p>
                <p class="mt-1 text-xs text-gray-500">{{ formatDate(orderDate(order)) }}</p>
              </div>
              <span
                class="shrink-0 rounded-full px-2 py-1 text-xs font-semibold"
                :class="stateBadgeClass(order.state)"
              >
                {{ order.state || '-' }}
              </span>
            </div>
            <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <div class="min-w-0 col-span-2">
                <dt class="text-xs text-gray-500">Customer</dt>
                <dd class="break-words font-medium text-gray-900">{{ orderCustomer(order) }}</dd>
              </div>
              <div class="min-w-0">
                <dt class="text-xs text-gray-500">Toko</dt>
                <dd class="break-words text-gray-700">{{ order.store_name || '-' }}</dd>
              </div>
              <div class="min-w-0">
                <dt class="text-xs text-gray-500">Kendaraan</dt>
                <dd class="break-words text-gray-700">{{ order.vehicle_name || '-' }}</dd>
              </div>
              <div class="min-w-0">
                <dt class="text-xs text-gray-500">Booking Fleet</dt>
                <dd class="break-words text-gray-700">
                  {{ order.fleet_booking_name || '-' }}
                  <span v-if="order.fleet_driver_name" class="block text-xs text-gray-500">
                    Driver: {{ order.fleet_driver_name }}
                  </span>
                </dd>
              </div>
              <div class="min-w-0 text-right">
                <dt class="text-xs text-gray-500">Total</dt>
                <dd class="break-words font-semibold text-blue-700">{{ formatPrice(orderAmount(order)) }}</dd>
              </div>
            </dl>
            <router-link
              v-if="canEditOrder(order)"
              :to="`/orders/${order.sale_order_id || order.order_id || order.id}/edit`"
              class="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Edit Order
            </router-link>
          </article>
        </div>

        <div class="hidden min-w-0 overflow-x-auto md:block">
          <table class="w-full min-w-[64rem] text-sm">
            <thead class="bg-gray-100 border-b border-gray-300">
              <tr>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">No SO</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">Tanggal</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">Customer</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">Toko</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">Kendaraan</th>
                <th class="px-4 py-3 text-left font-semibold text-gray-700">Booking Fleet</th>
                <th class="px-4 py-3 text-right font-semibold text-gray-700">Total</th>
                <th class="px-4 py-3 text-center font-semibold text-gray-700">Status</th>
                <th class="px-4 py-3 text-center font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-if="!isLoading && orders.length === 0">
                <td colspan="9" class="px-4 py-10 text-center text-gray-500">
                  Belum ada Sales Order pada rentang tanggal ini.
                </td>
              </tr>
              <tr
                v-for="(order, idx) in orders"
                :key="orderKey(order, idx)"
                class="hover:bg-blue-50"
              >
                <td class="px-4 py-3 font-medium text-gray-900">{{ orderName(order) }}</td>
                <td class="px-4 py-3 text-gray-700">{{ formatDate(orderDate(order)) }}</td>
                <td class="px-4 py-3 text-gray-700">{{ orderCustomer(order) }}</td>
                <td class="px-4 py-3 text-gray-700">{{ order.store_name || '-' }}</td>
                <td class="px-4 py-3 text-gray-700">{{ order.vehicle_name || '-' }}</td>
                <td class="px-4 py-3 text-gray-700">
                  <div>{{ order.fleet_booking_name || '-' }}</div>
                  <div v-if="order.fleet_driver_name" class="text-xs text-gray-500">
                    Driver: {{ order.fleet_driver_name }}
                  </div>
                </td>
                <td class="px-4 py-3 text-right font-semibold text-gray-900">
                  {{ formatPrice(orderAmount(order)) }}
                </td>
                <td class="px-4 py-3 text-center">
                  <span
                    class="inline-flex px-2 py-1 rounded-full text-xs font-semibold"
                    :class="stateBadgeClass(order.state)"
                  >
                    {{ order.state || '-' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center">
                  <router-link
                    v-if="canEditOrder(order)"
                    :to="`/orders/${order.sale_order_id || order.order_id || order.id}/edit`"
                    class="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition"
                  >
                    ✎ Edit
                  </router-link>
                  <span v-else class="text-xs text-gray-400">-</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="flex flex-col gap-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between"
      >
        <span>
          Terakhir sinkron:
          {{ lastSyncedAt ? formatSyncTime(lastSyncedAt) : '-' }}
        </span>
        <button
          type="button"
          @click="refreshNow"
          :disabled="isLoading"
          class="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
        >
          Refresh Sekarang
        </button>
      </div>

      <div v-if="loadError" class="rounded-lg border border-red-200 bg-red-50 p-3 sm:p-4">
        <p class="text-sm text-red-700">
          {{ loadError }}
        </p>
      </div>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import Layout from '@/components/Layout.vue'
import orderService from '@/services/orderService'
import productService from '@/services/productService'
import { notifyWarning } from '@/utils/notify'
import type { SalesOrderListItem } from '@/types'

type SuccessListResponse = {
  status: 'success'
  data?: { items?: SalesOrderListItem[]; count?: number }
}

const isLoading = ref(false)
const orders = ref<SalesOrderListItem[]>([])
const totalOrders = ref(0)
const loadError = ref('')
const lastSourceLabel = ref('')
const lastSyncedAt = ref<Date | null>(null)
const AUTO_REFRESH_COOLDOWN_MS = 10_000
let lastAutoRefreshAt = 0

const filters = reactive({
  date_from: getFirstDayOfMonthString(new Date()),
  date_to: getDateString(new Date()),
})

onMounted(async () => {
  window.addEventListener('focus', handleWindowFocus)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  await loadOrders()
})

onUnmounted(() => {
  window.removeEventListener('focus', handleWindowFocus)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

async function loadOrders() {
  if (isLoading.value) {
    return
  }

  isLoading.value = true
  loadError.value = ''

  const params = {
    date_from: filters.date_from || undefined,
    date_to: filters.date_to || undefined,
    frontend_only: true,
    unpaid_only: true,
    include_lines: false,
    include_accounting: true,
    limit: 100,
    offset: 0,
  }

  try {
    const [minimarketRes, susuOlahanRes, genericRes] = await Promise.all([
      orderService.getMinimarketOrders(params),
      orderService.getSusuOlahanOrders(params),
      orderService.getOrders(params),
    ])

    const successfulSources = [
      { label: 'MINIMARKET', response: minimarketRes },
      { label: 'SUSU OLAHAN', response: susuOlahanRes },
      { label: 'GENERIC', response: genericRes },
    ].filter(isSuccessSource)

    if (successfulSources.length) {
      const mergedOrders = mergeOrderLists(
        successfulSources.flatMap((source) => responseItems(source.response)),
      )
      applyOrders(mergedOrders, mergedOrders.length, sourceSummary(successfulSources))
      lastSyncedAt.value = new Date()
      return
    }

    orders.value = []
    totalOrders.value = 0
    lastSourceLabel.value = '-'
    loadError.value =
      susuOlahanRes?.message ||
      minimarketRes?.message ||
      genericRes?.message ||
      'Tidak dapat memuat daftar Sales Order. Coba refresh atau login ulang.'
  } catch (error) {
    console.error('Failed to load sales orders:', error)
    orders.value = []
    totalOrders.value = 0
    lastSourceLabel.value = '-'
    loadError.value = 'Terjadi kesalahan saat memuat daftar Sales Order.'
  } finally {
    isLoading.value = false
  }
}

async function refreshNow() {
  await loadOrders()
}

function handleWindowFocus() {
  void triggerAutoRefreshIfDue()
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    void triggerAutoRefreshIfDue()
  }
}

async function triggerAutoRefreshIfDue() {
  const now = Date.now()
  if (now - lastAutoRefreshAt < AUTO_REFRESH_COOLDOWN_MS) {
    return
  }

  lastAutoRefreshAt = now
  await loadOrders()
}

function formatSyncTime(value: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(value)
}

function isSuccessListResponse(response: unknown): response is {
  status: 'success'
  data?: { items?: SalesOrderListItem[]; count?: number }
} {
  return Boolean(
    response &&
    typeof response === 'object' &&
    'status' in response &&
    (response as any).status === 'success',
  )
}

function isSuccessSource(source: {
  label: string
  response: unknown
}): source is { label: string; response: SuccessListResponse } {
  return isSuccessListResponse(source.response)
}

function responseItems(response: SuccessListResponse): SalesOrderListItem[] {
  return response.data?.items || []
}

function mergeOrderLists(items: SalesOrderListItem[]): SalesOrderListItem[] {
  const byIdentity = new Map<string, SalesOrderListItem>()

  for (const item of items) {
    const key = orderIdentityKey(item, byIdentity.size)
    const existing = byIdentity.get(key)
    if (!existing) {
      byIdentity.set(key, item)
      continue
    }

    byIdentity.set(key, pickFresherOrder(existing, item))
  }

  const merged = Array.from(byIdentity.values())

  return merged.sort((a, b) => {
    const aTime = parseBackendDate(orderDate(a))?.getTime() ?? 0
    const bTime = parseBackendDate(orderDate(b))?.getTime() ?? 0
    return bTime - aTime
  })
}

function pickFresherOrder(
  current: SalesOrderListItem,
  candidate: SalesOrderListItem,
): SalesOrderListItem {
  const currentTime = getOrderLastChangeTime(current)
  const candidateTime = getOrderLastChangeTime(candidate)

  if (candidateTime > currentTime) {
    return candidate
  }
  if (candidateTime < currentTime) {
    return current
  }

  // If timestamps are equal/unavailable, keep the row with richer non-empty fields.
  return orderDataScore(candidate) > orderDataScore(current) ? candidate : current
}

function getOrderLastChangeTime(order: SalesOrderListItem): number {
  const candidates = [
    order.write_date,
    order.update_date,
    order.commitment_date,
    order.date_order,
    order.create_date,
  ]

  for (const value of candidates) {
    if (!value) continue
    const parsed = parseBackendDate(value)
    if (parsed) return parsed.getTime()
  }

  return 0
}

function orderDataScore(order: SalesOrderListItem): number {
  const weightedFields = [
    order.state,
    order.amount_total ?? order.total_amount,
    order.store_name,
    order.vehicle_name,
    order.fleet_booking_name,
    order.fleet_driver_name,
    order.partner_name ?? order.customer_name,
  ]

  return weightedFields.reduce<number>((score, value) => {
    if (value == null) return score
    if (typeof value === 'string') {
      return value.trim() ? score + 1 : score
    }
    return score + 1
  }, 0)
}

function sourceSummary(sources: Array<{ label: string; response: SuccessListResponse }>): string {
  return sources
    .map((source) => `${source.label} (${responseItems(source.response).length})`)
    .join(', ')
}

function orderIdentityKey(order: SalesOrderListItem, index: number): string {
  return String(
    order.order_id ||
      order.sale_order_id ||
      order.id ||
      order.order_number ||
      order.sale_order_name ||
      order.name ||
      `row-${index}`,
  )
}

function applyOrders(items: SalesOrderListItem[], count: number | undefined, source: string) {
  orders.value = items
  totalOrders.value = count ?? items.length
  lastSourceLabel.value = source

  if (!items.length) {
    notifyWarning(
      'Daftar order kosong',
      'Tidak ada Sales Order pada filter saat ini. Coba ubah rentang tanggal.',
    )
  }
}

function orderKey(order: SalesOrderListItem, index: number): string {
  return String(order.order_id || order.sale_order_id || order.id || `${orderName(order)}-${index}`)
}

function orderName(order: SalesOrderListItem): string {
  return order.order_number || order.sale_order_name || order.name || '-'
}

function orderDate(order: SalesOrderListItem): string {
  return order.date_order || order.create_date || order.commitment_date || ''
}

function orderCustomer(order: SalesOrderListItem): string {
  return order.partner_name || order.customer_name || '-'
}

function orderAmount(order: SalesOrderListItem): number {
  return order.amount_total || order.total_amount || 0
}

function getDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getFirstDayOfMonthString(date: Date): string {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  return getDateString(firstDay)
}

async function applyQuickFilter(filter: 'today' | 'last7days' | 'thisMonth' | 'all') {
  const now = new Date()

  if (filter === 'today') {
    const today = getDateString(now)
    filters.date_from = today
    filters.date_to = today
  } else if (filter === 'last7days') {
    const last7 = new Date(now)
    last7.setDate(now.getDate() - 6)
    filters.date_from = getDateString(last7)
    filters.date_to = getDateString(now)
  } else if (filter === 'thisMonth') {
    filters.date_from = getFirstDayOfMonthString(now)
    filters.date_to = getDateString(now)
  } else {
    filters.date_from = ''
    filters.date_to = ''
  }

  await loadOrders()
}

function formatDate(dateString: string | undefined): string {
  if (!dateString) return '-'
  const parsedDate = parseBackendDate(dateString)
  if (!parsedDate) return dateString

  return parsedDate.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatDateInputValue(value: string): string {
  const [year, month, day] = value.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}

function parseBackendDate(value: string): Date | null {
  const normalized = value.trim().replace(' ', 'T')
  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }
  return parsed
}

function formatPrice(price: number): string {
  return productService.formatPrice(price)
}

function stateBadgeClass(state?: string): string {
  const key = (state || '').toLowerCase()
  if (['sale', 'done', 'confirmed'].includes(key)) {
    return 'bg-green-100 text-green-700'
  }
  if (['cancel', 'cancelled'].includes(key)) {
    return 'bg-red-100 text-red-700'
  }
  if (['draft', 'sent'].includes(key)) {
    return 'bg-yellow-100 text-yellow-700'
  }
  return 'bg-gray-100 text-gray-700'
}

function canEditOrder(order: SalesOrderListItem): boolean {
  const state = (order.state || '').toLowerCase()
  return state === 'draft' || state === 'sent'
}
</script>
