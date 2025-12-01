<script setup lang="ts">
import { ref, watch } from 'vue'
import { useTasksStore } from '../../stores/tasks'

const tasksStore = useTasksStore()
const searchInput = ref('')

let searchTimeout: ReturnType<typeof setTimeout> | null = null

watch(searchInput, (newValue) => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  searchTimeout = setTimeout(() => {
    if (newValue.trim()) {
      tasksStore.fetchTasks(newValue.trim())
    } else {
      tasksStore.fetchTasks()
    }
  }, 500)
})
</script>

<template>
  <div class="task-filters">
    <div class="filter-group">
      <label for="search" class="filter-label">Search</label>
      <input
        id="search"
        v-model="searchInput"
        type="text"
        class="filter-input"
        placeholder="Search by title or description..."
      />
    </div>
  </div>
</template>

<style scoped>
.task-filters {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.filter-input {
  padding: 0.625rem 0.875rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.filter-input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}
</style>

