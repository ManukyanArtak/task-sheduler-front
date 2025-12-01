<script setup lang="ts">
import { ref } from 'vue';
import TaskList from './TaskList.vue';
import TaskKanban from './TaskKanban.vue';
import type { Task } from '../../types/task';

type ViewMode = 'list' | 'kanban';

const viewMode = ref<ViewMode>('list');

const setViewMode = (mode: ViewMode) => {
  viewMode.value = mode;
};

const emit = defineEmits<{
  edit: [task: Task];
}>();

const handleEdit = (task: Task) => {
  emit('edit', task);
};
</script>

<template>
  <div class="task-board">
    <div class="board-header">
      <h2 class="board-title">Task Board</h2>
      <div class="view-toggle">
        <button
          type="button"
          class="toggle-button"
          :class="{ active: viewMode === 'list' }"
          @click="setViewMode('list')"
        >
          List View
        </button>
        <button
          type="button"
          class="toggle-button"
          :class="{ active: viewMode === 'kanban' }"
          @click="setViewMode('kanban')"
        >
          Kanban View
        </button>
      </div>
    </div>

    <TaskList v-if="viewMode === 'list'" @edit="handleEdit" />
    <TaskKanban v-else @edit="handleEdit" />
  </div>
</template>

<style scoped>
.task-board {
  width: 100%;
}

.board-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.board-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
  letter-spacing: -0.02em;
}

.view-toggle {
  display: flex;
  gap: 0.5rem;
  background: white;
  padding: 0.375rem;
  border-radius: 0.5rem;
  border: 2px solid #e2e8f0;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
}

.toggle-button {
  padding: 0.625rem 1.25rem;
  background: transparent;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-button:hover {
  color: #1e293b;
  background: #f8fafc;
}

.toggle-button.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.2);
}

@media (max-width: 768px) {
  .board-header {
    flex-direction: column;
    align-items: stretch;
  }

  .view-toggle {
    width: 100%;
  }

  .toggle-button {
    flex: 1;
  }
}
</style>

