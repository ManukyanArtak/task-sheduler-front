<script setup lang="ts">
import { useTasksStore } from '../../stores/tasks'
import TaskCard from './TaskCard.vue'
import TaskFilters from './TaskFilters.vue'
import type { TaskStatus, Task } from '../../types/task'

const tasksStore = useTasksStore()

const statusColumns: { status: TaskStatus; label: string }[] = [
  { status: 'to_do', label: 'To Do' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'completed', label: 'Completed' },
  { status: 'cancelled', label: 'Cancelled' },
]

const getTasksByStatus = (status: TaskStatus) => {
  return tasksStore.tasks.filter((task) => task.status === status)
}

const emit = defineEmits<{
  edit: [task: Task]
}>()

const handleEdit = (task: Task) => {
  emit('edit', task)
}
</script>

<template>
  <div class="task-kanban">
    <TaskFilters />

    <div v-if="tasksStore.loading" class="loading">Loading tasks...</div>

    <div v-else-if="tasksStore.error" class="error">
      {{ tasksStore.error }}
    </div>

    <div v-else class="kanban-board">
      <div v-for="column in statusColumns" :key="column.status" class="kanban-column">
        <div class="column-header">
          <h3 class="column-title">{{ column.label }}</h3>
          <span class="column-count">{{ getTasksByStatus(column.status).length }}</span>
        </div>
        <div class="column-content">
          <TaskCard
            v-for="task in getTasksByStatus(column.status)"
            :key="task.id"
            :task="task"
            @edit="handleEdit"
          />
          <div v-if="getTasksByStatus(column.status).length === 0" class="empty-column">
            No tasks
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.task-kanban {
  width: 100%;
}

.loading,
.error {
  padding: 3rem 2rem;
  text-align: center;
  color: #64748b;
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
  font-size: 0.9375rem;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

.loading::before {
  content: '';
  width: 1.25rem;
  height: 1.25rem;
  border: 3px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error {
  color: #dc2626;
  background: linear-gradient(to bottom, #fef2f2, #fee2e2);
  border-color: #fecaca;
  font-weight: 500;
}

.kanban-board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  overflow-x: auto;
}

.kanban-column {
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  min-width: 280px;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
}

.column-header {
  padding: 1.25rem;
  border-bottom: 2px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(to bottom, #f8fafc, white);
  border-radius: 0.75rem 0.75rem 0 0;
}

.column-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.column-count {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  min-width: 1.75rem;
  text-align: center;
}

.column-content {
  padding: 1rem;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.empty-column {
  text-align: center;
  color: #9ca3af;
  font-size: 0.875rem;
  padding: 2rem 1rem;
}

@media (max-width: 768px) {
  .kanban-board {
    grid-template-columns: 1fr;
  }
}
</style>
