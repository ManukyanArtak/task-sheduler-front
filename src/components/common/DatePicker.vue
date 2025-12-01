<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { getTodayString, formatDateForAPI } from '../../utils/dateUtils'

interface Props {
  modelValue: string
  label: string
  required?: boolean
  min?: string
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  min: undefined,
  error: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const normalizeDate = (date: string | undefined): string => {
  if (!date) return getTodayString()
  return formatDateForAPI(date)
}

const inputValue = ref(normalizeDate(props.modelValue))
const minDate = computed(() => normalizeDate(props.min))

watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      inputValue.value = normalizeDate(newValue)
    }
  },
)

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = target.value
  inputValue.value = value
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="date-picker">
    <label :for="`date-${label.toLowerCase().replace(/\s+/g, '-')}`" class="label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>
    <input
      :id="`date-${label.toLowerCase().replace(/\s+/g, '-')}`"
      type="date"
      :value="inputValue"
      :min="minDate"
      :required="required"
      class="input"
      :class="{ 'input-error': error }"
      @input="handleInput"
    />
    <span v-if="error" class="error-message">{{ error }}</span>
  </div>
</template>

<style scoped>
.date-picker {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.label {
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
}

.required {
  color: #ef4444;
  margin-left: 0.25rem;
}

.input {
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

.input-error {
  border-color: #ef4444;
}

.input-error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.error-message {
  font-size: 0.75rem;
  color: #ef4444;
}
</style>
