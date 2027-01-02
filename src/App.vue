<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Toast from '@/components/Toast.vue'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const isOnline = ref(navigator.onLine)

function updateOnlineStatus() {
  isOnline.value = navigator.onLine
}

onMounted(() => {
  authStore.initializeAuth()
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div
      v-if="!isOnline"
      class="bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-900"
      role="status"
    >
      Anda sedang offline. Data Odoo dan transaksi membutuhkan koneksi internet.
    </div>
    <router-view />
    <Toast ref="toast" />
  </div>
</template>

<style scoped></style>
