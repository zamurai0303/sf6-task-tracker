import type { DailyRecord, NotesData } from './types';

const STORAGE_PREFIX = 'sf6-task-tracker:';
const NOTES_KEY = 'sf6-task-tracker:notes';
const CHARACTER_MODE_KEY = 'sf6-task-tracker:characterMode';
const THEME_KEY = 'sf6-task-tracker:theme';

export type Theme = 'light' | 'dark';

export function getTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadDailyRecord(date: string): DailyRecord | null {
  const raw = localStorage.getItem(STORAGE_PREFIX + date);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return {
      date: parsed.date,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      counts: parsed.counts && typeof parsed.counts === 'object' ? parsed.counts : {},
      characterCounts:
        parsed.characterCounts && typeof parsed.characterCounts === 'object'
          ? parsed.characterCounts
          : {},
    };
  } catch {
    return null;
  }
}

export function saveDailyRecord(record: DailyRecord): void {
  localStorage.setItem(STORAGE_PREFIX + record.date, JSON.stringify(record));
}

function createDefaultNotes(): NotesData {
  return { common: [], characterItems: {} };
}

export function loadNotes(): NotesData {
  const raw = localStorage.getItem(NOTES_KEY);
  if (!raw) return createDefaultNotes();
  try {
    const parsed = JSON.parse(raw);
    return {
      common: Array.isArray(parsed.common) ? parsed.common : [],
      characterItems:
        parsed.characterItems && typeof parsed.characterItems === 'object'
          ? parsed.characterItems
          : {},
    };
  } catch {
    return createDefaultNotes();
  }
}

export function saveNotes(notes: NotesData): void {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

export function loadCharacterMode(): boolean {
  return localStorage.getItem(CHARACTER_MODE_KEY) === 'true';
}

export function saveCharacterMode(on: boolean): void {
  localStorage.setItem(CHARACTER_MODE_KEY, String(on));
}

export function loadTheme(): Theme {
  return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme);
}
