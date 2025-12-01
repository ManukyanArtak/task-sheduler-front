<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useTasksStore } from '../stores/tasks'
import TaskBoard from '../components/tasks/TaskBoard.vue'
import TaskCreateModal from '../components/tasks/TaskCreateModal.vue'
import TaskEditModal from '../components/tasks/TaskEditModal.vue'
import type { Task } from '../types/task'

const router = useRouter()
const authStore = useAuthStore()
const tasksStore = useTasksStore()

const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingTask = ref<Task | null>(null)

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' })
    return
  }

  await tasksStore.fetchTasks()
})

const handleTaskCreated = () => {
  tasksStore.fetchTasks()
  editingTask.value = null
}

const handleTaskUpdated = () => {
  tasksStore.fetchTasks()
  editingTask.value = null
}

const handleEditTask = (task: Task) => {
  editingTask.value = task
  showEditModal.value = true
}

const handleCloseEditModal = () => {
  editingTask.value = null
  showEditModal.value = false
}

const handleLogout = () => {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="dashboard-view">
    <header class="dashboard-header">
      <div class="header-content">
        <h1 class="header-title">Admin Dashboard</h1>
        <div class="header-actions">
          <button type="button" class="create-button" @click="showCreateModal = true">
            + Create Task
          </button>
          <div class="user-info">
            <span class="user-name">{{ authStore.user?.name }}</span>
            <button type="button" class="logout-button" @click="handleLogout">Logout</button>
          </div>
        </div>
      </div>
    </header>

    <main class="dashboard-main">
      <TaskBoard @edit="handleEditTask" />
    </main>

    <TaskCreateModal
      v-model="showCreateModal"
      @task-created="handleTaskCreated"
    />

    <TaskEditModal
      v-model="showEditModal"
      :task="editingTask"
      @task-updated="handleTaskUpdated"
      @update:modelValue="
        (value) => {
          showEditModal = value
          if (!value) handleCloseEditModal()
        }
      "
    />
  </div>
</template>

<style scoped>
.dashboard-view {
  min-height: 100vh;
  background: linear-gradient(to bottom, #f1f5f9 0%, #e2e8f0 100%);
}

.dashboard-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  padding: 1.25rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.03);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.header-title {
  font-size: 1.75rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  letter-spacing: -0.02em;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.create-button {
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.create-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
}

.create-button:active {
  transform: translateY(0);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  font-size: 0.9375rem;
  color: #475569;
  font-weight: 500;
  padding: 0.5rem 1rem;
  background: #f1f5f9;
  border-radius: 0.5rem;
}

.logout-button {
  padding: 0.625rem 1.25rem;
  background: white;
  color: #64748b;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-button:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #475569;
}

.dashboard-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: column;
    width: 100%;
  }

  .create-button,
  .logout-button {
    width: 100%;
  }

  .user-info {
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
  }
}
</style>
