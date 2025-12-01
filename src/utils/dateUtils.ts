export function formatDateForAPI(date: Date | string): string {
  if (typeof date === 'string') {
    if (date.includes('T')) {
      return date.split('T')[0]
    }
    if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return date
    }
    const parsed = new Date(date)
    if (!isNaN(parsed.getTime())) {
      const year = parsed.getFullYear()
      const month = String(parsed.getMonth() + 1).padStart(2, '0')
      const day = String(parsed.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }
    return date
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Parse a YYYY-MM-DD string to a Date object
 */
export function parseDateFromAPI(dateString: string): Date {
  return new Date(dateString + 'T00:00:00');
}

/**
 * Get today's date in YYYY-MM-DD format
 */
export function getTodayString(): string {
  return formatDateForAPI(new Date());
}

/**
 * Check if a date string is valid
 */
export function isValidDateString(dateString: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) {
    return false;
  }
  const date = parseDateFromAPI(dateString);
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * Compare two date strings (YYYY-MM-DD)
 * Returns: -1 if date1 < date2, 0 if equal, 1 if date1 > date2
 */
export function compareDateStrings(date1: string, date2: string): number {
  if (date1 < date2) return -1;
  if (date1 > date2) return 1;
  return 0;
}

