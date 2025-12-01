<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('john.doe@example.com');
const password = ref('password123');
const error = ref('');
const loading = ref(false);

const validateForm = (): boolean => {
  error.value = '';

  if (!email.value || !email.value.trim()) {
    error.value = 'Email is required';
    return false;
  }

  if (!email.value.includes('@')) {
    error.value = 'Please enter a valid email address';
    return false;
  }

  if (!password.value || password.value.length < 3) {
    error.value = 'Password must be at least 3 characters';
    return false;
  }

  return true;
};

const handleSubmit = async () => {
  if (!validateForm()) {
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    await authStore.login({
      email: email.value.trim(),
      password: password.value,
    });
    router.push({ name: 'dashboard' });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login failed. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="login-form">
    <h2 class="title">Admin Dashboard</h2>
    <p class="subtitle">Sign in to continue</p>

    <div v-if="error" class="error-banner">
      {{ error }}
    </div>

    <div class="form-group">
      <label for="email" class="label">
        Email
        <span class="required">*</span>
      </label>
      <input
        id="email"
        v-model="email"
        type="email"
        class="input"
        placeholder="Enter your email"
        required
        autocomplete="email"
      />
    </div>

    <div class="form-group">
      <label for="password" class="label">
        Password
        <span class="required">*</span>
      </label>
      <input
        id="password"
        v-model="password"
        type="password"
        class="input"
        placeholder="Enter your password"
        required
        autocomplete="current-password"
      />
    </div>

    <button type="submit" class="submit-button" :disabled="loading">
      <span v-if="loading">Signing in...</span>
      <span v-else>Sign In</span>
    </button>
  </form>
</template>

<style scoped>
.login-form {
  width: 100%;
  max-width: 440px;
  padding: 3rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.title {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
  text-align: center;
  letter-spacing: -0.02em;
}

.subtitle {
  font-size: 0.9375rem;
  color: #64748b;
  margin-bottom: 2rem;
  text-align: center;
  font-weight: 400;
}

.error-banner {
  padding: 0.75rem;
  background-color: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  color: #991b1b;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.label {
  display: block;
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.5rem;
}

.required {
  color: #ef4444;
  margin-left: 0.25rem;
}

.input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.input::placeholder {
  color: #94a3b8;
}

.submit-button {
  width: 100%;
  padding: 0.875rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
  position: relative;
  overflow: hidden;
}

.submit-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.submit-button:hover:not(:disabled)::before {
  left: 100%;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
}

.submit-button:active:not(:disabled) {
  transform: translateY(0);
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>

