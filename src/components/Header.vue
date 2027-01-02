<template>
  <header class="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg sticky top-0 z-40">
    <div
      class="mx-auto flex w-full min-w-0 items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-4"
    >
      <!-- Logo -->
      <div class="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 sm:h-10 sm:w-10"
        >
          <img :src="appIcon" alt="Sales Minimarket" class="w-full h-full object-contain" />
        </div>
        <div class="min-w-0 flex-1">
          <h1 class="truncate whitespace-nowrap text-sm font-bold sm:text-xl">Sales Minimarket</h1>
          <p class="truncate whitespace-nowrap text-xs text-blue-100">Susu Olahan</p>
        </div>
      </div>

      <!-- User Info & Actions -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-4">
        <div v-if="authStore.user" class="text-right hidden sm:block">
          <p class="max-w-48 truncate text-sm font-medium">{{ authStore.user.name }}</p>
          <p class="max-w-48 truncate text-xs text-blue-100">{{ authStore.user.company_name }}</p>
        </div>

        <button
          type="button"
          aria-label="Buka menu navigasi"
          :aria-expanded="showMenu"
          @click="toggleMenu"
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition hover:bg-blue-500"
        >
          <svg class="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div
        v-if="showMenu"
        @click="showMenu = false"
        class="fixed inset-0 bg-black/50 z-40 lg:hidden"
      />
    </div>

    <!-- Mobile Menu Content -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-300 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <div
        v-show="showMenu"
        class="fixed left-0 top-0 z-50 h-dvh w-72 max-w-[calc(100vw-2rem)] overflow-y-auto bg-blue-800 p-4 text-white lg:hidden"
      >
        <div class="mb-6">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            @click="showMenu = false"
            class="float-right rounded-lg p-2 hover:bg-blue-700"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <nav class="space-y-2 clear-both">
          <router-link
            to="/"
            @click="showMenu = false"
            class="block px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            active-class="bg-blue-700 font-semibold"
            exact
          >
            Dashboard
          </router-link>
          <router-link
            to="/orders/create"
            @click="showMenu = false"
            class="block px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            active-class="bg-blue-700 font-semibold"
          >
            Buat Order
          </router-link>
          <router-link
            to="/orders"
            @click="showMenu = false"
            class="block px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            active-class="bg-blue-700 font-semibold"
          >
            Daftar Order
          </router-link>
          <router-link
            to="/reports"
            @click="showMenu = false"
            class="block px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            active-class="bg-blue-700 font-semibold"
          >
            Report
          </router-link>
          <router-link
            to="/change-password"
            @click="showMenu = false"
            class="block rounded-lg px-4 py-2 hover:bg-blue-700 transition"
            active-class="bg-blue-700 font-semibold"
          >
            Ganti Password
          </router-link>
          <button
            v-if="canInstall"
            type="button"
            @click="installApp"
            class="flex w-full items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-left font-semibold hover:bg-blue-500 transition"
          >
            Instal aplikasi
          </button>
        </nav>

        <div class="mt-8 pt-4 border-t border-blue-700">
          <button
            @click="logout"
            class="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition text-left"
          >
            Logout
          </button>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'vue-router'
import appIcon from '@/assets/icon/icon_minimarket2.png'

const authStore = useAuthStore()
const router = useRouter()
const showMenu = ref(false)
const canInstall = ref(false)
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function handleBeforeInstallPrompt(event: Event) {
  event.preventDefault()
  deferredInstallPrompt = event as BeforeInstallPromptEvent
  canInstall.value = true
}

async function installApp() {
  if (!deferredInstallPrompt) return

  await deferredInstallPrompt.prompt()
  await deferredInstallPrompt.userChoice
  deferredInstallPrompt = null
  canInstall.value = false
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})

function toggleMenu() {
  showMenu.value = !showMenu.value
}

function logout() {
  authStore.logout()
  router.push('/login')
}
</script>
