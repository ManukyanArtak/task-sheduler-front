<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useTasksStore } from '../../stores/tasks'
import { useUsersStore } from '../../stores/users'
import DatePicker from '../common/DatePicker.vue'
import { formatDateForAPI } from '../../utils/dateUtils'
import { validateTaskForm } from '../../utils/validation'
import type { Task, UpdateTaskDto, TaskStatus } from '../../types/task'

interface Props {
  modelValue: boolean
  task: Task | null
}

const props = withDefaults(defineProps<Props>(), {
  task: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'task-updated': []
}>()

const tasksStore = useTasksStore()
const usersStore = useUsersStore()

const formData = ref<{
  title: string
  description: string
  start_date: string
  end_date: string
  assigned_user_id: number | null
  status: TaskStatus
}>({
  title: '',
  description: '',
  start_date: '',
  end_date: '',
  assigned_user_id: null,
  status: 'to_do',
})

const originalAssignedUserId = ref<number | null>(null)
const errors = ref<Record<string, string>>({})
const apiError = ref('')
const loading = ref(false)

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'to_do', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

watch(
  () => [isOpen.value, props.task],
  () => {
    if (isOpen.value && props.task) {
      formData.value = {
        title: props.task.title,
        description: props.task.description || '',
        start_date: formatDateForAPI(props.task.start_date),
        end_date: formatDateForAPI(props.task.end_date),
        assigned_user_id: props.task.assigned_user_id ?? null,
        status: props.task.status,
      }
      originalAssignedUserId.value = props.task.assigned_user_id ?? null
      errors.value = {}
      apiError.value = ''
    }
  },
  { immediate: true },
)

watch(
  () => [formData.value.start_date, formData.value.end_date],
  () => {
    if (formData.value.start_date && formData.value.end_date) {
      const dateError = validateTaskForm({
        title: formData.value.title || '',
        start_date: formData.value.start_date,
        end_date: formData.value.end_date,
        assigned_user_id: formData.value.assigned_user_id,
        status: formData.value.status || 'to_do',
      })
      if (dateError.end_date) {
        errors.value.end_date = dateError.end_date
      } else {
        delete errors.value.end_date
      }
    }
  },
)

onMounted(async () => {
  await usersStore.fetchUsers()
})

const close = () => {
  isOpen.value = false
  errors.value = {}
  apiError.value = ''
}

const validateForm = (): Record<string, string> => {
  return validateTaskForm({
    title: formData.value.title || '',
    start_date: formData.value.start_date || '',
    end_date: formData.value.end_date || '',
    assigned_user_id: formData.value.assigned_user_id,
    status: formData.value.status || 'to_do',
  })
}

const handleReassignTask = async (): Promise<void> => {
  if (!props.task || !formData.value.assigned_user_id) {
    throw new Error('Task or assigned user is missing')
  }

  if (formData.value.assigned_user_id === originalAssignedUserId.value) {
    return
  }

  await tasksStore.reassignTask(props.task.id, {
    assigned_user_id: formData.value.assigned_user_id,
  })

  originalAssignedUserId.value = formData.value.assigned_user_id
}

const handleUpdateTask = async (): Promise<void> => {
  if (!props.task) {
    throw new Error('Task is missing')
  }

  const updateData: UpdateTaskDto = {
    title: formData.value.title,
    description: formData.value.description || null,
    start_date: formData.value.start_date,
    end_date: formData.value.end_date,
    status: formData.value.status,
  }

  await tasksStore.updateTask(props.task.id, updateData)
}

const handleSubmit = async (): Promise<void> => {
  if (!props.task) return

  errors.value = {}
  apiError.value = ''

  const validationErrors = validateForm()
  if (Object.keys(validationErrors).length > 0) {
    errors.value = validationErrors
    return
  }

  loading.value = true

  try {
    try {
      await handleReassignTask()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reassign task'
      if (errorMessage.includes('not available') || errorMessage.includes('already has')) {
        errors.value.assigned_user_id = errorMessage
        return
      }
      throw err
    }

    await handleUpdateTask()

    emit('task-updated')
    close()
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Failed to update task'
    apiError.value = errorMessage
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="isOpen && task" class="modal-overlay" @click.self="close">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">Edit Task</h2>
        <button type="button" class="close-button" @click="close">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <div v-if="apiError" class="error-banner">
          {{ apiError }}
        </div>

        <div class="form-group">
          <label for="edit-title" class="label">
            Title
            <span class="required">*</span>
          </label>
          <input
            id="edit-title"
            v-model="formData.title"
            type="text"
            class="input"
            :class="{ 'input-error': errors.title }"
            placeholder="Enter task title"
            required
          />
          <span v-if="errors.title" class="error-message">{{ errors.title }}</span>
        </div>

        <div class="form-group">
          <label for="edit-description" class="label">Description</label>
          <textarea
            id="edit-description"
            v-model="formData.description"
            class="textarea"
            rows="3"
            placeholder="Enter task description (optional)"
          />
        </div>

        <div class="form-row">
          <DatePicker
            v-model="formData.start_date"
            label="Start Date"
            :required="true"
            :error="errors.start_date"
          />
          <DatePicker
            v-model="formData.end_date"
            label="End Date"
            :required="true"
            :min="formData.start_date"
            :error="errors.end_date"
          />
        </div>

        <div class="form-group">
          <label for="edit-assigned_user" class="label">
            Assigned User
            <span class="required">*</span>
          </label>
          <select
            id="edit-assigned_user"
            v-model="formData.assigned_user_id"
            class="input"
            :class="{ 'input-error': errors.assigned_user_id }"
            :disabled="loading"
            required
          >
            <option :value="null">Select a user</option>
            <option v-for="user in usersStore.users" :key="user.id" :value="user.id">
              {{ user.name }}
            </option>
          </select>
          <span v-if="errors.assigned_user_id" class="error-message">
            {{ errors.assigned_user_id }}
          </span>
        </div>

        <div class="form-group">
          <label for="edit-status" class="label">
            Status
            <span class="required">*</span>
          </label>
          <select
            id="edit-status"
            v-model="formData.status"
            class="input"
            :class="{ 'input-error': errors.status }"
            required
          >
            <option v-for="option in statusOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <span v-if="errors.status" class="error-message">{{ errors.status }}</span>
        </div>

        <div class="modal-actions">
          <button type="button" class="cancel-button" @click="close" :disabled="loading">
            Cancel
          </button>
          <button type="submit" class="submit-button" :disabled="loading">
            <span v-if="loading">Updating...</span>
            <span v-else>Update Task</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: white;
  border-radius: 1rem;
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem 2rem 1.5rem;
  border-bottom: 2px solid #f1f5f9;
  background: linear-gradient(to bottom, #f8fafc, white);
  border-radius: 1rem 1rem 0 0;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  letter-spacing: -0.02em;
}

.close-button {
  background: #f1f5f9;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  line-height: 1;
}

.close-button:hover {
  background: #e2e8f0;
  color: #475569;
  transform: rotate(90deg);
}

.modal-form {
  padding: 2rem;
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

.info-banner {
  padding: 0.75rem;
  background-color: #dbeafe;
  border: 1px solid #bfdbfe;
  border-radius: 0.375rem;
  color: #1e40af;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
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

.input,
.textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  font-family: inherit;
  background: #f8fafc;
}

.input:focus,
.textarea:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.input-error {
  border-color: #ef4444;
}

.input-error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.textarea {
  resize: vertical;
}

.error-message {
  display: block;
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 0.25rem;
}

.info-message {
  display: block;
  font-size: 0.75rem;
  color: #3b82f6;
  margin-top: 0.25rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.cancel-button,
.submit-button {
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-button {
  background: white;
  color: #64748b;
  border: 2px solid #e2e8f0;
}

.cancel-button:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #475569;
}

.submit-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
}

.submit-button:active:not(:disabled) {
  transform: translateY(0);
}

.cancel-button:disabled,
.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
