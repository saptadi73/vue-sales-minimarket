<template>
  <Layout>
    <div class="mx-auto max-w-2xl">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Ganti Password</h1>
        <p class="mt-2 text-sm text-gray-600">
          Ubah password akun Odoo yang sedang digunakan untuk login.
        </p>
      </div>

      <form
        class="space-y-5 rounded-lg bg-white p-4 shadow-md sm:p-6"
        @submit.prevent="submitChangePassword"
      >
        <div>
          <label for="current-password" class="mb-2 block text-sm font-medium text-gray-700">
            Password saat ini
          </label>
          <input
            id="current-password"
            v-model="form.currentPassword"
            type="password"
            autocomplete="current-password"
            required
            class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label for="new-password" class="mb-2 block text-sm font-medium text-gray-700">
            Password baru
          </label>
          <input
            id="new-password"
            v-model="form.newPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            required
            class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          />
          <p class="mt-1 text-xs text-gray-500">Minimal 8 karakter.</p>
        </div>

        <div>
          <label for="confirm-password" class="mb-2 block text-sm font-medium text-gray-700">
            Konfirmasi password baru
          </label>
          <input
            id="confirm-password"
            v-model="form.confirmPassword"
            type="password"
            autocomplete="new-password"
            minlength="8"
            required
            class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {{ errorMessage }}
        </div>
        <div
          v-if="successMessage"
          class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {{ successMessage }}
        </div>

        <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <router-link
            to="/"
            class="rounded-lg border border-gray-300 px-5 py-2 text-center text-gray-700 transition hover:bg-gray-50"
          >
            Batal
          </router-link>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Password' }}
          </button>
        </div>
      </form>
    </div>
  </Layout>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import Layout from '@/components/Layout.vue'
import { authService } from '@/services/authService'

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function submitChangePassword() {
  errorMessage.value = ''
  successMessage.value = ''

  if (form.newPassword.length < 8) {
    errorMessage.value = 'Password baru minimal 8 karakter.'
    return
  }

  if (form.newPassword !== form.confirmPassword) {
    errorMessage.value = 'Konfirmasi password baru tidak sama.'
    return
  }

  if (form.currentPassword === form.newPassword) {
    errorMessage.value = 'Password baru harus berbeda dari password saat ini.'
    return
  }

  isSubmitting.value = true
  try {
    const result = await authService.changePassword(form.currentPassword, form.newPassword)
    if (result.success) {
      successMessage.value = result.message
      form.currentPassword = ''
      form.newPassword = ''
      form.confirmPassword = ''
    } else {
      errorMessage.value = result.message
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>
