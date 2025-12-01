<script setup lang="ts">
import { computed } from 'vue';
import { useTasksStore } from '../../stores/tasks';
import TaskCard from './TaskCard.vue';
import TaskFilters from './TaskFilters.vue';
import type { Task } from '../../types/task';

const tasksStore = useTasksStore();

const tasks = computed(() => tasksStore.tasks)

const emit = defineEmits<{
  edit: [task: Task];
}>();

const handleEdit = (task: Task) => {
  emit('edit', task);
};
</script>

<template>
  <div class="task-list">
    <TaskFilters />

    <div v-if="tasksStore.loading" class="loading">
      Loading tasks...
    </div>

    <div v-else-if="tasksStore.error" class="error">
      {{ tasksStore.error }}
    </div>

    <div v-else-if="tasks.length === 0" class="empty">
      No tasks found. Create a new task to get started.
    </div>

    <div v-else class="tasks-container">
      <TaskCard v-for="task in tasks" :key="task.id" :task="task" @edit="handleEdit" />
    </div>
  </div>
</template>

<style scoped>
.task-list {
  width: 100%;
}

.loading,
.error,
.empty {
  padding: 3rem 2rem;
  text-align: center;
  color: #64748b;
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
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

.empty {
  color: #94a3b8;
  font-style: italic;
}

.tasks-container {
  display: flex;
  flex-direction: column;
  gap: 0;
}
</style>

