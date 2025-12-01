import { apiGet, apiPost, apiPatch, apiDelete, ApiException } from './api';
import type { Task, CreateTaskDto, UpdateTaskDto, ReassignTaskDto } from '../types/task';

export const taskService = {
  async createTask(data: CreateTaskDto): Promise<Task> {
    try {
      return await apiPost<Task>('/tasks', data);
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 409) {
        throw new Error('User is not available during the specified date range');
      }
      throw error;
    }
  },

  async getTasks(searchQuery?: string): Promise<Task[]> {
    const params = searchQuery ? { q: searchQuery } : undefined;
    return apiGet<Task[]>('/tasks', params);
  },

  async searchTasks(query: string): Promise<Task[]> {
    return apiGet<Task[]>('/tasks/search', { q: query });
  },

  async getTaskById(id: number): Promise<Task> {
    return apiGet<Task>(`/tasks/${id}`);
  },

  async updateTask(id: number, data: UpdateTaskDto): Promise<Task> {
    try {
      return await apiPatch<Task>(`/tasks/${id}`, data);
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 409) {
        throw new Error('User is not available during the specified date range');
      }
      throw error;
    }
  },

  async reassignTask(id: number, data: ReassignTaskDto): Promise<Task> {
    try {
      return await apiPatch<Task>(`/tasks/${id}/reassign`, data);
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 409) {
        throw new Error('User is not available during the specified date range');
      }
      throw error;
    }
  },

  async deleteTask(id: number): Promise<void> {
    return apiDelete<void>(`/tasks/${id}`);
  },
};

