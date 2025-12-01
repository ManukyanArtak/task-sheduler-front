import { ref } from 'vue'
import { defineStore } from 'pinia'
import { taskService } from '../services/taskService'
import type { Task, CreateTaskDto, UpdateTaskDto, ReassignTaskDto } from '../types/task'

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchTasks = async (query?: string) => {
    loading.value = true
    error.value = null
    try {
      tasks.value = await taskService.getTasks(query)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch tasks'
      console.error('Error fetching tasks:', err)
    } finally {
      loading.value = false
    }
  }

  const createTask = async (data: CreateTaskDto): Promise<Task> => {
    loading.value = true
    error.value = null
    try {
      const newTask = await taskService.createTask(data)
      tasks.value.push(newTask)
      return newTask
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateTask = async (id: number, data: UpdateTaskDto): Promise<Task> => {
    loading.value = true
    error.value = null
    try {
      const updatedTask = await taskService.updateTask(id, data)
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        tasks.value[index] = updatedTask
      }
      return updatedTask
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  const reassignTask = async (id: number, data: ReassignTaskDto): Promise<Task> => {
    loading.value = true
    error.value = null
    try {
      const updatedTask = await taskService.reassignTask(id, data)
      const index = tasks.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        tasks.value[index] = updatedTask
      }
      return updatedTask
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reassign task'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteTask = async (id: number): Promise<void> => {
    loading.value = true
    error.value = null
    try {
      await taskService.deleteTask(id)
      tasks.value = tasks.value.filter((t) => t.id !== id)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to delete task'
      console.error('Error deleting task:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getTaskById = (id: number): Task | undefined => {
    return tasks.value.find((t) => t.id === id)
  }

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    reassignTask,
    deleteTask,
    getTaskById,
  }
})
