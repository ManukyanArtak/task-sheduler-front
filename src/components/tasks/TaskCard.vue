<script setup lang="ts">
import type { Task } from '../../types/task';
import { formatDateForAPI, parseDateFromAPI } from '../../utils/dateUtils';

interface Props {
  task: Task;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  edit: [task: Task];
}>();

const formatDate = (date: string | Date): string => {
  if (typeof date === 'string') {
    const d = parseDateFromAPI(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    to_do: '#6b7280',
    in_progress: '#3b82f6',
    completed: '#10b981',
    cancelled: '#ef4444',
  };
  return colors[status] || colors.to_do;
};

const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    to_do: 'To Do',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return labels[status] || status;
};
</script>

<template>
  <div class="task-card">
    <div class="task-header">
      <h3 class="task-title">{{ task.title }}</h3>
      <span class="task-status" :style="{ backgroundColor: getStatusColor(task.status) + '20', color: getStatusColor(task.status) }">
        {{ getStatusLabel(task.status) }}
      </span>
    </div>

    <p v-if="task.description" class="task-description">{{ task.description }}</p>

    <div class="task-meta">
      <div class="task-dates">
        <span class="date-item">
          <strong>Start:</strong> {{ formatDate(task.start_date) }}
        </span>
        <span class="date-item">
          <strong>End:</strong> {{ formatDate(task.end_date) }}
        </span>
      </div>

      <div v-if="task.assignedUser" class="task-assignee">
        <strong>Assigned to:</strong> {{ task.assignedUser.name }}
      </div>
    </div>

    <div class="task-actions">
      <button type="button" class="edit-button" @click.stop="emit('edit', task)">
        Edit
      </button>
    </div>
  </div>
</template>

<style scoped>
.task-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1.25rem;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
}

.task-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.task-card:hover {
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-4px);
  border-color: #cbd5e1;
}

.task-card:hover::before {
  opacity: 1;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
  gap: 0.5rem;
}

.task-title {
  font-size: 1.0625rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  flex: 1;
  line-height: 1.4;
}

.task-status {
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.task-description {
  font-size: 0.875rem;
  color: #64748b;
  margin-bottom: 1rem;
  line-height: 1.6;
}

.task-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.task-dates {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.date-item {
  display: flex;
  gap: 0.5rem;
}

.task-assignee {
  padding-top: 0.5rem;
  border-top: 1px solid #e5e7eb;
}

.task-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.edit-button {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
}
</style>

