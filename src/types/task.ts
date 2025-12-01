import type { User } from './user'

export type TaskStatus = 'to_do' | 'in_progress' | 'completed' | 'cancelled'

export interface Task {
  id: number
  title: string
  description: string | null
  start_date: Date | string // Format: YYYY-MM-DD
  end_date: Date | string // Format: YYYY-MM-DD
  status: TaskStatus
  assigned_user_id: number | null
  assignedUser?: User
  created_at: Date | string
  updated_at: Date | string
}

export interface CreateTaskDto {
  title: string
  description?: string | null
  start_date: string // YYYY-MM-DD
  end_date: string // YYYY-MM-DD
  assigned_user_id: number
  status: TaskStatus
}

export interface UpdateTaskDto {
  title?: string
  description?: string | null
  start_date?: string
  end_date?: string
  assigned_user_id?: number
  status?: TaskStatus
}

export interface ReassignTaskDto {
  assigned_user_id: number
}
