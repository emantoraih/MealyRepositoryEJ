/**
 * Auto-save functionality for preferences form
 * Saves draft to localStorage and optionally to database
 */

export interface PreferencesDraft {
  formData: any;
  householdMembers: any[];
  setupType?: 'quick' | 'detailed' | null;
  completedSections?: string[];
  timestamp: number;
  version: string;
}

const DRAFT_KEY = 'preferences-draft';
const REMINDER_KEY = 'preferences-reminder';

/**
 * Auto-save preferences draft to localStorage
 */
export function saveDraftToLocalStorage(
  formData: any,
  householdMembers: any[] = [],
  setupType?: 'quick' | 'detailed' | null,
  completedSections?: string[]
): void {
  try {
    const draft: PreferencesDraft = {
      formData,
      householdMembers,
      setupType,
      completedSections: completedSections || [],
      timestamp: Date.now(),
      version: '1.0',
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch (error) {
    console.error('Failed to save draft to localStorage:', error);
  }
}

/**
 * Load draft from localStorage
 */
export function loadDraftFromLocalStorage(): PreferencesDraft | null {
  try {
    const draftStr = localStorage.getItem(DRAFT_KEY);
    if (!draftStr) return null;

    const draft = JSON.parse(draftStr) as PreferencesDraft;
    const hoursSince = (Date.now() - draft.timestamp) / (1000 * 60 * 60);

    // Expire drafts after 7 days (168 hours)
    if (hoursSince > 168) {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }

    return draft;
  } catch (error) {
    console.error('Failed to load draft:', error);
    return null;
  }
}

/**
 * Clear draft from localStorage
 */
export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    const minutes = Math.floor(diff / (1000 * 60));
    return `${minutes > 0 ? `${minutes} minute${minutes > 1 ? 's' : ''} ago` : 'just now'}`;
  }
}

/**
 * Debounce function for auto-save
 */
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): T & { cancel: () => void } {
  let timeout: NodeJS.Timeout | null = null;

  const debounced = ((...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  }) as T & { cancel: () => void };

  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced;
}

/**
 * Schedule reminder
 */
export function scheduleReminder(hours: number): void {
  const reminderTime = Date.now() + hours * 60 * 60 * 1000;
  localStorage.setItem(REMINDER_KEY, reminderTime.toString());
}

/**
 * Get reminder time
 */
export function getReminderTime(): number | null {
  const reminderStr = localStorage.getItem(REMINDER_KEY);
  return reminderStr ? parseInt(reminderStr, 10) : null;
}

