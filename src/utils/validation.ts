import type { Task } from '../types/task';
import { compareDateStrings } from './dateUtils';

/**
 * Check if two date ranges overlap
 */
export function dateRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  // Ranges overlap if: start1 <= end2 && start2 <= end1
  return compareDateStrings(start1, end2) <= 0 && compareDateStrings(start2, end1) <= 0;
}

/**
 * Check if a user has overlapping tasks during a date range
 */
export function hasOverlappingTasks(
  tasks: Task[],
  userId: number,
  startDate: string,
  endDate: string,
  excludeTaskId?: number
): boolean {
  return tasks.some((task) => {
    // Exclude the current task if updating
    if (excludeTaskId && task.id === excludeTaskId) {
      return false;
    }

    // Only check tasks assigned to the same user
    if (task.assigned_user_id !== userId) {
      return false;
    }

    // Check for overlap
    return dateRangesOverlap(
      startDate,
      endDate,
      String(task.start_date),
      String(task.end_date)
    );
  });
}

/**
 * Validate that end date is after start date
 */
export function validateDateRange(startDate: string, endDate: string): string | null {
  if (compareDateStrings(startDate, endDate) > 0) {
    return 'End date must be after or equal to start date';
  }
  return null;
}

/**
 * Validate required fields for task creation
 */
export function validateTaskForm(data: {
  title: string;
  start_date: string;
  end_date: string;
  assigned_user_id: number | null;
  status: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.title || data.title.trim().length === 0) {
    errors.title = 'Title is required';
  }

  if (!data.start_date) {
    errors.start_date = 'Start date is required';
  }

  if (!data.end_date) {
    errors.end_date = 'End date is required';
  }

  if (data.start_date && data.end_date) {
    const dateError = validateDateRange(data.start_date, data.end_date);
    if (dateError) {
      errors.end_date = dateError;
    }
  }

  if (!data.assigned_user_id) {
    errors.assigned_user_id = 'Assigned user is required';
  }

  if (!data.status) {
    errors.status = 'Status is required';
  }

  return errors;
}

